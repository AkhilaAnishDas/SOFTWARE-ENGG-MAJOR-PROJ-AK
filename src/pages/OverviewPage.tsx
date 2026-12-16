import React from "react";
import { ArrowRight, CheckCircle2, MapPin, Zap } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useApp } from "../context/AppContext.tsx";
import { getCopy } from "../translations/i18n.ts";
import { PROJECT_CONSTANTS } from "../data/seedData.ts";
import { BrandWordmark } from "../components/ui/BrandWordmark.tsx";
import {
  PageSectionHeader,
  StateStatusLabel,
  VidyutButton,
  VidyutCard,
} from "../components/ui/VidyutPrimitives.tsx";
import {
  PartnerShareChart,
  SlaGaugeMeter,
  WeeklyActivityBarChart,
} from "../components/charts/VidyutCharts.tsx";

export const OverviewPage: React.FC = () => {
  const {
    language,
    navigate,
    chargePoints,
    partners,
    sessionRecords,
    disputes,
    contractTests,
  } = useApp();
  const t = getCopy(language);
  const isHi = language === "hi";
  const prefersReducedMotion = useReducedMotion();

  const availableClusterCount = chargePoints
    .filter((c) => c.status === "Available")
    .reduce((acc, c) => acc + c.representsCount, 0);
  const occupiedClusterCount = chargePoints
    .filter((c) => c.status === "Occupied")
    .reduce((acc, c) => acc + c.representsCount, 0);

  const openDisputesCount = disputes.filter(
    (d) => d.status !== "RESOLVED" && d.status !== "REJECTED"
  ).length;
  const passingTests = contractTests.filter((c) => c.status === "PASS").length;

  const weeklyDemo = isHi
    ? [
        { label: "सोम", sessions: 412, energyKWh: 3180 },
        { label: "मंगल", sessions: 468, energyKWh: 3620 },
        { label: "बुध", sessions: 439, energyKWh: 3410 },
        { label: "गुरु", sessions: 515, energyKWh: 4090 },
        { label: "शुक्र", sessions: 548, energyKWh: 4320 },
        { label: "शनि", sessions: 602, energyKWh: 4850 },
        { label: "रवि", sessions: 571, energyKWh: 4510 },
      ]
    : [
        { label: "Mon", sessions: 412, energyKWh: 3180 },
        { label: "Tue", sessions: 468, energyKWh: 3620 },
        { label: "Wed", sessions: 439, energyKWh: 3410 },
        { label: "Thu", sessions: 515, energyKWh: 4090 },
        { label: "Fri", sessions: 548, energyKWh: 4320 },
        { label: "Sat", sessions: 602, energyKWh: 4850 },
        { label: "Sun", sessions: 571, energyKWh: 4510 },
      ];

  const kpis = [
    {
      label: t.overview.kpiNetworkScope,
      value: PROJECT_CONSTANTS.totalChargePoints.toLocaleString(),
      sub: t.overview.kpiNetworkNote,
      tone: "cream" as const,
    },
    {
      label: t.overview.kpiActiveSessions,
      value: `${occupiedClusterCount.toLocaleString()} / ${availableClusterCount.toLocaleString()}`,
      sub: t.overview.kpiActiveNote,
      tone: "ivory" as const,
    },
    {
      label: t.overview.kpiPartnerNetworks,
      value: "3",
      sub: t.overview.kpiPartnerNote,
      tone: "sage" as const,
    },
    {
      label: t.overview.kpiAvailability,
      value: "99.6377%",
      sub: t.overview.kpiAvailabilityNote,
      tone: "cream" as const,
    },
    {
      label: t.overview.kpiDisputes,
      value: String(openDisputesCount),
      sub: t.overview.kpiDisputesNote,
      tone: openDisputesCount > 0 ? ("coral" as const) : ("ivory" as const),
    },
    {
      label: t.overview.kpiContracts,
      value: `${passingTests}/${contractTests.length}`,
      sub: t.overview.kpiContractsNote,
      tone: "beige" as const,
    },
  ];

  return (
    <div className="space-y-6">
      <PageSectionHeader
        demoLabel={`${t.common.demoBadge} · ${isHi ? "केस स्टडी सं. 17" : "Case Study No. 17"}`}
        title={t.overview.title}
        subtitle={t.overview.subtitle}
        rightSlot={
          <>
            <VidyutButton size="sm" onClick={() => navigate("live-sessions")}>
              <Zap className="w-4 h-4" />
              <span>{t.overview.openSimBtn}</span>
            </VidyutButton>
            <VidyutButton size="sm" variant="teal" onClick={() => navigate("charging-map")}>
              <MapPin className="w-4 h-4" />
              <span>{t.overview.openMapBtn}</span>
            </VidyutButton>
            <VidyutButton size="sm" variant="secondary" onClick={() => navigate("prabha-ai")}>
              <BrandWordmark variant="prabha" withAi className="text-xs" />
            </VidyutButton>
          </>
        }
      />

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi, idx) => (
          <motion.div
            key={kpi.label}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.04 }}
          >
            <VidyutCard tone={kpi.tone} className="p-4 h-full">
              <p className="text-xs font-semibold text-[#5C5248] dark:text-[#ADA496]">{kpi.label}</p>
              <p className="font-display text-2xl font-bold tabular-nums mt-1">{kpi.value}</p>
              <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496] mt-1">{kpi.sub}</p>
            </VidyutCard>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <VidyutCard tone="ivory" className="lg:col-span-5 p-5 space-y-2">
          <div>
            <h2 className="font-display text-lg font-bold">{t.overview.chartWeeklyTitle}</h2>
            <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">{t.overview.chartWeeklySub}</p>
          </div>
          <WeeklyActivityBarChart data={weeklyDemo} />
        </VidyutCard>

        <VidyutCard tone="sage" className="lg:col-span-4 p-5 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold">{t.overview.chartPartnerTitle}</h2>
            <p className="text-xs text-[#24574A] dark:text-[#589E89] font-semibold">
              {t.overview.chartPartnerSub}
            </p>
          </div>
          <PartnerShareChart
            items={[
              { name: partners[0].name, value: partners[0].sessionCount, color: "#2E6D5D" },
              { name: partners[1].name, value: partners[1].sessionCount, color: "#D49B2A" },
              { name: partners[2].name, value: partners[2].sessionCount, color: "#9C784B" },
            ]}
          />
          <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">
            {t.partners.boundaryBody}
          </p>
        </VidyutCard>

        <VidyutCard tone="cream" className="lg:col-span-3 p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-bold">{t.overview.kpiAvailability}</h2>
            <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">
              {t.overview.kpiAvailabilityNote}
            </p>
          </div>
          <SlaGaugeMeter calculatedPct={99.6377} slaTargetPct={99.6} />
          <div className="flex items-center justify-between text-xs pt-2 border-t border-[#26211D]/15 dark:border-[#3A3632]">
            <span className="font-semibold text-[#24574A] dark:text-[#589E89]">+0.0377 pp</span>
            <button
              onClick={() => navigate("availability")}
              className="font-bold underline cursor-pointer"
            >
              {t.common.viewDetails}
            </button>
          </div>
        </VidyutCard>
      </div>

      {/* Simulator Spotlight */}
      <VidyutCard tone="sage" className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold">{t.overview.simSpotlightTitle}</h2>
          <p className="text-xs sm:text-sm text-[#5C5248] dark:text-[#ADA496]">
            {t.overview.simSpotlightSub}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <VidyutButton size="sm" onClick={() => navigate("live-sessions")}>
            {t.overview.openSimBtn}
          </VidyutButton>
          <VidyutButton size="sm" variant="teal" onClick={() => navigate("charging-map")}>
            {t.overview.openMapBtn}
          </VidyutButton>
        </div>
      </VidyutCard>

      {/* Partner Health & Recent Sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <VidyutCard tone="ivory" className="lg:col-span-7 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">{t.billing.ledgerTitle}</h2>
            <button
              onClick={() => navigate("billing")}
              className="text-xs font-bold text-[#2E6D5D] dark:text-[#589E89] inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>{t.common.all}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#26211D]/15 dark:border-[#3A3632] text-[#5C5248] dark:text-[#ADA496]">
                  <th className="py-2 pr-3">{t.billing.sessionIdInput}</th>
                  <th className="py-2 pr-3">{t.authorisations.partnerCol}</th>
                  <th className="py-2 pr-3 text-right">{t.billing.energyInput}</th>
                  <th className="py-2 pr-3 text-right">INR</th>
                  <th className="py-2">{t.common.status}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#26211D]/10 dark:divide-[#3A3632]/60">
                {sessionRecords.slice(0, 5).map((rec) => (
                  <tr key={rec.sessionId} className="hover:bg-[#E6DFD0]/40 dark:hover:bg-[#2F2C29]/60">
                    <td className="py-2.5 pr-3 font-mono font-semibold">{rec.sessionId}</td>
                    <td className="py-2.5 pr-3 truncate max-w-[160px]">{rec.partnerName}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">
                      {rec.verifiedEnergyKWh.toFixed(2)}
                    </td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">
                      {rec.amount} {rec.currency}
                    </td>
                    <td className="py-2.5">
                      <StateStatusLabel status={rec.settlementStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </VidyutCard>

        <VidyutCard tone="beige" className="lg:col-span-5 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">{t.overview.recentAlertsTitle}</h2>
            <button
              onClick={() => navigate("partners")}
              className="text-xs font-bold text-[#2E6D5D] dark:text-[#589E89] hover:underline cursor-pointer"
            >
              {t.overview.viewAllAlertsBtn}
            </button>
          </div>

          <div className="space-y-2.5">
            {partners.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between p-3 rounded-xl bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/15 dark:border-[#3A3632]"
              >
                <div>
                  <p className="text-xs font-bold">{p.name}</p>
                  <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496]">
                    {p.apiVersion} · {p.releaseCadence}
                  </p>
                </div>
                <StateStatusLabel status={p.contractStatus} />
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#26211D]/15 dark:border-[#3A3632] flex items-start gap-2 text-xs text-[#24574A] dark:text-[#589E89]">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="font-semibold">
              {isHi
                ? "सभी 3 पार्टनर eMSPs /v1 संगतता और 12-माह की डेप्रिकेशन नीति के भीतर सामान्य रूप से कार्यरत हैं।"
                : "All 3 partner eMSPs operating smoothly within /v1 contract compatibility and 12-month deprecation policy."}
            </p>
          </div>
        </VidyutCard>
      </div>
    </div>
  );
};
