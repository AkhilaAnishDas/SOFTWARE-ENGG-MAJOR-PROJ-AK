import unittest
from session_logic import SessionController, WAITING, CHARGING, ABORTED, FAULT


class LegacyController:
    """The DEFECTIVE legacy behaviour: 'charging' inferred from connector lock alone."""
    def __init__(self):
        self.state, self.billing_active, self.billing_ever_started = WAITING, False, False

    def evaluate(self, now, meter_reachable, locked, current_a):
        if locked:
            self.state, self.billing_active, self.billing_ever_started = CHARGING, True, True
        return self.state


def run_false_start(ctrl):
    """Locked connector, 0 A, readings every 15 s from 0 s to 90 s."""
    trace = []
    for t in range(0, 91, 15):
        ctrl.evaluate(t, True, True, 0.0)
        trace.append((t, ctrl.state, ctrl.billing_active))
    return trace


class WhiteBoxTests(unittest.TestCase):
    def test_TC01_locked_zero_current_30s_waits_no_billing(self):          # P4 edge E13/E15
        c = SessionController()
        for t in (0, 15, 30):
            c.evaluate(t, True, True, 0.0)
        self.assertEqual(c.state, WAITING)
        self.assertFalse(c.billing_ever_started)

    def test_TC02_boundary_exactly_0_5A_no_billing(self):
        c = SessionController()
        c.evaluate(0, True, True, 0.5)
        self.assertEqual(c.state, WAITING)
        self.assertFalse(c.billing_active)

    def test_TC03_current_0_6A_starts_billing(self):                        # P1 baseline
        c = SessionController()
        c.evaluate(0, True, True, 0.6)
        self.assertEqual(c.state, CHARGING)
        self.assertTrue(c.billing_active)

    def test_TC04_continuous_low_current_90s_aborts_and_unlocks(self):      # P4
        c = SessionController()
        for t in range(0, 91, 15):
            c.evaluate(t, True, True, 0.0)
        self.assertEqual(c.state, ABORTED)
        self.assertFalse(c.billing_ever_started)
        self.assertTrue(any("SESSION_ABORTED" in e for _, e in c.audit))

    def test_TC04b_boundary_89s_does_not_abort(self):
        c = SessionController()
        c.evaluate(0, True, True, 0.0)
        c.evaluate(89, True, True, 0.0)
        self.assertEqual(c.state, WAITING)

    def test_TC05_unlock_during_charging_stops_billing_and_flags(self):     # P3
        c = SessionController()
        c.evaluate(0, True, True, 10.0)
        c.evaluate(5, True, False, 10.0)
        self.assertEqual(c.state, FAULT)
        self.assertFalse(c.billing_active)
        self.assertTrue(any("UNEXPECTED_CONNECTOR_UNLOCK" in e for _, e in c.audit))

    def test_TC06_meter_unreachable_while_charging_holds_state_and_alarms(self):  # P2 (E3,E5)
        c = SessionController()
        c.evaluate(0, True, True, 8.0)
        c.evaluate(5, False, True, 0.0)
        self.assertEqual(c.state, CHARGING)          # last confirmed state held
        self.assertFalse(c.billing_active)           # unverified energy not billed
        self.assertTrue(any("METER_UNREACHABLE" in e for _, e in c.audit))

    def test_TC07_meter_recovery_restarts_low_current_timer(self):          # P2
        c = SessionController()
        c.evaluate(0, True, True, 0.0)
        c.evaluate(60, False, True, 0.0)
        c.evaluate(70, True, True, 0.0)              # recovered: timer restarts at 70
        c.evaluate(150, True, True, 0.0)             # only 80 s of verified low current
        self.assertEqual(c.state, WAITING)
        c.evaluate(160, True, True, 0.0)             # 90 s verified low current
        self.assertEqual(c.state, ABORTED)

    def test_TC08_current_rises_before_timeout_resets_timer_and_charges(self):    # P5
        c = SessionController()
        c.evaluate(0, True, True, 0.0)
        c.evaluate(60, True, True, 0.0)
        c.evaluate(75, True, True, 2.0)
        self.assertEqual(c.state, CHARGING)
        self.assertTrue(c.billing_active)
        self.assertIsNone(c.low_since)

    def test_TC09_unlocked_before_charging_no_billing_no_fault(self):
        c = SessionController()
        c.evaluate(0, True, False, 0.0)
        self.assertEqual(c.state, WAITING)
        self.assertFalse(c.billing_ever_started)

    def test_TC10_unlocked_with_current_never_bills(self):
        c = SessionController()
        c.evaluate(0, True, False, 5.0)
        self.assertFalse(c.billing_ever_started)

    def test_TC11_current_value_table(self):
        for amps, expect in ((0, False), (0.2, False), (0.5, False), (0.6, True), (5, True)):
            c = SessionController()
            c.evaluate(0, True, True, amps)
            self.assertEqual(c.billing_active, expect, msg="%s A" % amps)

    def test_FS01_FALSE_START_DEFECT_locked_0A_90s_never_charges(self):
        """Regression test for last quarter's defect: lock without current must never bill."""
        c = SessionController()
        for t, state, billing in run_false_start(c):
            self.assertNotEqual(state, CHARGING, msg="entered CHARGING at %s s" % t)
            self.assertFalse(billing, msg="billing active at %s s" % t)
        self.assertEqual(c.state, ABORTED)
        self.assertFalse(c.billing_ever_started)
        self.assertTrue(c.audit)

    def test_FS02_the_same_test_FAILS_on_the_legacy_defective_logic(self):
        trace = run_false_start(LegacyController())
        self.assertTrue(any(state == CHARGING or billing for _, state, billing in trace),
                        "legacy logic must be caught by the false-start test")


if __name__ == "__main__":
    unittest.main(verbosity=2)
