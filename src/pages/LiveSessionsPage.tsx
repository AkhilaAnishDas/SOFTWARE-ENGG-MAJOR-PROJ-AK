import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Lock,
  Play,
  RotateCcw,
  ShieldAlert,
  Unlock,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useApp } from "../context/AppContext.tsx";
import { formatStatusLabel, getCopy } from "../translations/i18n.ts";
import { LegacyDefectiveController, THRESHOLD_A, TIMEOUT_S } from "../engine/sessionEngine.ts";
import {
  LockStatusIndicator,
  PageSectionHeader,
  StateStatusLabel,
  VidyutButton,
  VidyutCard,
} from "../components/ui/VidyutPrimitives.tsx";

export const LiveSessionsPage: React.FC = () => {
  const {
    language,
    chargePoints,
    partners,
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
  } = useApp();
  const t = getCopy(language);
  const isHi = language === "hi";

  const [autoTick, setAutoTick] = useState(false);
  const [sliderCurrent, setSliderCurrent] = useState(simCurrentA);
  const [legacyResult, setLegacyResult] = useState<string | null>(null);

  useEffect(() => {
    setSliderCurrent(simCurrentA);
  }, [simCurrentA]);

  useEffect(() => {
    if (!autoTick) return;
    if (
      simSnapshot.state === "ABORTED" ||
      simSnapshot.state === "FAULT" ||
      simSnapshot.state === "COMPLETED" ||
      simSnapshot.state === "DISPUTED"
    ) {
      setAutoTick(false);
      return;
    }
    const timer = window.setInterval(() => {
      runSimStep({ advanceS: 1 });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [autoTick, simSnapshot.state, runSimStep]);

  const compareWithLegacy = (locked: boolean, currentA: number) => {
    const legacy = new LegacyDefectiveController();
    legacy.evaluate(0, true, locked, currentA);
    const hasDefect = legacy.billingActive && currentA <= THRESHOLD_A;
    setLegacyResult(
      isHi
        ? `पुराना त्रुटिपूर्ण नियंत्रक (${currentA.toFixed(2)} A, लॉक=${locked}): स्थिति=${legacy.state}, बिलिंग=${legacy.billingActive} — ${
            hasDefect ? "फ़ॉल्स-स्टार्ट दोष पकड़ा गया (बिना करंट के गलत शुल्क!)" : "सुरक्षित/समान"
          }`
        : `Legacy Defective Controller (${currentA.toFixed(2)} A, locked=${locked}): state=${legacy.state}, billingActive=${legacy.billingActive} — ${
            hasDefect ? "FALSE-START DEFECT TRIGGERED (wrongly bills without current!)" : "Aligned"
          }`
    );
  };

  const applyCurrentAndEvaluate = (amps: number, advanceS = 0, lockedOverride?: boolean) => {
    const useLocked = lockedOverride !== undefined ? lockedOverride : simLocked;
    setSliderCurrent(amps);
    runSimStep({ advanceS, currentA: amps, locked: useLocked, meterReachable: simMeterReachable });
    compareWithLegacy(useLocked, amps);
  };

  const timerPct = Math.min(100, Math.round((simSnapshot.lowElapsedS / TIMEOUT_S) * 100));
  const currentBarPct = Math.min(100, Math.round((simSnapshot.currentA / 32) * 100));

  const stateNodes = [
    { id: "WAITING_FOR_CURRENT", label: formatStatusLabel("WAITING_FOR_CURRENT", language) },
    { id: "CHARGING", label: formatStatusLabel("CHARGING", language) },
    { id: "ABORTED", label: formatStatusLabel("ABORTED", language) },
    { id: "FAULT", label: formatStatusLabel("FAULT", language) },
    { id: "DISPUTED", label: formatStatusLabel("DISPUTED", language) },
    { id: "COMPLETED", label: formatStatusLabel("COMPLETED", language) },
  ];

  return (
    <div className="space-y-6">
      <PageSectionHeader
        demoLabel={`${t.common.demoBadge} · ${t.simulator.cfgMetricsTitle}`}
        title={t.simulator.title}
        subtitle={t.simulator.subtitle}
        rightSlot={
          <>
            <VidyutButton
              size="sm"
              variant={autoTick ? "danger" : "teal"}
              onClick={() => setAutoTick((v) => !v)}
            >
              <Clock className="w-4 h-4" />
              <span>
                {autoTick
                  ? isHi
                    ? "1s टाइमर रोकें"
                    : "Pause 1s Ticker"
                  : isHi
                    ? "1s लाइव टाइमर चलाएँ"
                    : "Start 1s Live Ticker"}
              </span>
            </VidyutButton>
            <VidyutButton
              size="sm"
              variant="secondary"
              onClick={() => {
                setAutoTick(false);
                resetSimSession();
                setLegacyResult(null);
              }}
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.simulator.resetSession}</span>
            </VidyutButton>
          </>
        }
      />

      {/* Top Live Status Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <VidyutCard tone="cream" className="p-4">
          <p className="text-[11px] font-semibold text-[#5C5248] dark:text-[#ADA496]">
            {t.simulator.currentState}
          </p>
          <div className="mt-1.5">
            <StateStatusLabel status={simSnapshot.state} />
          </div>
          <p className="text-[11px] font-mono text-[#5C5248] dark:text-[#ADA496] mt-1">
            {simSnapshot.sessionId}
          </p>
        </VidyutCard>

        <VidyutCard tone={simSnapshot.billingActive ? "sage" : "ivory"} className="p-4">
          <p className="text-[11px] font-semibold text-[#5C5248] dark:text-[#ADA496]">
            {t.simulator.billingStatus}
          </p>
          <div className="mt-1.5">
            <StateStatusLabel status={simSnapshot.billingStatus} />
          </div>
          <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496] mt-1">
            {simSnapshot.billingActive
              ? isHi
                ? "सत्यापित बिलिंग चालू"
                : "Metered billing active"
              : isHi
                ? "असत्यापित शुल्क शून्य"
                : "Zero unverified billing"}
          </p>
        </VidyutCard>

        <VidyutCard tone="ivory" className="p-4">
          <p className="text-[11px] font-semibold text-[#5C5248] dark:text-[#ADA496]">
            {t.simulator.currentSlider}
          </p>
          <p className="font-display text-2xl font-bold tabular-nums mt-0.5">
            {simSnapshot.currentA.toFixed(2)} A
          </p>
          <div className="w-full h-1.5 rounded-full bg-[#E6DFD0] dark:bg-[#191817] mt-1.5 overflow-hidden">
            <div
              className="h-full transition-all duration-300 bg-[#2E6D5D] dark:bg-[#589E89]"
              style={{ width: `${currentBarPct}%` }}
            />
          </div>
        </VidyutCard>

        <VidyutCard tone="ivory" className="p-4">
          <p className="text-[11px] font-semibold text-[#5C5248] dark:text-[#ADA496]">
            {t.stations.lockCol}
          </p>
          <div className="mt-1.5">
            <LockStatusIndicator locked={simSnapshot.connectorLocked} />
          </div>
          <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496] mt-1">
            {isHi ? "लॉक मात्र से बिल नहीं बनता" : "Lock alone never bills"}
          </p>
        </VidyutCard>

        <VidyutCard tone={simSnapshot.meterUnavailable ? "coral" : "ivory"} className="p-4">
          <p className="text-[11px] font-semibold text-[#5C5248] dark:text-[#ADA496]">
            {t.simulator.meterToggle}
          </p>
          <div className="mt-1.5">
            <StateStatusLabel status={simSnapshot.meterUnavailable ? "UNREACHABLE" : "REACHABLE"} />
          </div>
          <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496] mt-1">
            {t.simulator.meterQuality}: {formatStatusLabel(simSnapshot.meterQuality, language)}
          </p>
        </VidyutCard>

        <VidyutCard tone="beige" className="p-4">
          <p className="text-[11px] font-semibold text-[#5C5248] dark:text-[#ADA496]">
            {t.simulator.verifiedEnergy}
          </p>
          <p className="font-display text-2xl font-bold tabular-nums mt-0.5">
            {simSnapshot.verifiedEnergyKWh.toFixed(4)}
          </p>
          <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496] tabular-nums">
            kWh · t = {simTimeS}s
          </p>
        </VidyutCard>
      </div>

      {/* Main Controls + State Diagram Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <VidyutCard tone="ivory" className="lg:col-span-6 p-5 space-y-5">
          <h2 className="font-display text-xl font-bold">{t.simulator.controlsTitle}</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">{t.simulator.stationLabel}</label>
              <select
                value={simSelectedStationId}
                onChange={(e) => setSimSelectedStationId(e.target.value)}
                className="w-full rounded-xl px-3 py-2 text-xs font-semibold bg-[#E6DFD0]/50 dark:bg-[#191817] border border-[#26211D]/20 dark:border-[#3A3632]"
              >
                {chargePoints.map((cp) => (
                  <option key={cp.id} value={cp.id}>
                    {cp.id} ({cp.city})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.simulator.partnerLabel}</label>
              <select
                value={simSelectedPartnerId}
                onChange={(e) => setSimSelectedPartnerId(e.target.value)}
                className="w-full rounded-xl px-3 py-2 text-xs font-semibold bg-[#E6DFD0]/50 dark:bg-[#191817] border border-[#26211D]/20 dark:border-[#3A3632]"
              >
                {partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Current Slider */}
          <div className="space-y-2 p-4 rounded-xl bg-[#E6DFD0]/55 dark:bg-[#2F2C29] border border-[#26211D]/15 dark:border-[#3A3632]">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>{t.simulator.currentSlider}</span>
              <span className="tabular-nums font-mono text-sm">{sliderCurrent.toFixed(2)} A</span>
            </div>
            <input
              type="range"
              min="0"
              max="32"
              step="0.01"
              value={sliderCurrent}
              onChange={(e) => setSliderCurrent(Number(e.target.value))}
              className="w-full accent-[#2E6D5D]"
            />
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <input
                type="number"
                step="0.01"
                min="0"
                max="80"
                value={sliderCurrent}
                onChange={(e) => setSliderCurrent(Number(e.target.value))}
                className="w-24 rounded-lg px-2.5 py-1.5 text-xs font-mono bg-[#EFEAE0] dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632]"
              />
              <VidyutButton size="sm" onClick={() => applyCurrentAndEvaluate(sliderCurrent, 15)}>
                <Play className="w-3.5 h-3.5" />
                <span>{isHi ? "मूल्यांकन करें (+15s)" : "Evaluate (+15s)"}</span>
              </VidyutButton>
            </div>
            <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496]">{t.simulator.rule05Note}</p>
          </div>

          {/* Hardware Toggles */}
          <div className="flex flex-wrap gap-2.5">
            <VidyutButton
              size="sm"
              variant={simLocked ? "teal" : "secondary"}
              onClick={() => {
                const next = !simLocked;
                runSimStep({ locked: next });
                compareWithLegacy(next, simCurrentA);
              }}
            >
              {simLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              <span>{simLocked ? t.simulator.unlockConnector : t.simulator.lockConnector}</span>
            </VidyutButton>

            <VidyutButton
              size="sm"
              variant={simMeterReachable ? "secondary" : "danger"}
              onClick={() => runSimStep({ meterReachable: !simMeterReachable })}
            >
              {simMeterReachable ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span>{simMeterReachable ? t.simulator.reachable : t.simulator.unreachable}</span>
            </VidyutButton>

            <VidyutButton size="sm" variant="secondary" onClick={() => runSimStep({ advanceS: 30 })}>
              <span>{t.simulator.advance30s}</span>
            </VidyutButton>

            <VidyutButton size="sm" variant="secondary" onClick={() => runSimStep({ advanceS: 90 })}>
              <span>{t.simulator.advance90s}</span>
            </VidyutButton>

            <VidyutButton
              size="sm"
              variant="primary"
              onClick={completeSimSession}
              disabled={simSnapshot.state === "ABORTED" || simSnapshot.state === "DISPUTED"}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t.simulator.completeSession}</span>
            </VidyutButton>
          </div>

          {/* 90-second False-Start Timer Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>{t.simulator.lowCurrentTimer}</span>
              <span className="tabular-nums font-mono">
                {simSnapshot.lowElapsedS}s / {TIMEOUT_S}s
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-[#E6DFD0] dark:bg-[#191817] overflow-hidden border border-[#26211D]/15 dark:border-[#3A3632]">
              <div
                className={`h-full transition-all duration-300 ${
                  simSnapshot.lowElapsedS >= 90 ? "bg-[#C75D42]" : "bg-[#D49B2A]"
                }`}
                style={{ width: `${timerPct}%` }}
              />
            </div>
          </div>

          {/* Meter Recovery Controls */}
          {simSnapshot.meterUnavailable && (
            <div className="p-4 rounded-xl bg-[#C75D42]/20 border border-[#C75D42]/45 space-y-2">
              <p className="text-xs font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-[#9E3E26] dark:text-[#C75D42]" />
                <span>
                  {isHi
                    ? "मीटर संपर्क बाधित — असत्यापित बिलिंग निलंबित"
                    : "Meter Outage Active — Unverified Billing Suspended"}
                </span>
              </p>
              <div className="flex flex-wrap gap-2">
                <VidyutButton size="sm" variant="teal" onClick={() => reconcileSimMeter(true)}>
                  {t.simulator.reconcileOk}
                </VidyutButton>
                <VidyutButton size="sm" variant="danger" onClick={() => reconcileSimMeter(false)}>
                  {t.simulator.reconcileFail}
                </VidyutButton>
              </div>
            </div>
          )}
        </VidyutCard>

        {/* Quick Verification Scenarios & State Diagram */}
        <VidyutCard tone="sage" className="lg:col-span-6 p-5 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold">{t.simulator.scenariosTitle}</h2>
            <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">{t.simulator.cfgDetails}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <VidyutButton
              size="sm"
              variant="secondary"
              onClick={() => {
                resetSimSession();
                setTimeout(() => {
                  runSimStep({ locked: true, currentA: 0, advanceS: 0 });
                  compareWithLegacy(true, 0);
                }, 0);
              }}
            >
              0 A ({formatStatusLabel("WAITING_FOR_CURRENT", language)})
            </VidyutButton>
            <VidyutButton
              size="sm"
              variant="secondary"
              onClick={() => {
                resetSimSession();
                setTimeout(() => {
                  runSimStep({ locked: true, currentA: 0.5, advanceS: 0 });
                  compareWithLegacy(true, 0.5);
                }, 0);
              }}
            >
              0.50 A (Strict &gt; 0.5)
            </VidyutButton>
            <VidyutButton
              size="sm"
              variant="primary"
              onClick={() => {
                resetSimSession();
                setTimeout(() => {
                  runSimStep({ locked: true, currentA: 16.0, advanceS: 0 });
                  compareWithLegacy(true, 16.0);
                }, 0);
              }}
            >
              {t.simulator.scenValid}
            </VidyutButton>
            <VidyutButton
              size="sm"
              variant="secondary"
              onClick={() => {
                resetSimSession();
                setTimeout(() => {
                  runSimStep({ locked: true, currentA: 0.0, advanceS: 0 });
                  runSimStep({ locked: true, currentA: 0.0, advanceS: 89 });
                }, 0);
              }}
            >
              89 s (No Abort)
            </VidyutButton>
            <VidyutButton
              size="sm"
              variant="danger"
              onClick={() => {
                resetSimSession();
                setTimeout(() => {
                  runSimStep({ locked: true, currentA: 0.0, advanceS: 0 });
                  runSimStep({ locked: true, currentA: 0.0, advanceS: 90 });
                  compareWithLegacy(true, 0.0);
                }, 0);
              }}
            >
              {t.simulator.scenFalseStart}
            </VidyutButton>
            <VidyutButton
              size="sm"
              variant="teal"
              onClick={() => {
                resetSimSession();
                setTimeout(() => {
                  runSimStep({ locked: true, currentA: 0.3, advanceS: 0 });
                  runSimStep({ locked: true, currentA: 0.3, advanceS: 60 });
                  runSimStep({ locked: true, currentA: 12.0, advanceS: 15 });
                }, 0);
              }}
            >
              {t.simulator.scenSlowStart}
            </VidyutButton>
            <VidyutButton
              size="sm"
              variant="danger"
              onClick={() => {
                resetSimSession();
                setTimeout(() => {
                  runSimStep({ locked: true, currentA: 10.0, advanceS: 0 });
                  runSimStep({ locked: false, currentA: 10.0, advanceS: 5 });
                }, 0);
              }}
            >
              {t.simulator.scenUnlockFault}
            </VidyutButton>
            <VidyutButton
              size="sm"
              variant="secondary"
              onClick={() => {
                resetSimSession();
                setTimeout(() => {
                  runSimStep({ locked: true, currentA: 8.0, advanceS: 0 });
                  runSimStep({ locked: true, currentA: 0.0, meterReachable: false, advanceS: 5 });
                }, 0);
              }}
            >
              {t.simulator.scenMeterOutage}
            </VidyutButton>
            <VidyutButton size="sm" variant="teal" onClick={() => reconcileSimMeter(true)}>
              {t.simulator.reconcileOk}
            </VidyutButton>
          </div>

          {/* State Machine Nodes Visualizer */}
          <div className="space-y-2">
            <p className="text-xs font-bold">{t.simulator.stateMachineTitle}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {stateNodes.map((n) => {
                const isActive = simSnapshot.state === n.id;
                return (
                  <div
                    key={n.id}
                    className={`rounded-xl px-3 py-2.5 text-xs font-bold border transition-all ${
                      isActive
                        ? "bg-[#D49B2A] text-[#191817] border-[#26211D] shadow-sm"
                        : "bg-[#F7F4EC] dark:bg-[#242220] text-[#5C5248] dark:text-[#ADA496] border-[#26211D]/15 dark:border-[#3A3632]"
                    }`}
                  >
                    <span className="block truncate">{n.label}</span>
                    <span className="text-[10px] font-mono opacity-80">{n.id}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {legacyResult && (
            <div className="p-3.5 rounded-xl bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/20 dark:border-[#3A3632] text-xs space-y-1">
              <p className="font-bold flex items-center gap-1.5 text-[#9E3E26] dark:text-[#C75D42]">
                <ShieldAlert className="w-4 h-4" />
                <span>{isHi ? "पुराना लॉक-मात्र नियंत्रक तुलना (FS02 प्रमाण)" : "Legacy Lock-Only Comparison (FS02 Proof)"}</span>
              </p>
              <p>{legacyResult}</p>
            </div>
          )}
        </VidyutCard>
      </div>

      {/* Live Audit / Event Timeline */}
      <VidyutCard tone="ivory" className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">{t.simulator.auditTitle}</h2>
          <span className="text-xs font-mono text-[#5C5248] dark:text-[#ADA496]">
            {simSnapshot.audit.length}
          </span>
        </div>

        {simSnapshot.audit.length === 0 ? (
          <p className="text-sm text-[#5C5248] dark:text-[#ADA496] py-4">
            {isHi
              ? "स्टेट संक्रमण देखने के लिए कनेक्टर लॉक करें या ऊपर से कोई परीक्षण परिदृश्य चुनें।"
              : "Lock the connector or click any verification scenario above to record state transitions."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#26211D]/15 dark:border-[#3A3632] text-[#5C5248] dark:text-[#ADA496]">
                  <th className="py-2 pr-3">t (s)</th>
                  <th className="py-2 pr-3">{t.simulator.currentState}</th>
                  <th className="py-2 pr-3">{t.stations.lockCol}</th>
                  <th className="py-2 pr-3 text-right">{t.stations.currentCol}</th>
                  <th className="py-2 pr-3">{t.simulator.billingStatus}</th>
                  <th className="py-2">{t.simulator.auditTitle}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#26211D]/10 dark:divide-[#3A3632]/60">
                {[...simSnapshot.audit].reverse().map((ev) => (
                  <tr key={ev.id}>
                    <td className="py-2 pr-3 font-mono tabular-nums">{ev.simTimeS}s</td>
                    <td className="py-2 pr-3 font-mono whitespace-nowrap">
                      {ev.fromState} → {ev.toState}
                    </td>
                    <td className="py-2 pr-3">
                      {ev.connectorLocked ? t.common.connectorLocked : t.common.unlocked}
                    </td>
                    <td className="py-2 pr-3 text-right font-mono tabular-nums">
                      {ev.currentA.toFixed(2)} A
                    </td>
                    <td className="py-2 pr-3">
                      <StateStatusLabel status={ev.billingStatus} />
                    </td>
                    <td className="py-2">{ev.event}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </VidyutCard>
    </div>
  );
};
