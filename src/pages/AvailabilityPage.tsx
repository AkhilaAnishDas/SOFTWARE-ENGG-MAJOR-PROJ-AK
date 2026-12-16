import React, { useState } from "react";
import { Activity, Download, ShieldCheck } from "lucide-react";
import { useApp } from "../context/AppContext.tsx";
import { formatStatusLabel, getCopy } from "../translations/i18n.ts";
import { PROJECT_CONSTANTS } from "../data/seedData.ts";
import { computeAvailability } from "../engine/sessionEngine.ts";
import { downloadTextFile } from "../utils/downloadFile.ts";
import {
  PageSectionHeader,
  StateStatusLabel,
  VidyutButton,
  VidyutCard,
} from "../components/ui/VidyutPrimitives.tsx";
import { SensitivityMttrCurve, SlaGaugeMeter } from "../components/charts/VidyutCharts.tsx";

export const AvailabilityPage: React.FC = () => {
  const { language, incidents } = useApp();
  const t = getCopy(language);
  const isHi = language === "hi";

  const [whatIfMtbf, setWhatIfMtbf] = useState(PROJECT_CONSTANTS.mtbfHours);
  const [whatIfMttr, setWhatIfMttr] = useState(PROJECT_CONSTANTS.mttrHours);

  const baselineAvailability = computeAvailability(
    PROJECT_CONSTANTS.mtbfHours,
    PROJECT_CONSTANTS.mttrHours
  );
  const baselineMargin = baselineAvailability - PROJECT_CONSTANTS.contractedSlaPct;
  const whatIfAvailability = computeAvailability(whatIfMtbf, whatIfMttr);
  const whatIfMargin = whatIfAvailability - PROJECT_CONSTANTS.contractedSlaPct;

  const whatIfScenarios = isHi
    ? [
        { name: "केस स्टडी आधार (Baseline)", mtbf: 1100, mttr: 4 },
        { name: "परिदृश्य A — तेज़ मरम्मत", mtbf: 1100, mttr: 3 },
        { name: "परिदृश्य B — त्वरित डिस्पैच", mtbf: 1100, mttr: 2 },
        { name: "परिदृश्य C — कम विफलताएँ", mtbf: 1200, mttr: 4 },
        { name: "परिदृश्य D — दोनों में सुधार", mtbf: 1200, mttr: 3 },
      ]
    : [
        { name: "Case Study Baseline", mtbf: 1100, mttr: 4 },
        { name: "Scenario A — Faster repair", mtbf: 1100, mttr: 3 },
        { name: "Scenario B — Rapid dispatch", mtbf: 1100, mttr: 2 },
        { name: "Scenario C — Fewer failures", mtbf: 1200, mttr: 4 },
        { name: "Scenario D — Both improved", mtbf: 1200, mttr: 3 },
      ];

  const remediations = isHi
    ? [
        "डिटेक्शन विलंबता कम करने के लिए निरंतर मीटर व संचार निगरानी (MTTR घटता है)।",
        "क्षेत्रीय स्पेयर पार्ट्स व तकनीशियन SLA से MTTR को 4 घंटे से 2–3 घंटे पर लाना।",
        "बार-बार होने वाली कनेक्टर/मीटर त्रुटियों का पूर्वानुमानित रखरखाव (MTBF बढ़ता है)।",
        "आइडेम्पोटेंट फेलओवर और दोहरे संचार पथ ताकि रिकवरी में कभी दोहरा CDR न बने।",
      ]
    : [
        "Continuous meter & communication monitoring to cut detection latency (reduces MTTR).",
        "Regional spare parts staging & technician dispatch SLAs (reduces MTTR from 4 h toward 2–3 h).",
        "Predictive maintenance & root-cause elimination on recurring connector/meter faults (raises MTBF).",
        "Redundant communication paths & idempotent failover so recovery never duplicates billing CDRs.",
      ];

  const handleDownloadReport = () => {
    const report = {
      documentId: "VP-AVAIL-001",
      generatedAt: new Date().toISOString(),
      caseStudyBaseline: {
        mtbfHours: PROJECT_CONSTANTS.mtbfHours,
        mttrHours: PROJECT_CONSTANTS.mttrHours,
        availabilityPct: Number(baselineAvailability.toFixed(4)),
        contractedSlaPct: PROJECT_CONSTANTS.contractedSlaPct,
        marginPctPoints: Number(baselineMargin.toFixed(4)),
        breakEvenMttrHours: 4.418,
      },
      interactiveSimulation: {
        mtbfHours: whatIfMtbf,
        mttrHours: whatIfMttr,
        availabilityPct: Number(whatIfAvailability.toFixed(4)),
        marginPctPoints: Number(whatIfMargin.toFixed(4)),
        meetsSla: whatIfMargin >= 0,
      },
      remediations,
    };
    downloadTextFile(
      "vidyut_availability_sla_report.json",
      JSON.stringify(report, null, 2),
      "application/json;charset=utf-8"
    );
  };

  return (
    <div className="space-y-6">
      <PageSectionHeader
        demoLabel="VP-AVAIL-001 v1.0 · MTBF 1,100 h / MTTR 4 h"
        title={t.availability.title}
        subtitle={t.availability.subtitle}
        rightSlot={
          <VidyutButton size="sm" variant="teal" onClick={handleDownloadReport}>
            <Download className="w-3.5 h-3.5" />
            <span>{t.availability.downloadReportBtn}</span>
          </VidyutButton>
        }
      />

      {/* Core Case-Study Math Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <VidyutCard tone="cream" className="p-4">
          <p className="text-xs font-semibold text-[#5C5248] dark:text-[#ADA496]">MTBF / MTTR</p>
          <p className="font-display text-2xl font-bold tabular-nums mt-1">1,100 h / 4 h</p>
          <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496]">
            {isHi ? "कुल चक्र = 1,104 घंटे" : "Total cycle = 1,104 h"}
          </p>
        </VidyutCard>
        <VidyutCard tone="sage" className="p-4">
          <p className="text-xs font-semibold text-[#24574A] dark:text-[#589E89]">
            {t.overview.kpiAvailability}
          </p>
          <p className="font-display text-2xl font-bold tabular-nums mt-1">
            {baselineAvailability.toFixed(4)}%
          </p>
          <p className="text-[11px] font-mono">1100 ÷ (1100 + 4) × 100</p>
        </VidyutCard>
        <VidyutCard tone="ivory" className="p-4">
          <p className="text-xs font-semibold text-[#5C5248] dark:text-[#ADA496]">
            {t.hero.statSla}
          </p>
          <p className="font-display text-2xl font-bold tabular-nums mt-1">99.6000%</p>
          <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496]">
            {isHi ? "अधिकतम अनुमत डाउनटाइम: 35.04 घंटे/वर्ष" : "Allows 35.04 h/yr downtime"}
          </p>
        </VidyutCard>
        <VidyutCard tone="beige" className="p-4">
          <p className="text-xs font-semibold text-[#5C5248] dark:text-[#ADA496]">SLA Margin</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[#24574A] dark:text-[#589E89] mt-1">
            +{baselineMargin.toFixed(4)} pp
          </p>
          <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496]">
            {t.charts.breakEvenLabel}
          </p>
        </VidyutCard>
      </div>

      {/* Gauge + Sensitivity Curve */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <VidyutCard tone="ivory" className="lg:col-span-5 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold">{t.availability.formulaTitle}</h2>
            <VidyutButton
              size="sm"
              variant="secondary"
              onClick={() => {
                setWhatIfMtbf(1100);
                setWhatIfMttr(4);
              }}
            >
              {t.availability.resetValuesBtn}
            </VidyutButton>
          </div>

          <SlaGaugeMeter
            calculatedPct={whatIfAvailability}
            slaTargetPct={PROJECT_CONSTANTS.contractedSlaPct}
          />

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between font-bold mb-1">
                <span>{t.availability.mtbfLabel}</span>
                <span className="tabular-nums font-mono">{whatIfMtbf} h</span>
              </div>
              <input
                type="range"
                min="800"
                max="1500"
                step="10"
                value={whatIfMtbf}
                onChange={(e) => setWhatIfMtbf(Number(e.target.value))}
                className="w-full accent-[#2E6D5D]"
              />
            </div>
            <div>
              <div className="flex justify-between font-bold mb-1">
                <span>{t.availability.mttrLabel}</span>
                <span className="tabular-nums font-mono">{whatIfMttr.toFixed(2)} h</span>
              </div>
              <input
                type="range"
                min="1"
                max="8"
                step="0.1"
                value={whatIfMttr}
                onChange={(e) => setWhatIfMttr(Number(e.target.value))}
                className="w-full accent-[#D49B2A]"
              />
            </div>
            <div className="p-3 rounded-xl bg-[#E6DFD0] dark:bg-[#2F2C29] flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold">
                {whatIfMargin >= 0 ? t.availability.meetsSla : t.availability.fallsShort}
              </span>
              <StateStatusLabel
                status={`${whatIfMargin >= 0 ? "+" : ""}${whatIfMargin.toFixed(4)} pp (${formatStatusLabel(
                  whatIfMargin >= 0 ? "PASS" : "FAIL",
                  language
                )})`}
              />
            </div>
          </div>
        </VidyutCard>

        <VidyutCard tone="ivory" className="lg:col-span-7 p-5 space-y-4">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#2E6D5D] dark:text-[#589E89]" />
            <span>{t.availability.interactiveMttrTitle}</span>
          </h2>
          <SensitivityMttrCurve
            currentMttr={whatIfMttr}
            mtbf={whatIfMtbf}
            slaPct={PROJECT_CONSTANTS.contractedSlaPct}
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#26211D]/12 dark:border-[#3A3632] text-[#5C5248] dark:text-[#ADA496]">
                  <th className="py-2 pr-3">{t.availability.remediationTitle}</th>
                  <th className="py-2 pr-3 text-right">MTBF</th>
                  <th className="py-2 pr-3 text-right">MTTR</th>
                  <th className="py-2 pr-3 text-right">{t.overview.kpiAvailability}</th>
                  <th className="py-2 text-right">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#26211D]/10 dark:divide-[#3A3632]/70">
                {whatIfScenarios.map((sc) => {
                  const av = computeAvailability(sc.mtbf, sc.mttr);
                  return (
                    <tr key={sc.name}>
                      <td className="py-2 pr-3 font-semibold">{sc.name}</td>
                      <td className="py-2 pr-3 text-right tabular-nums">{sc.mtbf} h</td>
                      <td className="py-2 pr-3 text-right tabular-nums">{sc.mttr} h</td>
                      <td className="py-2 pr-3 text-right font-mono tabular-nums font-bold">
                        {av.toFixed(3)}%
                      </td>
                      <td className="py-2 text-right">
                        <button
                          onClick={() => {
                            setWhatIfMtbf(sc.mtbf);
                            setWhatIfMttr(sc.mttr);
                          }}
                          className="text-xs font-bold text-[#2E6D5D] dark:text-[#589E89] hover:underline cursor-pointer"
                        >
                          {isHi ? "लागू करें" : "Apply"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </VidyutCard>
      </div>

      {/* Remediation Plan & Active Incidents */}
      <VidyutCard tone="sage" className="p-5 space-y-3">
        <h2 className="font-display text-lg font-bold flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#2E6D5D] dark:text-[#589E89]" />
          <span>{t.availability.remediationTitle}</span>
        </h2>
        <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">{t.availability.headroomNote}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {remediations.map((item) => (
            <div key={item} className="p-3 rounded-xl bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/12 dark:border-[#3A3632]">
              {item}
            </div>
          ))}
        </div>
        <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">
          {t.common.activeAlertsLabel}: {incidents.filter((i) => i.status === "Active").length}
        </p>
      </VidyutCard>
    </div>
  );
};
