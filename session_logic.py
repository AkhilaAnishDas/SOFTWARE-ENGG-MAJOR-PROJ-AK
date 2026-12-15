"""Reference model of the VoltPoint session-state routine (teaching model, not production code).

Given project rules: billing starts only if connector locked AND current > 0.5 A;
locked AND current <= 0.5 A continuously for 90 s -> abort and unlock;
unlocked mid-session -> stop billing and flag; meter unreachable -> hold last state and alarm.
"""
THRESHOLD_A = 0.5
TIMEOUT_S = 90

WAITING, CHARGING, ABORTED, FAULT = "WAITING_FOR_CURRENT", "CHARGING", "ABORTED", "FAULT"


class SessionController:
    def __init__(self):
        self.state = WAITING
        self.billing_active = False
        self.billing_ever_started = False
        self.connector_unlocked_by_system = False
        self.low_since = None          # time when continuous low current began
        self.meter_unavailable = False
        self.audit = []                # (time, event)

    def _log(self, now, event):
        self.audit.append((now, event))

    def evaluate(self, now, meter_reachable, locked, current_a):
        """One evaluation cycle = one pass through the CFG (D1..D4)."""
        # D1: is the meter reachable?
        if not meter_reachable:
            self.meter_unavailable = True
            self.billing_active = False        # no unverified energy is billed
            self.low_since = None              # continuity of verified readings is lost
            self._log(now, "ALERT METER_UNREACHABLE: hold last confirmed state")
            return self.state
        if self.meter_unavailable:
            self.meter_unavailable = False
            self._log(now, "METER_RECOVERED: readings validated before use")

        # D2: is the connector locked?
        if not locked:
            if self.state == CHARGING:
                self.billing_active = False
                self.state = FAULT
                self._log(now, "FLAG UNEXPECTED_CONNECTOR_UNLOCK: billing stopped")
            return self.state

        # D3: is current > 0.5 A (strictly greater)?
        if current_a > THRESHOLD_A:
            self.low_since = None
            self.state = CHARGING
            self.billing_active = True
            self.billing_ever_started = True
            self._log(now, "BILLING_STARTED")
            return self.state

        # D4: has current stayed <= 0.5 A for 90 s?
        if self.low_since is None:
            self.low_since = now
        if now - self.low_since >= TIMEOUT_S:
            self.state = ABORTED
            self.billing_active = False
            self._log(now, "SESSION_ABORTED: connector unlocked, no energy charge")
            return self.state
        return self.state              # remain waiting for current
