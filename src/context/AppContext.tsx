import { apiUrl } from "../api";
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import type {
  AuthUser,
  ChargePoint,
  ContractTestCase,
  DisputeCase,
  DisputeStatus,
  IncidentItem,
  LanguageCode,
  PartnerNetwork,
  PipelineStage,
  RoamingAuthorisation,
  SessionAuditEntry,
  SessionRecordCDR,
  ThemePreference,
  UserRole,
} from "../types/vidyut.ts";
import {
  INITIAL_AUDIT_EVENTS,
  INITIAL_AUTHORISATIONS,
  INITIAL_CHARGE_POINTS,
  INITIAL_CONTRACT_TESTS,
  INITIAL_DISPUTES,
  INITIAL_INCIDENTS,
  INITIAL_PARTNERS,
  INITIAL_PIPELINE_STAGES,
  INITIAL_SESSION_RECORDS,
} from "../data/seedData.ts";
import { VidyutSessionController, type SessionSnapshot } from "../engine/sessionEngine.ts";
import {
  loadOrCreateUserProfile,
  loadUserDisputes,
  loadUserSavedSessions,
  saveDisputeToFirestore,
  saveSessionToFirestore,
  saveUserProfileUpdates,
  signOutFirebase,
  subscribeAuthState,
  updateDisputeInFirestore,
} from "../auth/firebaseClient.ts";

export type AppRoute =
  | "landing"
  | "signin"
  | "signup"
  | "charging-map"
  | "overview"
  | "stations"
  | "live-sessions"
  | "partners"
  | "authorisations"
  | "billing"
  | "disputes"
  | "analytics"
  | "api-management"
  | "contract-testing"
  | "devops"
  | "availability"
  | "alerts"
  | "prabha-ai"
  | "settings"
  | "help";

export interface NotificationSettings {
  chargingAlerts: boolean;
  meterAlerts: boolean;
  partnerApiAlerts: boolean;
  billingAlerts: boolean;
  disputeUpdates: boolean;
  incidentNotifications: boolean;
}

interface PersistedPreferences {
  theme: ThemePreference;
  language: LanguageCode;
  user: AuthUser | null;
  notificationPrefs: NotificationSettings;
}

const PREF_KEY = "vidyut_prefs_v1";
const DATA_KEY = "vidyut_sim_state_v1";
const ROUTE_KEY = "vidyut_active_route_v1";

const VALID_ROUTES: ReadonlyArray<AppRoute> = [
  "landing",
  "signin",
  "signup",
  "charging-map",
  "overview",
  "stations",
  "live-sessions",
  "partners",
  "authorisations",
  "billing",
  "disputes",
  "analytics",
  "api-management",
  "contract-testing",
  "devops",
  "availability",
  "alerts",
  "prabha-ai",
  "settings",
  "help",
];

function loadInitialRoute(hasUser: boolean): AppRoute {
  try {
    const saved = sessionStorage.getItem(ROUTE_KEY) as AppRoute | null;
    if (saved && VALID_ROUTES.includes(saved)) {
      if (!hasUser && saved !== "landing" && saved !== "signin" && saved !== "signup") {
        return "landing";
      }
      return saved;
    }
  } catch {
    // ignore sessionStorage errors
  }
  return hasUser ? "overview" : "landing";
}

function loadPrefs(): PersistedPreferences {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    if (raw) {
      return JSON.parse(raw) as PersistedPreferences;
    }
  } catch {
    // ignore storage errors
  }
  return {
    theme: "light",
    language: "en",
    user: null,
    notificationPrefs: {
      chargingAlerts: false,
      meterAlerts: false,
      partnerApiAlerts: false,
      billingAlerts: false,
      disputeUpdates: false,
      incidentNotifications: false,
    },
  };
}

export interface AuthGateState {
  open: boolean;
  mode: "signin" | "signup";
  targetRoute: AppRoute | null;
}

interface AppContextValue {
  route: AppRoute;
  navigate: (next: AppRoute) => void;
  authGate: AuthGateState;
  openAuthGate: (mode?: "signin" | "signup", targetRoute?: AppRoute | null) => void;
  closeAuthGate: () => void;
  focusedStationId: string | null;
  setFocusedStationId: (id: string | null) => void;
  theme: ThemePreference;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: ThemePreference) => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  user: AuthUser | null;
  loginDemoUser: (name: string, email: string, role: UserRole) => void;
  loginFirebaseUser: (user: AuthUser) => void;
  updateProfile: (updates: Partial<Pick<AuthUser, "name" | "role">>) => void;
  logout: () => Promise<void>;
  notificationPrefs: NotificationSettings;
  setNotificationPrefs: (next: NotificationSettings) => void;

  // Domain Data
  chargePoints: ChargePoint[];
  partners: PartnerNetwork[];
  authorisations: RoamingAuthorisation[];
  sessionRecords: SessionRecordCDR[];
  disputes: DisputeCase[];
  contractTests: ContractTestCase[];
  pipelineStages: PipelineStage[];
  incidents: IncidentItem[];
  auditTrail: SessionAuditEntry[];
  breakingFieldSimulated: boolean;

  // Interactive Simulator
  simSnapshot: SessionSnapshot;
  simTimeS: number;
  simCurrentA: number;
  simLocked: boolean;
  simMeterReachable: boolean;
  simSelectedStationId: string;
  simSelectedPartnerId: string;
  setSimSelectedStationId: (id: string) => void;
  setSimSelectedPartnerId: (id: string) => void;
  runSimStep: (opts?: {
    advanceS?: number;
    currentA?: number;
    locked?: boolean;
    meterReachable?: boolean;
  }) => void;
  reconcileSimMeter: (verifiedOk: boolean) => void;
  completeSimSession: () => void;
  resetSimSession: () => void;

  // Operational Actions
  createSimulatedAuthorisation: (input: {
    partnerId: string;
    chargePointId: string;
    decision: "ALLOWED" | "DENIED";
    reason?: string;
  }) => RoamingAuthorisation;
  createBillableSessionFromRecord: (input: {
    sessionId: string;
    partnerId: string;
    chargePointId: string;
    verifiedEnergyKWh: number;
    idempotencyKey: string;
    disputedEnergyKWh?: number;
  }) => { created: boolean; duplicatePrevented: boolean; record: SessionRecordCDR };
  openDisputeCase: (input: {
    sessionId: string;
    reason: string;
    reportedEnergyKWh: number;
  }) => void;
  addDisputeAction: (
    disputeId: string,
    status: DisputeStatus,
    note: string,
    outcome?: "Upheld" | "Partly upheld" | "Rejected"
  ) => void;
  runContractSuite: (partnerId: string | "ALL", simulateBreakingRename?: boolean) => void;
  markIncidentRead: (id: string) => void;
  markAllIncidentsRead: () => void;
  resolveIncident: (id: string) => void;
  appendAuditEvent: (entry: Omit<SessionAuditEntry, "id" | "timestamp">) => void;
  resetAllDemoData: () => void;
  geminiConfigured: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialPrefs = useMemo(() => loadPrefs(), []);
  const [route, setRoute] = useState<AppRoute>(() => loadInitialRoute(Boolean(initialPrefs.user)));
  const [authGate, setAuthGate] = useState<AuthGateState>({
    open: false,
    mode: "signin",
    targetRoute: null,
  });
  const [focusedStationId, setFocusedStationId] = useState<string | null>(null);
  const [theme, setThemeState] = useState<ThemePreference>(initialPrefs.theme);
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");
  const [language, setLanguageState] = useState<LanguageCode>(initialPrefs.language);
  const [user, setUser] = useState<AuthUser | null>(initialPrefs.user);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [notificationPrefs, setNotificationPrefsState] = useState<NotificationSettings>(
    initialPrefs.notificationPrefs
  );
  const [geminiConfigured, setGeminiConfigured] = useState<boolean>(false);

  // Operational stores
  const [chargePoints, setChargePoints] = useState<ChargePoint[]>(() => {
    try {
      const saved = localStorage.getItem(DATA_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.chargePoints)) return parsed.chargePoints;
      }
    } catch {
      // ignore
    }
    return INITIAL_CHARGE_POINTS;
  });
  const [partners, setPartners] = useState<PartnerNetwork[]>(INITIAL_PARTNERS);
  const [authorisations, setAuthorisations] = useState<RoamingAuthorisation[]>(INITIAL_AUTHORISATIONS);
  const [sessionRecords, setSessionRecords] = useState<SessionRecordCDR[]>(INITIAL_SESSION_RECORDS);
  const [disputes, setDisputes] = useState<DisputeCase[]>(INITIAL_DISPUTES);
  const [contractTests, setContractTests] = useState<ContractTestCase[]>(INITIAL_CONTRACT_TESTS);
  const [pipelineStages, setPipelineStages] = useState<PipelineStage[]>(INITIAL_PIPELINE_STAGES);
  const [incidents, setIncidents] = useState<IncidentItem[]>(INITIAL_INCIDENTS);
  const [auditTrail, setAuditTrail] = useState<SessionAuditEntry[]>(INITIAL_AUDIT_EVENTS);
  const [breakingFieldSimulated, setBreakingFieldSimulated] = useState<boolean>(false);

  // Live Session Controller instance
  const controllerRef = useRef<VidyutSessionController>(
    new VidyutSessionController("ses-sim-4022", "VP-MUM-0102", "emsp-001", "corr-sim-81c5")
  );
  const [simTimeS, setSimTimeS] = useState<number>(0);
  const [simCurrentA, setSimCurrentA] = useState<number>(0);
  const [simLocked, setSimLocked] = useState<boolean>(false);
  const [simMeterReachable, setSimMeterReachable] = useState<boolean>(true);
  const [simSelectedStationId, setSimSelectedStationId] = useState<string>("VP-MUM-0102");
  const [simSelectedPartnerId, setSimSelectedPartnerId] = useState<string>("emsp-001");
  const [simSnapshot, setSimSnapshot] = useState<SessionSnapshot>(() =>
    controllerRef.current.snapshot()
  );

  // Check server health & Gemini key status
  useEffect(() => {
    fetch(apiUrl("/api/health"))
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.geminiConfigured === "boolean") {
          setGeminiConfigured(data.geminiConfigured);
        }
      })
      .catch(() => setGeminiConfigured(false));
  }, []);

  // Firebase Auth state readiness + Firestore profile/records sync
  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeAuthState(async (fbUser) => {
      if (!active) return;
      if (fbUser) {
        try {
          const profile = await loadOrCreateUserProfile(fbUser, {
            workspacePersona: initialPrefs.user?.role || "Operations Manager",
            theme: initialPrefs.theme,
            language: initialPrefs.language,
            notifCharging: initialPrefs.notificationPrefs.chargingAlerts,
            notifMeter: initialPrefs.notificationPrefs.meterAlerts,
            notifPartnerApi: initialPrefs.notificationPrefs.partnerApiAlerts,
            notifBilling: initialPrefs.notificationPrefs.billingAlerts,
            notifDisputes: initialPrefs.notificationPrefs.disputeUpdates,
            notifIncidents: initialPrefs.notificationPrefs.incidentNotifications,
          });
          if (!active) return;
          if (profile) {
            setUser({
              id: fbUser.uid,
              name: profile.displayName,
              email: fbUser.email || "operator@vidyut.example",
              avatarUrl: fbUser.photoURL || undefined,
              role: profile.workspacePersona,
              authMode: "firebase",
            });
            setThemeState(profile.theme);
            setLanguageState(profile.language);
            setNotificationPrefsState({
              chargingAlerts: profile.notifCharging,
              meterAlerts: profile.notifMeter,
              partnerApiAlerts: profile.notifPartnerApi,
              billingAlerts: profile.notifBilling,
              disputeUpdates: profile.notifDisputes,
              incidentNotifications: profile.notifIncidents,
            });
          } else {
            setUser({
              id: fbUser.uid,
              name: fbUser.displayName || "vidyut Operator",
              email: fbUser.email || "operator@vidyut.example",
              avatarUrl: fbUser.photoURL || undefined,
              role: initialPrefs.user?.role || "Operations Manager",
              authMode: "firebase",
            });
          }
          const [cloudSessions, cloudDisputes] = await Promise.all([
            loadUserSavedSessions(fbUser.uid),
            loadUserDisputes(fbUser.uid),
          ]);
          if (!active) return;
          if (cloudSessions.length > 0) {
            setSessionRecords((prev) => {
              const ids = new Set(cloudSessions.map((c) => c.sessionId));
              return [...cloudSessions, ...prev.filter((r) => !ids.has(r.sessionId))];
            });
          }
          if (cloudDisputes.length > 0) {
            setDisputes((prev) => {
              const ids = new Set(cloudDisputes.map((d) => d.disputeId));
              return [...cloudDisputes, ...prev.filter((d) => !ids.has(d.disputeId))];
            });
          }
        } catch (err) {
          console.error("Failed syncing Firebase profile:", err);
        }
      } else {
        setUser((prev) => (prev?.authMode === "firebase" ? null : prev));
      }
      if (active) setAuthReady(true);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [initialPrefs]);

  // Theme management with system listener
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const applyTheme = () => {
      const target: "light" | "dark" =
        theme === "system" ? (media.matches ? "dark" : "light") : theme;
      setResolvedTheme(target);
      if (target === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    };
    applyTheme();
    media.addEventListener("change", applyTheme);
    return () => media.removeEventListener("change", applyTheme);
  }, [theme]);

  // Persist user prefs
  useEffect(() => {
    try {
      const payload: PersistedPreferences = {
        theme,
        language,
        user,
        notificationPrefs,
      };
      localStorage.setItem(PREF_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
  }, [theme, language, user, notificationPrefs]);

  // Persist simulated operational lists lightly
  useEffect(() => {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify({ chargePoints }));
    } catch {
      // ignore
    }
  }, [chargePoints]);

  // Persist current route per browser tab so refreshing on landing page stays on landing page
  useEffect(() => {
    try {
      sessionStorage.setItem(ROUTE_KEY, route);
    } catch {
      // ignore
    }
  }, [route]);

  const openAuthGate = (mode: "signin" | "signup" = "signin", targetRoute: AppRoute | null = null) => {
    setAuthGate({ open: true, mode, targetRoute });
  };

  const closeAuthGate = () => {
    setAuthGate((prev) => ({ ...prev, open: false }));
  };

  const navigate = (next: AppRoute) => {
    const publicRoutes: AppRoute[] = ["landing", "signin", "signup"];
    if (!publicRoutes.includes(next) && !user) {
      if (route === "landing") {
        setAuthGate({ open: true, mode: "signin", targetRoute: next });
        return;
      }
      setAuthGate({ open: false, mode: "signin", targetRoute: next });
      setRoute("signin");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setAuthGate((prev) => ({ ...prev, open: false }));
    setRoute(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const setTheme = (next: ThemePreference) => {
    setThemeState(next);
    if (authReady && user?.authMode === "firebase") {
      void saveUserProfileUpdates(user.id, { theme: next }).catch(console.error);
    }
  };

  const setLanguage = (next: LanguageCode) => {
    setLanguageState(next);
    if (authReady && user?.authMode === "firebase") {
      void saveUserProfileUpdates(user.id, { language: next }).catch(console.error);
    }
  };

  const setNotificationPrefs = (next: NotificationSettings) => {
    setNotificationPrefsState(next);
    if (authReady && user?.authMode === "firebase") {
      void saveUserProfileUpdates(user.id, {
        notifCharging: next.chargingAlerts,
        notifMeter: next.meterAlerts,
        notifPartnerApi: next.partnerApiAlerts,
        notifBilling: next.billingAlerts,
        notifDisputes: next.disputeUpdates,
        notifIncidents: next.incidentNotifications,
      }).catch(console.error);
    }
  };

  const loginDemoUser = (name: string, email: string, role: UserRole) => {
    const dest = authGate.targetRoute || "overview";
    setUser({
      id: `demo-${Date.now()}`,
      name: name.trim() || "Akhila Anish Das",
      email: email.trim() || "akhila.das@vidyut-demo.example",
      role,
      authMode: "demo",
    });
    setAuthGate({ open: false, mode: "signin", targetRoute: null });
    setRoute(dest);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const loginFirebaseUser = (fbUser: AuthUser) => {
    const dest = authGate.targetRoute || "overview";
    setUser(fbUser);
    setAuthGate({ open: false, mode: "signin", targetRoute: null });
    setRoute(dest);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateProfile = (updates: Partial<Pick<AuthUser, "name" | "role">>) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
    if (authReady && user?.authMode === "firebase") {
      const patch: Partial<{ displayName: string; workspacePersona: UserRole }> = {};
      if (updates.name && updates.name.trim()) {
        patch.displayName = updates.name.trim().slice(0, 80);
      }
      if (updates.role) {
        patch.workspacePersona = updates.role;
      }
      if (Object.keys(patch).length > 0) {
        void saveUserProfileUpdates(user.id, patch).catch(console.error);
      }
    }
  };

  const logout = async () => {
    await signOutFirebase();
    setUser(null);
    setRoute("landing");
  };

  const appendAuditEvent = (entry: Omit<SessionAuditEntry, "id" | "timestamp">) => {
    const fullEntry: SessionAuditEntry = {
      ...entry,
      id: `aud-${Math.floor(77700 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
    };
    setAuditTrail((prev) => [fullEntry, ...prev]);
  };

  const runSimStep = (opts?: {
    advanceS?: number;
    currentA?: number;
    locked?: boolean;
    meterReachable?: boolean;
  }) => {
    const ctrl = controllerRef.current;
    ctrl.chargePointId = simSelectedStationId;
    ctrl.partnerId = simSelectedPartnerId;

    const nextTime = simTimeS + (opts?.advanceS ?? 0);
    const nextCurrent = opts?.currentA !== undefined ? opts.currentA : simCurrentA;
    const nextLocked = opts?.locked !== undefined ? opts.locked : simLocked;
    const nextMeter = opts?.meterReachable !== undefined ? opts.meterReachable : simMeterReachable;

    setSimTimeS(nextTime);
    setSimCurrentA(nextCurrent);
    setSimLocked(nextLocked);
    setSimMeterReachable(nextMeter);

    const prevAuditCount = ctrl.audit.length;
    ctrl.evaluate({
      nowS: nextTime,
      meterReachable: nextMeter,
      locked: nextLocked,
      currentA: nextCurrent,
    });

    const snap = ctrl.snapshot();
    setSimSnapshot(snap);
    setSimLocked(snap.connectorLocked);

    if (ctrl.audit.length > prevAuditCount) {
      const newest = ctrl.audit.slice(prevAuditCount).reverse();
      setAuditTrail((prev) => [...newest, ...prev]);

      const latest = newest[0];
      if (latest.alarm) {
        setIncidents((prev) => [
          {
            id: `INC-${Math.floor(910 + Math.random() * 890)}`,
            title: `${latest.alarm} — ${ctrl.chargePointId}`,
            severity: latest.alarm === "FALSE_START_ABORTED" ? "Info" : "Critical",
            category:
              latest.alarm === "METER_UNREACHABLE"
                ? "Meter"
                : latest.alarm === "UNEXPECTED_CONNECTOR_UNLOCK"
                ? "Unlock"
                : "Session",
            chargePointId: ctrl.chargePointId,
            sessionId: ctrl.sessionId,
            timestamp: latest.timestamp,
            status: latest.alarm === "FALSE_START_ABORTED" ? "Resolved" : "Active",
            description: latest.event,
            read: true,
          },
          ...prev,
        ]);
      }
    }
  };

  const reconcileSimMeter = (verifiedOk: boolean) => {
    const ctrl = controllerRef.current;
    const prevCount = ctrl.audit.length;
    ctrl.reconcileMeterRecovery(verifiedOk, simTimeS);
    setSimMeterReachable(true);
    const snap = ctrl.snapshot();
    setSimSnapshot(snap);
    if (ctrl.audit.length > prevCount) {
      setAuditTrail((prev) => [...ctrl.audit.slice(prevCount).reverse(), ...prev]);
    }
    if (!verifiedOk) {
      const partner = partners.find((p) => p.id === ctrl.partnerId);
      setDisputes((prev) => [
        {
          disputeId: `DSP-${Math.floor(2026100 + Math.random() * 900)}`,
          sessionId: ctrl.sessionId,
          partnerId: ctrl.partnerId,
          partnerName: partner?.name || "Network A",
          reason: "Simulated meter outage could not be reconciled cleanly",
          reportedEnergyKWh: Number((snap.verifiedEnergyKWh + 0.65).toFixed(2)),
          verifiedEnergyKWh: Number(snap.verifiedEnergyKWh.toFixed(2)),
          disputedEnergyKWh: 0.65,
          evidenceSummary: "Withheld unverified outage interval under BR-09.",
          status: "OPEN",
          assignedTo: user?.name || "Billing & Support",
          createdAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
          notes: [],
        },
        ...prev,
      ]);
    }
  };

  const completeSimSession = () => {
    const ctrl = controllerRef.current;
    const prevCount = ctrl.audit.length;
    ctrl.completeSession(simTimeS);
    const snap = ctrl.snapshot();
    setSimSnapshot(snap);
    if (ctrl.audit.length > prevCount) {
      setAuditTrail((prev) => [...ctrl.audit.slice(prevCount).reverse(), ...prev]);
    }
    const partner = partners.find((p) => p.id === ctrl.partnerId);
    const amountVal = (snap.verifiedEnergyKWh * 9.52).toFixed(2);
    const newCdr: SessionRecordCDR = {
      sessionId: snap.sessionId,
      partnerId: snap.partnerId,
      partnerName: partner?.name || "Network A · Apex Mobility",
      chargePointId: snap.chargePointId,
      startedAt: snap.audit[0]?.timestamp || new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
      endedAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
      startEnergyKWh: 10.0,
      endEnergyKWh: Number((10.0 + snap.verifiedEnergyKWh).toFixed(4)),
      verifiedEnergyKWh: Number(snap.verifiedEnergyKWh.toFixed(4)),
      disputedEnergyKWh: 0,
      tariffVersion: snap.tariffVersion,
      amount: snap.state === "ABORTED" ? "0.00" : amountVal,
      currency: "INR",
      meterQuality: snap.meterQuality,
      settlementStatus:
        snap.state === "ABORTED"
          ? "ABORTED_NO_CHARGE"
          : snap.state === "DISPUTED"
          ? "DISPUTED"
          : "COMPLETED",
      auditReference: snap.audit[snap.audit.length - 1]?.id || "aud-sim",
      idempotencyKey: `idem-${snap.sessionId}`,
    };
    setSessionRecords((prev) => [newCdr, ...prev.filter((r) => r.sessionId !== newCdr.sessionId)]);
    if (authReady && user?.authMode === "firebase") {
      void saveSessionToFirestore(user.id, newCdr, snap.state, snap.billingStatus).catch(
        console.error
      );
    }
  };

  const resetSimSession = () => {
    const nextId = `ses-sim-${Math.floor(4023 + Math.random() * 500)}`;
    controllerRef.current = new VidyutSessionController(
      nextId,
      simSelectedStationId,
      simSelectedPartnerId,
      `corr-${Math.random().toString(16).slice(2, 10)}`
    );
    setSimTimeS(0);
    setSimCurrentA(0);
    setSimLocked(false);
    setSimMeterReachable(true);
    setSimSnapshot(controllerRef.current.snapshot());
  };

  const createSimulatedAuthorisation = (input: {
    partnerId: string;
    chargePointId: string;
    decision: "ALLOWED" | "DENIED";
    reason?: string;
  }): RoamingAuthorisation => {
    const partner = partners.find((p) => p.id === input.partnerId);
    const now = Date.now();
    const record: RoamingAuthorisation = {
      authorizationId: `auth-${Math.random().toString(16).slice(2, 6)}`,
      partnerId: input.partnerId,
      partnerName: partner?.name || input.partnerId,
      chargePointId: input.chargePointId,
      connectorId: "1",
      driverTokenMasked: `tok_${input.partnerId.slice(-3)}_••••_${Math.floor(1000 + Math.random() * 8999)}`,
      authorizationReference: `home-auth-${Math.floor(100000 + Math.random() * 899999)}`,
      issuedAt: new Date(now).toISOString().replace(/\.\d{3}Z$/, "Z"),
      expiresAt: new Date(now + 5 * 60000).toISOString().replace(/\.\d{3}Z$/, "Z"),
      decision: input.decision,
      reason:
        input.reason ||
        (input.decision === "ALLOWED"
          ? "Home eMSP verified active driver account"
          : "ACCOUNT_NOT_ELIGIBLE"),
      correlationId: crypto.randomUUID(),
      sessionId: null,
    };
    setAuthorisations((prev) => [record, ...prev]);
    setPartners((prev) =>
      prev.map((p) =>
        p.id === input.partnerId
          ? { ...p, authorisationRequests: p.authorisationRequests + 1 }
          : p
      )
    );
    return record;
  };

  const createBillableSessionFromRecord = (input: {
    sessionId: string;
    partnerId: string;
    chargePointId: string;
    verifiedEnergyKWh: number;
    idempotencyKey: string;
    disputedEnergyKWh?: number;
  }) => {
    const existing = sessionRecords.find((r) => r.idempotencyKey === input.idempotencyKey);
    if (existing) {
      return { created: false, duplicatePrevented: true, record: existing };
    }
    const partner = partners.find((p) => p.id === input.partnerId);
    const disputedKwh = input.disputedEnergyKWh ?? 0;
    const amount = (input.verifiedEnergyKWh * 9.52).toFixed(2);
    const newRec: SessionRecordCDR = {
      sessionId: input.sessionId,
      partnerId: input.partnerId,
      partnerName: partner?.name || input.partnerId,
      chargePointId: input.chargePointId,
      startedAt: new Date(Date.now() - 1800000).toISOString().replace(/\.\d{3}Z$/, "Z"),
      endedAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
      startEnergyKWh: 10.0,
      endEnergyKWh: Number((10.0 + input.verifiedEnergyKWh).toFixed(2)),
      verifiedEnergyKWh: input.verifiedEnergyKWh,
      disputedEnergyKWh: disputedKwh,
      tariffVersion: "tariff-v2026.4",
      amount,
      currency: "INR",
      meterQuality: disputedKwh > 0 ? "UNRECONCILED" : "VALID",
      settlementStatus: disputedKwh > 0 ? "DISPUTED" : "COMPLETED",
      auditReference: `aud-${Math.floor(77700 + Math.random() * 900)}`,
      idempotencyKey: input.idempotencyKey,
    };
    setSessionRecords((prev) => [newRec, ...prev]);
    return { created: true, duplicatePrevented: false, record: newRec };
  };

  const openDisputeCase = (input: {
    sessionId: string;
    reason: string;
    reportedEnergyKWh: number;
  }) => {
    const session = sessionRecords.find((s) => s.sessionId === input.sessionId);
    const verified = session?.verifiedEnergyKWh ?? 0;
    const disputed = Math.max(0, Number((input.reportedEnergyKWh - verified).toFixed(2)));
    const newDispute: DisputeCase = {
      disputeId: `DSP-2026-${Math.floor(100 + Math.random() * 899)}`,
      sessionId: input.sessionId,
      partnerId: session?.partnerId || "emsp-001",
      partnerName: session?.partnerName || "Network A · Apex Mobility",
      reason: input.reason,
      reportedEnergyKWh: input.reportedEnergyKWh,
      verifiedEnergyKWh: verified,
      disputedEnergyKWh: disputed,
      evidenceSummary: "Opened for review; historical meter readings preserved intact.",
      status: "OPEN",
      assignedTo: user?.name || "Billing & Support",
      createdAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
      notes: [
        {
          id: `dn-${Date.now()}`,
          author: user?.name || "Support Operator",
          timestamp: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
          note: input.reason,
          action: "OPEN_DISPUTE",
        },
      ],
    };
    setDisputes((prev) => [newDispute, ...prev]);
    if (authReady && user?.authMode === "firebase") {
      void saveDisputeToFirestore(user.id, newDispute).catch(console.error);
    }
  };

  const addDisputeAction = (
    disputeId: string,
    status: DisputeStatus,
    note: string,
    outcome?: "Upheld" | "Partly upheld" | "Rejected"
  ) => {
    const ts = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
    setDisputes((prev) =>
      prev.map((d) => {
        if (d.disputeId !== disputeId) return d;
        return {
          ...d,
          status,
          resolutionOutcome: outcome ?? d.resolutionOutcome,
          adjustmentAmount:
            outcome === "Upheld"
              ? "0.00 INR (Disputed energy removed)"
              : outcome === "Partly upheld"
              ? `${(d.verifiedEnergyKWh * 9.52).toFixed(2)} INR (Verified only)`
              : d.adjustmentAmount,
          notes: [
            ...d.notes,
            {
              id: `dn-${Date.now()}`,
              author: user?.name || "Support Investigator",
              timestamp: ts,
              note,
              action: status,
            },
          ],
        };
      })
    );
    if (authReady && user?.authMode === "firebase") {
      void updateDisputeInFirestore(user.id, disputeId, status, outcome).catch(console.error);
    }
  };

  const runContractSuite = (partnerId: string | "ALL", simulateBreakingRename = false) => {
    setBreakingFieldSimulated(simulateBreakingRename);
    const updatedTests = INITIAL_CONTRACT_TESTS.map((tc) => {
      const targetMatch = partnerId === "ALL" || tc.partnerId === partnerId;
      if (!targetMatch) return tc;
      if (simulateBreakingRename && (tc.id === "CT-A-01" || tc.category === "Schema" || tc.category === "Versioning")) {
        return {
          ...tc,
          status: "FAIL" as const,
          failureDetail:
            'Breaking change detected: field "authorizationId" renamed to "authId" without MAJOR version bump (/v2). Compatibility gate G2 violated.',
        };
      }
      return { ...tc, status: "PASS" as const, failureDetail: undefined };
    });

    setContractTests(updatedTests);

    // Update partner contract statuses
    setPartners((prev) =>
      prev.map((p) => {
        const hasFail = updatedTests.some((t) => t.partnerId === p.id && t.status === "FAIL");
        return { ...p, contractStatus: hasFail ? "FAIL" : "PASS" };
      })
    );

    // Update CI/CD pipeline stages
    const anyFail = updatedTests.some((t) => t.status === "FAIL");
    setPipelineStages((prev) =>
      prev.map((st) => {
        if (!anyFail) return { ...st, status: "PASS" };
        if (st.order === 7 || st.order === 8) return { ...st, status: "FAIL" };
        if (st.order > 8) return { ...st, status: "BLOCKED" };
        return { ...st, status: "PASS" };
      })
    );
  };

  const markIncidentRead = (id: string) => {
    setIncidents((prev) => prev.map((i) => (i.id === id ? { ...i, read: true } : i)));
  };

  const markAllIncidentsRead = () => {
    setIncidents((prev) => prev.map((i) => ({ ...i, read: true })));
  };

  const resolveIncident = (id: string) => {
    setIncidents((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: "Resolved", read: true } : i))
    );
  };

  const resetAllDemoData = () => {
    setChargePoints(INITIAL_CHARGE_POINTS);
    setPartners(INITIAL_PARTNERS);
    setAuthorisations(INITIAL_AUTHORISATIONS);
    setSessionRecords(INITIAL_SESSION_RECORDS);
    setDisputes(INITIAL_DISPUTES);
    setContractTests(INITIAL_CONTRACT_TESTS);
    setPipelineStages(INITIAL_PIPELINE_STAGES);
    setIncidents(INITIAL_INCIDENTS);
    setAuditTrail(INITIAL_AUDIT_EVENTS);
    setBreakingFieldSimulated(false);
    resetSimSession();
  };

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        authGate,
        openAuthGate,
        closeAuthGate,
        focusedStationId,
        setFocusedStationId,
        theme,
        resolvedTheme,
        setTheme,
        language,
        setLanguage,
        user,
        loginDemoUser,
        loginFirebaseUser,
        updateProfile,
        logout,
        notificationPrefs,
        setNotificationPrefs,
        chargePoints,
        partners,
        authorisations,
        sessionRecords,
        disputes,
        contractTests,
        pipelineStages,
        incidents,
        auditTrail,
        breakingFieldSimulated,
        simSnapshot,
        simTimeS,
        simCurrentA,
        simLocked,
        simMeterReachable,
        simSelectedStationId,
        simSelectedPartnerId,
        setSimSelectedStationId,
        setSimSelectedPartnerId,
        runSimStep,
        reconcileSimMeter,
        completeSimSession,
        resetSimSession,
        createSimulatedAuthorisation,
        createBillableSessionFromRecord,
        openDisputeCase,
        addDisputeAction,
        runContractSuite,
        markIncidentRead,
        markAllIncidentsRead,
        resolveIncident,
        appendAuditEvent,
        resetAllDemoData,
        geminiConfigured,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}