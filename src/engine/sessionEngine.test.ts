import test from "node:test";
import assert from "node:assert/strict";
import {
  LegacyDefectiveController,
  VidyutSessionController,
  computeAvailability,
} from "./sessionEngine.ts";
import { TRANSLATIONS } from "../translations/i18n.ts";

test("TC01: locked zero current for 30s stays WAITING_FOR_CURRENT with no billing", () => {
  const c = new VidyutSessionController();
  for (const t of [0, 15, 30]) {
    c.evaluate({ nowS: t, meterReachable: true, locked: true, currentA: 0.0 });
  }
  assert.equal(c.state, "WAITING_FOR_CURRENT");
  assert.equal(c.billingEverStarted, false);
});

test("TC02: boundary exactly 0.5 A does not start billing (strict > 0.5 A)", () => {
  const c = new VidyutSessionController();
  c.evaluate({ nowS: 0, meterReachable: true, locked: true, currentA: 0.5 });
  assert.equal(c.state, "WAITING_FOR_CURRENT");
  assert.equal(c.billingActive, false);
});

test("TC03: locked with 0.51 A / 0.6 A starts CHARGING and billing", () => {
  const c = new VidyutSessionController();
  c.evaluate({ nowS: 0, meterReachable: true, locked: true, currentA: 0.51 });
  assert.equal(c.state, "CHARGING");
  assert.equal(c.billingActive, true);
});

test("TC04 & TC04b: 89s does not abort; 90s continuous low current aborts and unlocks", () => {
  const c = new VidyutSessionController();
  c.evaluate({ nowS: 0, meterReachable: true, locked: true, currentA: 0.0 });
  c.evaluate({ nowS: 89, meterReachable: true, locked: true, currentA: 0.0 });
  assert.equal(c.state, "WAITING_FOR_CURRENT");

  c.evaluate({ nowS: 90, meterReachable: true, locked: true, currentA: 0.0 });
  assert.equal(c.state, "ABORTED");
  assert.equal(c.connectorUnlockedBySystem, true);
  assert.equal(c.billingEverStarted, false);
});

test("TC05: unexpected unlock during CHARGING stops billing and sets FAULT", () => {
  const c = new VidyutSessionController();
  c.evaluate({ nowS: 0, meterReachable: true, locked: true, currentA: 10.0 });
  c.evaluate({ nowS: 5, meterReachable: true, locked: false, currentA: 10.0 });
  assert.equal(c.state, "FAULT");
  assert.equal(c.billingActive, false);
  assert.ok(c.audit.some((e) => e.event.includes("UNEXPECTED_CONNECTOR_UNLOCK")));
});

test("TC06 & TC07: meter unreachable holds last confirmed state, suspends billing, and resets low-current timer on recovery", () => {
  const c1 = new VidyutSessionController();
  c1.evaluate({ nowS: 0, meterReachable: true, locked: true, currentA: 8.0 });
  c1.evaluate({ nowS: 5, meterReachable: false, locked: true, currentA: 0.0 });
  assert.equal(c1.state, "CHARGING");
  assert.equal(c1.billingActive, false);

  const c2 = new VidyutSessionController();
  c2.evaluate({ nowS: 0, meterReachable: true, locked: true, currentA: 0.0 });
  c2.evaluate({ nowS: 60, meterReachable: false, locked: true, currentA: 0.0 });
  c2.evaluate({ nowS: 70, meterReachable: true, locked: true, currentA: 0.0 });
  c2.evaluate({ nowS: 150, meterReachable: true, locked: true, currentA: 0.0 });
  assert.equal(c2.state, "WAITING_FOR_CURRENT");
  c2.evaluate({ nowS: 160, meterReachable: true, locked: true, currentA: 0.0 });
  assert.equal(c2.state, "ABORTED");
});

test("TC08: current rising > 0.5 A before 90s resets timer and enters CHARGING", () => {
  const c = new VidyutSessionController();
  c.evaluate({ nowS: 0, meterReachable: true, locked: true, currentA: 0.0 });
  c.evaluate({ nowS: 60, meterReachable: true, locked: true, currentA: 0.0 });
  c.evaluate({ nowS: 75, meterReachable: true, locked: true, currentA: 2.0 });
  assert.equal(c.state, "CHARGING");
  assert.equal(c.billingActive, true);
  assert.equal(c.lowSinceS, null);
});

test("FS01 & FS02: false-start regression passes on corrected logic and catches LegacyDefectiveController", () => {
  const corrected = new VidyutSessionController();
  const legacy = new LegacyDefectiveController();

  for (let t = 0; t <= 90; t += 15) {
    corrected.evaluate({ nowS: t, meterReachable: true, locked: true, currentA: 0.0 });
    assert.notEqual(corrected.state, "CHARGING");
    assert.equal(corrected.billingActive, false);

    legacy.evaluate(t, true, true, 0.0);
  }
  assert.equal(corrected.state, "ABORTED");
  assert.equal(legacy.billingActive, true);
});

test("Availability formula: MTBF 1100h, MTTR 4h yields ~99.6377%", () => {
  const avail = computeAvailability(1100, 4);
  assert.ok(Math.abs(avail - 99.637681) < 0.001);
});

test("i18n parity & lowercase brand wordmark rules", () => {
  assert.equal(TRANSLATIONS.en.brandWordmark, "vidyut");
  assert.equal(TRANSLATIONS.en.prabhaTitle, "prabha");
  assert.equal(TRANSLATIONS.hi.brandWordmark, "विद्युत");
  assert.equal(TRANSLATIONS.hi.prabhaTitle, "प्रभा");

  function collectLeafKeys(obj: Record<string, unknown>, prefix = ""): string[] {
    const keys: string[] = [];
    for (const [k, v] of Object.entries(obj)) {
      const path = prefix ? `${prefix}.${k}` : k;
      if (v && typeof v === "object" && !Array.isArray(v)) {
        keys.push(...collectLeafKeys(v as Record<string, unknown>, path));
      } else {
        keys.push(path);
      }
    }
    return keys.sort();
  }

  assert.deepEqual(
    collectLeafKeys(TRANSLATIONS.en as unknown as Record<string, unknown>),
    collectLeafKeys(TRANSLATIONS.hi as unknown as Record<string, unknown>)
  );
});
