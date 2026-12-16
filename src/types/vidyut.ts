export type ThemePreference = "light" | "dark" | "system";
export type LanguageCode = "en" | "hi";

export type UserRole =
  | "Administrator"
  | "Operations Manager"
  | "Partner Network User"
  | "Billing and Support"
  | "Viewer";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  authMode: "demo" | "firebase";
  partnerId?: string;
}

export type SessionState =
  | "WAITING_FOR_CURRENT"
  | "CHARGING"
  | "ABORTED"
  | "FAULT"
  | "COMPLETED"
  | "DISPUTED";

export type BillingStatus = "NOT_STARTED" | "ACTIVE" | "SUSPENDED" | "STOPPED" | "DISPUTED";
export type MeterQuality = "VALID" | "UNAVAILABLE" | "UNRECONCILED";

export interface SessionAuditEntry {
  id: string;
  sessionId: string;
  timestamp: string;
  simTimeS: number;
  connectorLocked: boolean;
  currentA: number;
  energyKWh: number;
  meterQuality: MeterQuality;
  billingStatus: BillingStatus;
  fromState: SessionState;
  toState: SessionState;
  event: string;
  alarm?: string;
  correlationId: string;
  tariffVersion: string;
  resolutionDetails?: string;
}

export type DataSourceKind = "LIVE" | "DEMO" | "NOT_CONFIGURED";

export interface ChargePoint {
  id: string;
  hubName: string;
  city: string;
  lat: number;
  lng: number;
  connectorId: string;
  connectorType: "CCS2" | "Type 2" | "CHAdeMO";
  maxPowerKw: number;
  connectorLocked: boolean;
  status: "Available" | "Occupied" | "Offline" | "Faulted" | "Maintenance";
  currentA: number;
  meterStatus: "Reachable" | "Unreachable";
  activeSessionId: string | null;
  availabilityPct: number;
  lastUpdated: string;
  representsCount: number; // Represents cluster slice toward the 2,300 network total
}

export interface PartnerNetwork {
  id: string;
  code: "A" | "B" | "C";
  name: string;
  role: "eMSP";
  connectionStatus: "Connected" | "Degraded";
  apiVersion: string;
  releaseCadence: string;
  lastSync: string;
  authorisationRequests: number;
  sessionCount: number;
  contractStatus: "PASS" | "FAIL";
  healthScore: number;
  credentialsConfigured: boolean;
  deprecationAck: string;
}

export type AuthorisationDecision = "PENDING" | "ALLOWED" | "DENIED" | "EXPIRED";

export interface RoamingAuthorisation {
  authorizationId: string;
  partnerId: string;
  partnerName: string;
  chargePointId: string;
  connectorId: string;
  driverTokenMasked: string;
  authorizationReference: string;
  issuedAt: string;
  expiresAt: string;
  decision: AuthorisationDecision;
  reason: string;
  correlationId: string;
  sessionId: string | null;
}

export interface SessionRecordCDR {
  sessionId: string;
  partnerId: string;
  partnerName: string;
  chargePointId: string;
  startedAt: string;
  endedAt: string;
  startEnergyKWh: number;
  endEnergyKWh: number;
  verifiedEnergyKWh: number;
  disputedEnergyKWh: number;
  tariffVersion: string;
  amount: string;
  currency: "INR";
  meterQuality: MeterQuality;
  settlementStatus: "COMPLETED" | "PENDING_RECONCILIATION" | "DISPUTED" | "ABORTED_NO_CHARGE";
  auditReference: string;
  idempotencyKey: string;
  isIllustrativeExample?: boolean;
}

export type DisputeStatus =
  | "OPEN"
  | "INVESTIGATING"
  | "AWAITING_PARTNER"
  | "RESOLVED"
  | "REJECTED";

export interface DisputeNote {
  id: string;
  author: string;
  timestamp: string;
  note: string;
  action: string;
}

export interface DisputeCase {
  disputeId: string;
  sessionId: string;
  partnerId: string;
  partnerName: string;
  reason: string;
  reportedEnergyKWh: number;
  verifiedEnergyKWh: number;
  disputedEnergyKWh: number;
  evidenceSummary: string;
  status: DisputeStatus;
  assignedTo: string;
  createdAt: string;
  resolutionOutcome?: "Upheld" | "Partly upheld" | "Rejected";
  adjustmentAmount?: string;
  notes: DisputeNote[];
}

export interface ContractTestCase {
  id: string;
  partnerId: string;
  partnerName: string;
  category:
    | "Schema"
    | "Compatibility"
    | "Auth"
    | "Authorisation"
    | "Session"
    | "Billing"
    | "Error"
    | "Versioning";
  name: string;
  expectedContract: string;
  status: "PASS" | "FAIL";
  durationMs: number;
  failureDetail?: string;
}

export interface PipelineStage {
  order: number;
  name: string;
  description: string;
  gateId: string;
  status: "PASS" | "FAIL" | "BLOCKED" | "PENDING";
  durationSec: number;
}

export interface IncidentItem {
  id: string;
  title: string;
  severity: "Critical" | "Warning" | "Info";
  category: "Meter" | "Session" | "Unlock" | "PartnerAPI" | "Contract" | "Billing" | "Availability";
  chargePointId?: string;
  sessionId?: string;
  timestamp: string;
  status: "Active" | "Resolved";
  description: string;
  read: boolean;
}

export interface ApiEndpointDoc {
  method: "GET" | "POST";
  path: string;
  purpose: string;
  scope: string;
  idempotent: boolean;
  sampleRequest?: string;
  sampleResponse: string;
}
