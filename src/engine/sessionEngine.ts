import type {
  BillingStatus,
  MeterQuality,
  SessionAuditEntry,
  SessionState,
} from "../types/vidyut.ts";

/**
 * Case Study 17 Reference Session State Engine
 * Mirrors session_logic.py (D1-D4) with added energy metering,
 * meter-recovery reconciliation, and append-only audit trail.
 */
export const THRESHOLD_A = 0.5;
export const TIMEOUT_S = 90;
export const NOMINAL_VOLTAGE_V = 230;

export interface CycleInput {
  nowS: number;
  meterReachable: boolean;
  locked: boolean;
  currentA: number;
}

export interface SessionSnapshot {
  sessionId: string;
  chargePointId: string;
  partnerId: string;
  state: SessionState;
  billingActive: boolean;
  billingStatus: BillingStatus;
  billingEverStarted: boolean;
  connectorLocked: boolean;
  connectorUnlockedBySystem: boolean;
  meterUnavailable: boolean;
  meterQuality: MeterQuality;
  currentA: number;
  lowSinceS: number | null;
  lowElapsedS: number;
  lastTimestampS: number;
  verifiedEnergyKWh: number;
  unverifiedEnergyKWh: number;
  correlationId: string;
  tariffVersion: string;
  audit: SessionAuditEntry[];
}

function utcFromOffset(simTimeS: number): string {
  const baseMs = Date.UTC(2026, 11, 8, 10, 20, 0);
  return new Date(baseMs + simTimeS * 1000).toISOString().replace(/\.\d{3}Z$/, "Z");
}

export class VidyutSessionController {
  public sessionId: string;
  public chargePointId: string;
  public partnerId: string;
  public state: SessionState = "WAITING_FOR_CURRENT";
  public billingActive = false;
  public billingStatus: BillingStatus = "NOT_STARTED";
  public billingEverStarted = false;
  public connectorLocked = false;
  public connectorUnlockedBySystem = false;
  public meterUnavailable = false;
  public meterQuality: MeterQuality = "VALID";
  public currentA = 0;
  public lowSinceS: number | null = null;
  public lastTimestampS = 0;
  public verifiedEnergyKWh = 0;
  public unverifiedEnergyKWh = 0;
  public correlationId: string;
  public tariffVersion = "tariff-v2026.4";
  public audit: SessionAuditEntry[] = [];

  constructor(
    sessionId = "ses-sim-001",
    chargePointId = "VP-MUM-0101",
    partnerId = "emsp-001",
    correlationId = "corr-sim-81c5"
  ) {
    this.sessionId = sessionId;
    this.chargePointId = chargePointId;
    this.partnerId = partnerId;
    this.correlationId = correlationId;
  }

  private logEvent(
    simTimeS: number,
    fromState: SessionState,
    toState: SessionState,
    event: string,
    alarm?: string,
    resolutionDetails?: string
  ) {
    this.audit.push({
      id: `aud-${this.audit.length + 1}-${simTimeS}`,
      sessionId: this.sessionId,
      timestamp: utcFromOffset(simTimeS),
      simTimeS,
      connectorLocked: this.connectorLocked,
      currentA: Number(this.currentA.toFixed(2)),
      energyKWh: Number(this.verifiedEnergyKWh.toFixed(4)),
      meterQuality: this.meterQuality,
      billingStatus: this.billingStatus,
      fromState,
      toState,
      event,
      alarm,
      correlationId: this.correlationId,
      tariffVersion: this.tariffVersion,
      resolutionDetails,
    });
  }

  /**
   * One evaluation cycle = one pass through CFG nodes D1..D4.
   * Mirrors session_logic.py exactly while tracking verified vs unverified energy.
   */
  public evaluate(input: CycleInput): SessionState {
    const { nowS, meterReachable, locked, currentA } = input;
    const prevState = this.state;
    const deltaS = Math.max(0, nowS - this.lastTimestampS);
    this.lastTimestampS = nowS;
    this.currentA = currentA;
    this.connectorLocked = locked;

    // Terminal states do not silently transition back into billing
    if (this.state === "ABORTED" || this.state === "FAULT" || this.state === "COMPLETED") {
      return this.state;
    }

    // D1: Is the meter reachable?
    if (!meterReachable) {
      this.meterUnavailable = true;
      this.meterQuality = "UNAVAILABLE";
      this.billingActive = false; // No unverified energy is billed
      if (this.billingEverStarted) {
        this.billingStatus = "SUSPENDED";
      }
      this.lowSinceS = null; // Continuity of verified low-current readings is lost
      this.logEvent(
        nowS,
        prevState,
        this.state,
        "ALERT METER_UNREACHABLE: hold last confirmed state, suspend unverified billing",
        "METER_UNREACHABLE"
      );
      return this.state;
    }

    if (this.meterUnavailable) {
      this.meterUnavailable = false;
      this.meterQuality = "VALID";
      this.logEvent(
        nowS,
        prevState,
        this.state,
        "METER_RECOVERED: readings validated before use"
      );
    }

    // D2: Is the connector locked?
    if (!locked) {
      if (this.state === "CHARGING") {
        this.billingActive = false;
        this.billingStatus = "STOPPED";
        this.state = "FAULT";
        this.logEvent(
          nowS,
          prevState,
          "FAULT",
          "FLAG UNEXPECTED_CONNECTOR_UNLOCK: billing stopped immediately",
          "UNEXPECTED_CONNECTOR_UNLOCK"
        );
      } else {
        this.logEvent(
          nowS,
          prevState,
          this.state,
          "CONNECTOR_UNLOCKED: waiting without billing"
        );
      }
      return this.state;
    }

    // D3: Is current > 0.5 A (strictly greater)?
    if (currentA > THRESHOLD_A) {
      this.lowSinceS = null;
      if (deltaS > 0 && prevState === "CHARGING") {
        // Real energy delta: P = V * I / 1000 * (deltaS / 3600)
        const kwhDelta = ((NOMINAL_VOLTAGE_V * currentA) / 1000) * (deltaS / 3600);
        this.verifiedEnergyKWh = Number((this.verifiedEnergyKWh + kwhDelta).toFixed(4));
      }
      this.state = "CHARGING";
      this.billingActive = true;
      this.billingStatus = "ACTIVE";
      this.billingEverStarted = true;
      this.logEvent(
        nowS,
        prevState,
        "CHARGING",
        prevState === "CHARGING"
          ? `BILLING_CONTINUE: ${currentA.toFixed(2)} A verified`
          : `BILLING_STARTED: locked AND ${currentA.toFixed(2)} A > 0.5 A`
      );
      return this.state;
    }

    // D4: Has current stayed <= 0.5 A for 90 s continuously?
    if (this.lowSinceS === null) {
      this.lowSinceS = nowS;
    }
    const elapsed = nowS - this.lowSinceS;
    if (elapsed >= TIMEOUT_S) {
      this.state = "ABORTED";
      this.billingActive = false;
      this.billingStatus = "STOPPED";
      this.connectorUnlockedBySystem = true;
      this.connectorLocked = false;
      this.logEvent(
        nowS,
        prevState,
        "ABORTED",
        "SESSION_ABORTED: 90 s continuous <= 0.5 A, connector unlocked, no energy charge",
        "FALSE_START_ABORTED"
      );
      return this.state;
    }

    this.logEvent(
      nowS,
      prevState,
      this.state,
      `WAITING_FOR_CURRENT: ${currentA.toFixed(2)} A <= 0.5 A (${elapsed}s / ${TIMEOUT_S}s), no billing`
    );
    return this.state;
  }

  public reconcileMeterRecovery(canReconcile: boolean, nowS: number): SessionState {
    const prevState = this.state;
    if (!canReconcile) {
      this.meterUnavailable = false;
      this.meterQuality = "UNRECONCILED";
      this.billingActive = false;
      this.billingStatus = "DISPUTED";
      this.state = "DISPUTED";
      this.logEvent(
        nowS,
        prevState,
        "DISPUTED",
        "METER_RECONCILIATION_FAILED: unverified energy withheld, session marked DISPUTED",
        "DISPUTED_ENERGY"
      );
      return this.state;
    }

    this.meterUnavailable = false;
    this.meterQuality = "VALID";
    if (this.state === "CHARGING" && this.connectorLocked) {
      this.billingActive = true;
      this.billingStatus = "ACTIVE";
    }
    this.logEvent(
      nowS,
      prevState,
      this.state,
      "METER_RECONCILED: readings validated against last confirmed reading"
    );
    return this.state;
  }

  public completeSession(nowS: number): SessionState {
    const prevState = this.state;
    if (this.state === "ABORTED" || this.state === "DISPUTED") {
      return this.state;
    }
    this.billingActive = false;
    this.billingStatus = "STOPPED";
    this.state = "COMPLETED";
    this.logEvent(
      nowS,
      prevState,
      "COMPLETED",
      `SESSION_COMPLETED: final verified reading ${this.verifiedEnergyKWh.toFixed(4)} kWh`
    );
    return this.state;
  }

  public snapshot(): SessionSnapshot {
    return {
      sessionId: this.sessionId,
      chargePointId: this.chargePointId,
      partnerId: this.partnerId,
      state: this.state,
      billingActive: this.billingActive,
      billingStatus: this.billingStatus,
      billingEverStarted: this.billingEverStarted,
      connectorLocked: this.connectorLocked,
      connectorUnlockedBySystem: this.connectorUnlockedBySystem,
      meterUnavailable: this.meterUnavailable,
      meterQuality: this.meterQuality,
      currentA: this.currentA,
      lowSinceS: this.lowSinceS,
      lowElapsedS: this.lowSinceS !== null ? Math.max(0, this.lastTimestampS - this.lowSinceS) : 0,
      lastTimestampS: this.lastTimestampS,
      verifiedEnergyKWh: this.verifiedEnergyKWh,
      unverifiedEnergyKWh: this.unverifiedEnergyKWh,
      correlationId: this.correlationId,
      tariffVersion: this.tariffVersion,
      audit: [...this.audit],
    };
  }
}

/**
 * Defective Legacy Controller from Case Study 17 problem statement:
 * Inferred CHARGING from connector lock alone without checking current > 0.5 A.
 */
export class LegacyDefectiveController {
  public state: SessionState = "WAITING_FOR_CURRENT";
  public billingActive = false;
  public billingEverStarted = false;

  public evaluate(_nowS: number, _meterReachable: boolean, locked: boolean, _currentA: number): SessionState {
    if (locked) {
      this.state = "CHARGING";
      this.billingActive = true;
      this.billingEverStarted = true;
    }
    return this.state;
  }
}

export function computeAvailability(mtbfHours: number, mttrHours: number): number {
  if (mtbfHours <= 0) return 0;
  return (mtbfHours / (mtbfHours + mttrHours)) * 100;
}
