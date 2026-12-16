import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as fbSignOut,
  type Auth,
  type User,
} from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Firestore,
} from "firebase/firestore";
import firebaseAppletConfig from "../../firebase-applet-config.json";
import type {
  DisputeCase,
  DisputeStatus,
  LanguageCode,
  SessionRecordCDR,
  ThemePreference,
  UserRole,
} from "../types/vidyut.ts";

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export interface FirebaseEnvStatus {
  configured: boolean;
  missingKeys: string[];
  projectId: string;
  databaseId: string;
}

const app: FirebaseApp =
  getApps().length > 0 ? getApps()[0] : initializeApp(firebaseAppletConfig);
export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app, firebaseAppletConfig.firestoreDatabaseId);

export function getFirebaseEnvStatus(): FirebaseEnvStatus {
  const configured = Boolean(
    firebaseAppletConfig.apiKey &&
      firebaseAppletConfig.projectId &&
      firebaseAppletConfig.appId &&
      firebaseAppletConfig.firestoreDatabaseId
  );
  return {
    configured,
    missingKeys: configured ? [] : ["firebase-applet-config.json"],
    projectId: firebaseAppletConfig.projectId,
    databaseId: firebaseAppletConfig.firestoreDatabaseId,
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

void testConnection();

export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGooglePopup(): Promise<{
  ok: boolean;
  user?: { uid: string; displayName: string; email: string; photoURL?: string };
  error?: string;
}> {
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const result = await signInWithPopup(auth, provider);
    return {
      ok: true,
      user: {
        uid: result.user.uid,
        displayName: result.user.displayName || "vidyut Operator",
        email: result.user.email || "operator@vidyut.example",
        photoURL: result.user.photoURL || undefined,
      },
    };
  } catch (err: unknown) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Google Sign-In failed.",
    };
  }
}

export async function signOutFirebase(): Promise<void> {
  if (auth.currentUser) {
    await fbSignOut(auth);
  }
}

export interface CloudUserProfile {
  uid: string;
  displayName: string;
  workspacePersona: UserRole;
  theme: ThemePreference;
  language: LanguageCode;
  notifCharging: boolean;
  notifMeter: boolean;
  notifPartnerApi: boolean;
  notifBilling: boolean;
  notifDisputes: boolean;
  notifIncidents: boolean;
}

export async function loadOrCreateUserProfile(
  fbUser: User,
  defaults: {
    workspacePersona: UserRole;
    theme: ThemePreference;
    language: LanguageCode;
    notifCharging: boolean;
    notifMeter: boolean;
    notifPartnerApi: boolean;
    notifBilling: boolean;
    notifDisputes: boolean;
    notifIncidents: boolean;
  }
): Promise<CloudUserProfile | null> {
  if (!fbUser.emailVerified) return null;
  const userPath = `users/${fbUser.uid}`;
  const ref = doc(db, "users", fbUser.uid);

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (snap.exists()) {
    const data = snap.data() as CloudUserProfile;
    return {
      uid: fbUser.uid,
      displayName: data.displayName || fbUser.displayName || "vidyut Operator",
      workspacePersona: data.workspacePersona || defaults.workspacePersona,
      theme: data.theme || defaults.theme,
      language: data.language || defaults.language,
      notifCharging: Boolean(data.notifCharging),
      notifMeter: Boolean(data.notifMeter),
      notifPartnerApi: Boolean(data.notifPartnerApi),
      notifBilling: Boolean(data.notifBilling),
      notifDisputes: Boolean(data.notifDisputes),
      notifIncidents: Boolean(data.notifIncidents),
    };
  }

  const safeName = (fbUser.displayName || "vidyut Operator").trim().slice(0, 80) || "vidyut Operator";
  const payload = {
    uid: fbUser.uid,
    displayName: safeName,
    workspacePersona: defaults.workspacePersona,
    theme: defaults.theme,
    language: defaults.language,
    notifCharging: defaults.notifCharging,
    notifMeter: defaults.notifMeter,
    notifPartnerApi: defaults.notifPartnerApi,
    notifBilling: defaults.notifBilling,
    notifDisputes: defaults.notifDisputes,
    notifIncidents: defaults.notifIncidents,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, userPath);
  }

  return {
    uid: fbUser.uid,
    displayName: safeName,
    workspacePersona: defaults.workspacePersona,
    theme: defaults.theme,
    language: defaults.language,
    notifCharging: defaults.notifCharging,
    notifMeter: defaults.notifMeter,
    notifPartnerApi: defaults.notifPartnerApi,
    notifBilling: defaults.notifBilling,
    notifDisputes: defaults.notifDisputes,
    notifIncidents: defaults.notifIncidents,
  };
}

export async function saveUserProfileUpdates(
  uid: string,
  updates: Partial<{
    displayName: string;
    workspacePersona: UserRole;
    theme: ThemePreference;
    language: LanguageCode;
    notifCharging: boolean;
    notifMeter: boolean;
    notifPartnerApi: boolean;
    notifBilling: boolean;
    notifDisputes: boolean;
    notifIncidents: boolean;
  }>
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const userPath = `users/${uid}`;
  try {
    await updateDoc(doc(db, "users", uid), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function loadUserSavedSessions(uid: string): Promise<SessionRecordCDR[]> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return [];
  }
  const colPath = `users/${uid}/savedSessions`;
  try {
    const q = query(
      collection(db, colPath),
      where("ownerId", "==", uid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const verifiedEnergy = Number(data.verifiedEnergyKWh || 0);
      const disputedEnergy = Number(data.disputedEnergyKWh || 0);
      const partnerId = String(data.partnerId || "emsp-001");
      const partnerMap: Record<string, string> = {
        "emsp-001": "Network A · Apex Mobility",
        "emsp-002": "Network B · BharatCharge",
        "emsp-003": "Network C · Corridoor EV",
      };
      return {
        sessionId: String(data.sessionId || d.id),
        partnerId,
        partnerName: partnerMap[partnerId] || partnerId,
        chargePointId: String(data.chargePointId || "VP-MUM-0102"),
        startedAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
        endedAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
        startEnergyKWh: 10.0,
        endEnergyKWh: Number((10.0 + verifiedEnergy).toFixed(4)),
        verifiedEnergyKWh: verifiedEnergy,
        disputedEnergyKWh: disputedEnergy,
        tariffVersion: String(data.tariffVersion || "tariff-v2026.4"),
        amount: String(data.amountInr || "0.00"),
        currency: "INR",
        meterQuality: (data.meterQuality as SessionRecordCDR["meterQuality"]) || "VALID",
        settlementStatus:
          data.state === "ABORTED"
            ? "ABORTED_NO_CHARGE"
            : data.state === "DISPUTED"
              ? "DISPUTED"
              : "COMPLETED",
        auditReference: "aud-cloud",
        idempotencyKey: String(data.idempotencyKey || `idem-${d.id}`),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function saveSessionToFirestore(
  uid: string,
  cdr: SessionRecordCDR,
  state: "WAITING_FOR_CURRENT" | "CHARGING" | "ABORTED" | "FAULT" | "COMPLETED" | "DISPUTED",
  billingStatus: "NOT_STARTED" | "ACTIVE" | "SUSPENDED" | "STOPPED" | "DISPUTED"
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const safeId = cdr.sessionId.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 64);
  const path = `users/${uid}/savedSessions/${safeId}`;
  const docRef = doc(db, "users", uid, "savedSessions", safeId);
  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      return;
    }
    await setDoc(docRef, {
      ownerId: uid,
      sessionId: safeId,
      partnerId:
        cdr.partnerId === "emsp-002" || cdr.partnerId === "emsp-003" ? cdr.partnerId : "emsp-001",
      chargePointId: cdr.chargePointId.slice(0, 40),
      state,
      billingStatus,
      meterQuality: cdr.meterQuality,
      verifiedEnergyKWh: cdr.verifiedEnergyKWh,
      disputedEnergyKWh: cdr.disputedEnergyKWh,
      amountInr: cdr.amount.slice(0, 24),
      tariffVersion: cdr.tariffVersion.slice(0, 32),
      idempotencyKey: cdr.idempotencyKey.slice(0, 80),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadUserDisputes(uid: string): Promise<DisputeCase[]> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return [];
  }
  const colPath = `users/${uid}/disputes`;
  try {
    const q = query(
      collection(db, colPath),
      where("ownerId", "==", uid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const partnerId = String(data.partnerId || "emsp-001");
      const partnerMap: Record<string, string> = {
        "emsp-001": "Network A · Apex Mobility",
        "emsp-002": "Network B · BharatCharge",
        "emsp-003": "Network C · Corridoor EV",
      };
      const outcome = String(data.resolutionOutcome || "Pending");
      return {
        disputeId: String(data.disputeId || d.id),
        sessionId: String(data.sessionId || "ses-4015"),
        partnerId,
        partnerName: partnerMap[partnerId] || partnerId,
        reason: String(data.reason || "Meter discrepancy review"),
        reportedEnergyKWh: Number(data.reportedEnergyKWh || 0),
        verifiedEnergyKWh: Number(data.verifiedEnergyKWh || 0),
        disputedEnergyKWh: Number(data.disputedEnergyKWh || 0),
        evidenceSummary: "Synced from Firebase Firestore dispute archive.",
        status: (data.status as DisputeStatus) || "OPEN",
        resolutionOutcome:
          outcome === "Upheld" || outcome === "Partly upheld" || outcome === "Rejected"
            ? outcome
            : undefined,
        assignedTo: auth.currentUser?.displayName || "Billing & Support",
        createdAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
        notes: [],
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function saveDisputeToFirestore(uid: string, dispute: DisputeCase): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const safeId = dispute.disputeId.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 64);
  const path = `users/${uid}/disputes/${safeId}`;
  try {
    await setDoc(doc(db, "users", uid, "disputes", safeId), {
      ownerId: uid,
      disputeId: safeId,
      sessionId: dispute.sessionId.slice(0, 64),
      partnerId:
        dispute.partnerId === "emsp-002" || dispute.partnerId === "emsp-003"
          ? dispute.partnerId
          : "emsp-001",
      reason: dispute.reason.trim().slice(0, 300) || "Session discrepancy review",
      reportedEnergyKWh: dispute.reportedEnergyKWh,
      verifiedEnergyKWh: dispute.verifiedEnergyKWh,
      disputedEnergyKWh: dispute.disputedEnergyKWh,
      status: "OPEN",
      resolutionOutcome: "Pending",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateDisputeInFirestore(
  uid: string,
  disputeId: string,
  status: DisputeStatus,
  outcome?: "Upheld" | "Partly upheld" | "Rejected"
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const safeId = disputeId.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 64);
  const path = `users/${uid}/disputes/${safeId}`;
  try {
    await updateDoc(doc(db, "users", uid, "disputes", safeId), {
      status,
      resolutionOutcome: outcome ?? "Pending",
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
