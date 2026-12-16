import React, { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Copy, Download, RotateCcw } from "lucide-react";
import { useApp } from "../context/AppContext.tsx";
import { getCopy } from "../translations/i18n.ts";
import { CopyModal } from "../components/ui/CopyModal.tsx";
import { downloadTextFile } from "../utils/downloadFile.ts";
import {
  PageSectionHeader,
  StateStatusLabel,
  VidyutButton,
  VidyutCard,
} from "../components/ui/VidyutPrimitives.tsx";

export const ContractTestingPage: React.FC = () => {
  const {
    contractTests,
    partners,
    breakingFieldSimulated,
    language,
    runContractSuite,
  } = useApp();
  const t = getCopy(language);
  const isHi = language === "hi";

  const [partnerFilter, setPartnerFilter] = useState<string>("ALL");
  const [copyOpen, setCopyOpen] = useState(false);

  const visibleTests = contractTests.filter(
    (tc) => partnerFilter === "ALL" || tc.partnerId === partnerFilter
  );
  const passCount = contractTests.filter((tc) => tc.status === "PASS").length;
  const failCount = contractTests.filter((tc) => tc.status === "FAIL").length;

  const jsonReport = useMemo(() => {
    const report = {
      generatedAt: new Date().toISOString(),
      mode: "SIMULATED_ACADEMIC_CONTRACT_RUNNER",
      breakingChangeSimulated: breakingFieldSimulated,
      summary: { total: contractTests.length, passed: passCount, failed: failCount },
      partnerStatuses: partners.map((p) => ({
        partnerId: p.id,
        name: p.name,
        contractStatus: p.contractStatus,
      })),
      tests: contractTests,
    };
    return JSON.stringify(report, null, 2);
  }, [breakingFieldSimulated, contractTests, failCount, partners, passCount]);

  return (
    <div className="space-y-6">
      <PageSectionHeader
        demoLabel={`${t.common.demoBadge} · ${t.contractTesting.title}`}
        title={t.contractTesting.title}
        subtitle={t.contractTesting.subtitle}
        rightSlot={
          <>
            <VidyutButton size="sm" variant="teal" onClick={() => runContractSuite("ALL", false)}>
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t.contractTesting.runAllPassBtn}</span>
            </VidyutButton>
            <VidyutButton size="sm" variant="danger" onClick={() => runContractSuite("ALL", true)}>
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{t.contractTesting.simulateBreakingBtn}</span>
            </VidyutButton>
            <VidyutButton
              size="sm"
              variant="primary"
              onClick={() =>
                downloadTextFile("vidyut_contract_test_report.json", jsonReport, "application/json;charset=utf-8")
              }
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.contractTesting.downloadJsonBtn}</span>
            </VidyutButton>
            <VidyutButton size="sm" variant="secondary" onClick={() => setCopyOpen(true)}>
              <Copy className="w-3.5 h-3.5" />
              <span>{t.contractTesting.copyJsonBtn}</span>
            </VidyutButton>
          </>
        }
      />

      {breakingFieldSimulated ? (
        <VidyutCard tone="coral" className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5 text-xs">
            <p className="font-bold text-[#9E3E26] dark:text-[#DE765A]">
              {t.contractTesting.gateAlertTitle}
            </p>
            <p>{t.contractTesting.gateAlertDesc}</p>
          </div>
          <VidyutButton size="sm" variant="secondary" onClick={() => runContractSuite("ALL", false)}>
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.common.reset}</span>
          </VidyutButton>
        </VidyutCard>
      ) : (
        <VidyutCard tone="sage" className="p-4 text-xs font-semibold text-[#24574A] dark:text-[#589E89]">
          {t.contractTesting.allPassBanner}
        </VidyutCard>
      )}

      {/* Partner Suite Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {partners.map((p) => {
          const suite = contractTests.filter((tc) => tc.partnerId === p.id);
          const suitePassed = suite.filter((tc) => tc.status === "PASS").length;
          return (
            <VidyutCard
              key={p.id}
              tone={p.contractStatus === "FAIL" ? "coral" : "sage"}
              className="p-4 space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-mono font-bold">{p.id}</p>
                  <h3 className="font-display font-bold text-base">{p.name}</h3>
                </div>
                <StateStatusLabel status={p.contractStatus} />
              </div>
              <p className="text-xs tabular-nums">
                {suitePassed} / {suite.length} · {p.releaseCadence}
              </p>
              <VidyutButton
                size="sm"
                variant="secondary"
                onClick={() => runContractSuite(p.id, breakingFieldSimulated)}
              >
                {p.code}
              </VidyutButton>
            </VidyutCard>
          );
        })}
      </div>

      {/* Filter + Contract Cases Table */}
      <VidyutCard tone="ivory" className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold tabular-nums">
            {isHi ? `कॉन्ट्रैक्ट परीक्षण (${passCount} सफल · ${failCount} विफल)` : `Contract Assertions (${passCount} Pass · ${failCount} Fail)`}
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {["ALL", ...partners.map((p) => p.id)].map((id) => (
              <button
                key={id}
                onClick={() => setPartnerFilter(id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  partnerFilter === id
                    ? "bg-[#D49B2A] text-[#1E1A16]"
                    : "bg-[#E6DFD0] dark:bg-[#2F2C29] text-[#26211D] dark:text-[#ADA496]"
                }`}
              >
                {id === "ALL" ? t.common.all : id}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#26211D]/12 dark:border-[#3A3632] text-[#5C5248] dark:text-[#ADA496]">
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">{t.authorisations.partnerCol}</th>
                <th className="py-2 pr-3">{t.common.filter}</th>
                <th className="py-2 pr-3">{t.billing.rulesTitle}</th>
                <th className="py-2 pr-3 text-right">{t.devops.durationLabel}</th>
                <th className="py-2">{t.common.status}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#26211D]/10 dark:divide-[#3A3632]/70">
              {visibleTests.map((tc) => (
                <tr key={tc.id} className="hover:bg-[#E6DFD0]/45 dark:hover:bg-[#2F2C29]/60">
                  <td className="py-2.5 pr-3 font-mono font-bold">{tc.id}</td>
                  <td className="py-2.5 pr-3 font-mono">{tc.partnerId}</td>
                  <td className="py-2.5 pr-3">{tc.category}</td>
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold">{tc.name}</p>
                    <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496]">
                      {tc.expectedContract}
                    </p>
                    {tc.failureDetail && (
                      <p className="text-[11px] font-bold text-[#9E3E26] dark:text-[#DE765A] mt-1">
                        {tc.failureDetail}
                      </p>
                    )}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums">
                    {tc.durationMs} ms
                  </td>
                  <td className="py-2.5">
                    <StateStatusLabel status={tc.status} />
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
        title={t.contractTesting.copyModalTitle}
        formatLabel={t.contractTesting.copyModalFormat}
        content={jsonReport}
        downloadFilename="vidyut_contract_test_report.json"
      />
    </div>
  );
};
