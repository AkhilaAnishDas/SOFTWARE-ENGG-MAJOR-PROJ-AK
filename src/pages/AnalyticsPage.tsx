import React, { useMemo, useState } from "react";
import { Copy, Download, Search } from "lucide-react";
import { useApp } from "../context/AppContext.tsx";
import { getCopy } from "../translations/i18n.ts";
import type { SessionAuditEntry } from "../types/vidyut.ts";
import { CopyModal } from "../components/ui/CopyModal.tsx";
import { downloadTextFile } from "../utils/downloadFile.ts";
import {
  PageSectionHeader,
  StateStatusLabel,
  VidyutButton,
  VidyutCard,
  VidyutModal,
} from "../components/ui/VidyutPrimitives.tsx";
import { PartnerShareChart, WeeklyActivityBarChart } from "../components/charts/VidyutCharts.tsx";

export const AnalyticsPage: React.FC = () => {
  const { auditTrail, partners, sessionRecords, language } = useApp();
  const t = getCopy(language);
  const isHi = language === "hi";

  const [query, setQuery] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<SessionAuditEntry | null>(null);
  const [copyOpen, setCopyOpen] = useState(false);

  const filteredAudit = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return auditTrail;
    return auditTrail.filter(
      (ev) =>
        ev.sessionId.toLowerCase().includes(q) ||
        ev.event.toLowerCase().includes(q) ||
        ev.correlationId.toLowerCase().includes(q)
    );
  }, [auditTrail, query]);

  const csvContent = useMemo(() => {
    const headers = [
      "AuditID",
      "SessionID",
      "Timestamp",
      "FromState",
      "ToState",
      "ConnectorLocked",
      "CurrentA",
      "EnergyKWh",
      "MeterQuality",
      "BillingStatus",
      "TariffVersion",
      "CorrelationID",
      "Event",
    ];
    const rows = filteredAudit.map((ev) => [
      ev.id,
      ev.sessionId,
      ev.timestamp,
      ev.fromState,
      ev.toState,
      ev.connectorLocked ? "LOCKED" : "UNLOCKED",
      ev.currentA.toFixed(2),
      ev.energyKWh.toFixed(4),
      ev.meterQuality,
      ev.billingStatus,
      ev.tariffVersion,
      ev.correlationId,
      `"${ev.event.replace(/"/g, '""')}"`,
    ]);
    return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  }, [filteredAudit]);

  return (
    <div className="space-y-6">
      <PageSectionHeader
        demoLabel={`${t.common.demoBadge} · ${t.analytics.auditSampleTitle}`}
        title={t.analytics.title}
        subtitle={t.analytics.subtitle}
        rightSlot={
          <>
            <VidyutButton
              size="sm"
              variant="teal"
              onClick={() => downloadTextFile("vidyut_audit_trail.csv", csvContent, "text/csv;charset=utf-8")}
            >
              <Download className="w-4 h-4" />
              <span>{t.analytics.downloadCsvBtn}</span>
            </VidyutButton>
            <VidyutButton size="sm" variant="secondary" onClick={() => setCopyOpen(true)}>
              <Copy className="w-4 h-4" />
              <span>{t.analytics.copyCsvBtn}</span>
            </VidyutButton>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <VidyutCard tone="ivory" className="lg:col-span-6 p-5 space-y-2">
          <h2 className="font-display text-lg font-bold">{t.analytics.weeklyChartTitle}</h2>
          <WeeklyActivityBarChart
            data={
              isHi
                ? [
                    { label: "स1", sessions: 2840, energyKWh: 18400 },
                    { label: "स2", sessions: 3010, energyKWh: 19950 },
                    { label: "स3", sessions: 3190, energyKWh: 21400 },
                    { label: "स4", sessions: 3555, energyKWh: 24800 },
                  ]
                : [
                    { label: "W1", sessions: 2840, energyKWh: 18400 },
                    { label: "W2", sessions: 3010, energyKWh: 19950 },
                    { label: "W3", sessions: 3190, energyKWh: 21400 },
                    { label: "W4", sessions: 3555, energyKWh: 24800 },
                  ]
            }
          />
        </VidyutCard>

        <VidyutCard tone="sage" className="lg:col-span-6 p-5 space-y-4">
          <h2 className="font-display text-lg font-bold">{t.analytics.partnerChartTitle}</h2>
          <PartnerShareChart
            items={[
              { name: partners[0].name, value: partners[0].authorisationRequests, color: "#2E6D5D" },
              { name: partners[1].name, value: partners[1].authorisationRequests, color: "#D49B2A" },
              { name: partners[2].name, value: partners[2].authorisationRequests, color: "#C75D42" },
            ]}
          />
          <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">
            {isHi
              ? `बहीखाते में सक्रिय CDR संख्या: ${sessionRecords.length}। ऐतिहासिक ऑडिट प्रविष्टियाँ बदली नहीं जा सकतीं।`
              : `Active CDRs tracked in ledger: ${sessionRecords.length}. Historical audit entries cannot be silently overwritten.`}
          </p>
        </VidyutCard>
      </div>

      {/* Append-Only Audit Trail Table */}
      <VidyutCard tone="ivory" className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold">{t.analytics.auditSampleTitle}</h2>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5C5248]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.common.search}
              className="w-full rounded-xl pl-9 pr-3 py-1.5 text-xs bg-[#E6DFD0]/70 dark:bg-[#191817] border border-[#26211D]/15 dark:border-[#3A3632]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#26211D]/12 dark:border-[#3A3632] text-[#5C5248] dark:text-[#ADA496]">
                <th className="py-2 pr-3">Audit ID</th>
                <th className="py-2 pr-3">{t.billing.sessionIdInput}</th>
                <th className="py-2 pr-3">UTC</th>
                <th className="py-2 pr-3">{t.simulator.currentState}</th>
                <th className="py-2 pr-3 text-right">{t.stations.currentCol}</th>
                <th className="py-2 pr-3">{t.simulator.billingStatus}</th>
                <th className="py-2 pr-3">{t.simulator.auditTitle}</th>
                <th className="py-2 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#26211D]/10 dark:divide-[#3A3632]/70">
              {filteredAudit.map((ev) => (
                <tr key={ev.id} className="hover:bg-[#E6DFD0]/45 dark:hover:bg-[#2F2C29]/60">
                  <td className="py-2.5 pr-3 font-mono font-bold">{ev.id}</td>
                  <td className="py-2.5 pr-3 font-mono">{ev.sessionId}</td>
                  <td className="py-2.5 pr-3 font-mono text-[11px]">{ev.timestamp}</td>
                  <td className="py-2.5 pr-3 font-mono whitespace-nowrap">
                    {ev.fromState} → {ev.toState}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums">
                    {ev.currentA.toFixed(2)} A
                  </td>
                  <td className="py-2.5 pr-3">
                    <StateStatusLabel status={ev.billingStatus} />
                  </td>
                  <td className="py-2.5 pr-3 max-w-xs truncate">{ev.event}</td>
                  <td className="py-2.5 text-right">
                    <VidyutButton size="sm" variant="secondary" onClick={() => setSelectedEvent(ev)}>
                      {t.common.viewDetails}
                    </VidyutButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </VidyutCard>

      <CopyModal
        open={copyOpen}
        onClose={() => setCopyOpen(false)}
        title={t.analytics.copyModalTitle}
        formatLabel={t.analytics.copyModalFormat}
        content={csvContent}
        downloadFilename="vidyut_audit_trail.csv"
      />

      <VidyutModal
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent ? `Audit Record ${selectedEvent.id}` : ""}
      >
        {selectedEvent && (
          <pre className="p-4 rounded-xl bg-[#191817] text-[#ECE6DA] text-xs font-mono overflow-x-auto border border-[#3A3632]">
            {JSON.stringify(selectedEvent, null, 2)}
          </pre>
        )}
      </VidyutModal>
    </div>
  );
};
