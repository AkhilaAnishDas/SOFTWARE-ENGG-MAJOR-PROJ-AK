import React, { useState } from "react";
import { CheckCircle2, Copy, Download, ShieldCheck } from "lucide-react";
import { useApp } from "../context/AppContext.tsx";
import { getCopy } from "../translations/i18n.ts";
import type { SessionRecordCDR } from "../types/vidyut.ts";
import { CopyModal } from "../components/ui/CopyModal.tsx";
import { downloadTextFile } from "../utils/downloadFile.ts";
import {
  PageSectionHeader,
  StateStatusLabel,
  VidyutButton,
  VidyutCard,
  VidyutModal,
} from "../components/ui/VidyutPrimitives.tsx";

export const BillingPage: React.FC = () => {
  const { sessionRecords, language, createBillableSessionFromRecord } = useApp();
  const t = getCopy(language);
  const isHi = language === "hi";

  const [selectedRecord, setSelectedRecord] = useState<SessionRecordCDR | null>(null);
  const [copyRecord, setCopyRecord] = useState<SessionRecordCDR | null>(null);
  const [idempKey, setIdempKey] = useState("idem-demo-1001");
  const [idempMsg, setIdempMsg] = useState<string | null>(null);

  const totalVerifiedKWh = sessionRecords.reduce((s, r) => s + r.verifiedEnergyKWh, 0);
  const totalDisputedKWh = sessionRecords.reduce((s, r) => s + r.disputedEnergyKWh, 0);
  const pendingCount = sessionRecords.filter(
    (r) => r.settlementStatus === "DISPUTED" || r.settlementStatus === "PENDING_RECONCILIATION"
  ).length;

  const testIdempotentCreate = () => {
    const res = createBillableSessionFromRecord({
      sessionId: `ses-${idempKey.slice(-4)}`,
      partnerId: "emsp-001",
      chargePointId: "VP-MUM-0101",
      verifiedEnergyKWh: 3.15,
      idempotencyKey: idempKey,
    });
    if (res.duplicatePrevented) {
      setIdempMsg(`${t.billing.duplicatePreventedMsg} (${res.record.sessionId})`);
    } else {
      setIdempMsg(
        `${t.billing.createdCdrMsg} (${res.record.sessionId}: ${res.record.verifiedEnergyKWh} kWh / ${res.record.amount} INR)`
      );
    }
  };

  return (
    <div className="space-y-6">
      <PageSectionHeader
        demoLabel={`${t.common.demoBadge} · BR-01 to BR-16`}
        title={t.billing.title}
        subtitle={t.billing.subtitle}
        rightSlot={
          <VidyutButton
            size="sm"
            variant="teal"
            onClick={() =>
              downloadTextFile(
                "vidyut_cdr_ledger.json",
                JSON.stringify(sessionRecords, null, 2),
                "application/json;charset=utf-8"
              )
            }
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.billing.downloadCdrBtn}</span>
          </VidyutButton>
        }
      />

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <VidyutCard tone="sage" className="p-4">
          <p className="text-xs font-semibold text-[#24574A] dark:text-[#589E89]">
            {t.disputes.verifiedKwh}
          </p>
          <p className="font-display text-2xl font-bold tabular-nums mt-1">
            {totalVerifiedKWh.toFixed(2)} kWh
          </p>
        </VidyutCard>
        <VidyutCard tone="ivory" className="p-4">
          <p className="text-xs font-semibold text-[#5C5248] dark:text-[#ADA496]">
            {t.billing.ledgerTitle}
          </p>
          <p className="font-display text-2xl font-bold tabular-nums mt-1">
            {sessionRecords.length}
          </p>
        </VidyutCard>
        <VidyutCard tone="coral" className="p-4">
          <p className="text-xs font-semibold text-[#9E3E26] dark:text-[#DE765A]">
            {t.disputes.disputedKwh}
          </p>
          <p className="font-display text-2xl font-bold tabular-nums mt-1">
            {totalDisputedKWh.toFixed(2)} kWh
          </p>
        </VidyutCard>
        <VidyutCard tone="cream" className="p-4">
          <p className="text-xs font-semibold text-[#5C5248] dark:text-[#ADA496]">
            {t.overview.kpiDisputes}
          </p>
          <p className="font-display text-2xl font-bold tabular-nums mt-1">{pendingCount}</p>
        </VidyutCard>
      </div>

      {/* Idempotency Verification Card */}
      <VidyutCard tone="cream" className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2E6D5D] dark:text-[#589E89]" />
            <span>{t.billing.testIdempotencyTitle} (BR-11)</span>
          </h2>
          <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">
            {isHi
              ? "समान Idempotency-Key के साथ अनुरोध दोहराने पर मूल CDR वापस आता है और दोहरी बिलिंग कभी नहीं होती।"
              : "Repeating a create request with the same Idempotency-Key returns the original CDR and prevents duplicate billing."}
          </p>
          {idempMsg && (
            <p className="text-xs font-bold text-[#24574A] dark:text-[#589E89] pt-1">{idempMsg}</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            type="text"
            value={idempKey}
            onChange={(e) => setIdempKey(e.target.value)}
            aria-label={t.billing.idempKeyInput}
            className="rounded-xl px-3 py-2 text-xs font-mono bg-[#F7F4EC] dark:bg-[#191817] border border-[#26211D]/18 dark:border-[#3A3632] w-44"
          />
          <VidyutButton size="sm" onClick={testIdempotentCreate}>
            <Copy className="w-3.5 h-3.5" />
            <span>{t.billing.submitCdrBtn}</span>
          </VidyutButton>
        </div>
      </VidyutCard>

      {/* CDR Table */}
      <VidyutCard tone="ivory" className="p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold">{t.billing.ledgerTitle}</h2>
          <span className="text-xs text-[#5C5248] dark:text-[#ADA496]">
            ses-4012 · {t.billing.ses4012Badge}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#26211D]/12 dark:border-[#3A3632] text-[#5C5248] dark:text-[#ADA496]">
                <th className="py-2 pr-3">{t.billing.sessionIdInput}</th>
                <th className="py-2 pr-3">{t.authorisations.partnerCol}</th>
                <th className="py-2 pr-3">{t.authorisations.stationCol}</th>
                <th className="py-2 pr-3 text-right">{t.billing.energyInput}</th>
                <th className="py-2 pr-3">Tariff</th>
                <th className="py-2 pr-3 text-right">INR</th>
                <th className="py-2 pr-3">{t.simulator.meterQuality}</th>
                <th className="py-2 pr-3">{t.common.status}</th>
                <th className="py-2 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#26211D]/10 dark:divide-[#3A3632]/70">
              {sessionRecords.map((rec) => (
                <tr key={rec.sessionId} className="hover:bg-[#E6DFD0]/45 dark:hover:bg-[#2F2C29]/60">
                  <td className="py-2.5 pr-3 font-mono font-bold">
                    {rec.sessionId}
                    {rec.isIllustrativeExample && (
                      <span className="ml-1.5 text-[10px] font-sans font-semibold text-[#B9831D] dark:text-[#D9A438]">
                        ({t.billing.ses4012Badge})
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pr-3 truncate max-w-[150px]">{rec.partnerName}</td>
                  <td className="py-2.5 pr-3 font-mono">{rec.chargePointId}</td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums font-semibold">
                    {rec.verifiedEnergyKWh.toFixed(2)}
                  </td>
                  <td className="py-2.5 pr-3 font-mono">{rec.tariffVersion}</td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums font-bold">
                    {rec.amount} {rec.currency}
                  </td>
                  <td className="py-2.5 pr-3">
                    <StateStatusLabel status={rec.meterQuality} />
                  </td>
                  <td className="py-2.5 pr-3">
                    <StateStatusLabel status={rec.settlementStatus} />
                  </td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex gap-1.5">
                      <VidyutButton size="sm" variant="secondary" onClick={() => setSelectedRecord(rec)}>
                        {t.common.viewDetails}
                      </VidyutButton>
                      <VidyutButton size="sm" variant="ghost" onClick={() => setCopyRecord(rec)}>
                        {t.billing.inspectCdr}
                      </VidyutButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </VidyutCard>

      <VidyutModal
        open={Boolean(selectedRecord)}
        onClose={() => setSelectedRecord(null)}
        title={selectedRecord ? `CDR ${selectedRecord.sessionId}` : ""}
      >
        {selectedRecord && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-[#E6DFD0]/70 dark:bg-[#2F2C29]">
                <p className="text-[#5C5248] dark:text-[#ADA496]">kWh</p>
                <p className="font-mono font-bold tabular-nums">
                  {selectedRecord.startEnergyKWh.toFixed(2)} → {selectedRecord.endEnergyKWh.toFixed(2)} kWh
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#E6DFD0]/70 dark:bg-[#2F2C29]">
                <p className="text-[#5C5248] dark:text-[#ADA496]">{t.disputes.verifiedKwh}</p>
                <p className="font-mono font-bold tabular-nums">
                  {selectedRecord.verifiedEnergyKWh.toFixed(2)} kWh ({selectedRecord.amount} {selectedRecord.currency})
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#E6DFD0]/70 dark:bg-[#2F2C29]">
                <p className="text-[#5C5248] dark:text-[#ADA496]">Audit Ref</p>
                <p className="font-mono font-bold">{selectedRecord.auditReference}</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#E3ECE8] dark:bg-[#212B28] space-y-1.5">
              <p className="font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#2E6D5D] dark:text-[#589E89]" />
                <span>{t.partners.boundaryTitle}</span>
              </p>
              <p>
                {isHi
                  ? `निपटान रिकॉर्ड ${selectedRecord.partnerName} को भेजा गया। होम eMSP चालक को चालान जारी करता है। विवादित ऊर्जा (${selectedRecord.disputedEnergyKWh.toFixed(2)} kWh) अंतिम निपटान से बाहर रखी गई है।`
                  : `Settlement record sent to ${selectedRecord.partnerName}. The home eMSP issues the driver invoice. Disputed energy (${selectedRecord.disputedEnergyKWh.toFixed(2)} kWh) is excluded from final verified settlement.`}
              </p>
              <p className="font-mono text-[11px] text-[#5C5248] dark:text-[#ADA496]">
                Idempotency-Key: {selectedRecord.idempotencyKey} · Tariff: {selectedRecord.tariffVersion}
              </p>
            </div>
          </div>
        )}
      </VidyutModal>

      <CopyModal
        open={Boolean(copyRecord)}
        onClose={() => setCopyRecord(null)}
        title={copyRecord ? `CDR ${copyRecord.sessionId} JSON` : ""}
        formatLabel={t.common.copyHint}
        content={copyRecord ? JSON.stringify(copyRecord, null, 2) : ""}
        downloadFilename={copyRecord ? `vidyut_${copyRecord.sessionId}_cdr.json` : undefined}
      />
    </div>
  );
};
