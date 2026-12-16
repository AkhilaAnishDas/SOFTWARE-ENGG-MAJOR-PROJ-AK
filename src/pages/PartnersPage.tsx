import React, { useState } from "react";
import { CheckCircle2, KeyRound, Network, Shield } from "lucide-react";
import { useApp } from "../context/AppContext.tsx";
import { getCopy } from "../translations/i18n.ts";
import type { PartnerNetwork } from "../types/vidyut.ts";
import { BrandWordmark } from "../components/ui/BrandWordmark.tsx";
import {
  PageSectionHeader,
  StateStatusLabel,
  VidyutButton,
  VidyutCard,
  VidyutModal,
} from "../components/ui/VidyutPrimitives.tsx";

export const PartnersPage: React.FC = () => {
  const { partners, language, navigate } = useApp();
  const t = getCopy(language);
  const isHi = language === "hi";
  const [selectedPartner, setSelectedPartner] = useState<PartnerNetwork | null>(null);

  return (
    <div className="space-y-6">
      <PageSectionHeader
        demoLabel={`${t.common.demoBadge} · ${isHi ? "ओपन रोमिंग इकोसिस्टम" : "Open Roaming Ecosystem"}`}
        title={t.partners.title}
        subtitle={t.partners.subtitle}
        rightSlot={
          <VidyutButton size="sm" onClick={() => navigate("contract-testing")}>
            {t.sidebar.contractTesting}
          </VidyutButton>
        }
      />

      {/* Explicit Responsibility Boundary Banner */}
      <VidyutCard tone="sage" className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold">{t.partners.boundaryTitle}</h2>
          <p className="text-xs sm:text-sm text-[#5C5248] dark:text-[#ADA496]">
            {t.partners.boundaryBody}
          </p>
        </div>
        <div className="shrink-0 flex items-center gap-2 text-xs font-bold text-[#24574A] dark:text-[#589E89]">
          <Shield className="w-4 h-4" />
          <span>{isHi ? "OAuth 2.0 क्लाइंट क्रेडेंशियल पृथक" : "OAuth 2.0 Client Credentials Isolated"}</span>
        </div>
      </VidyutCard>

      {/* Deprecation Policy Banner */}
      <VidyutCard tone="cream" className="p-5 space-y-1.5">
        <h2 className="font-display text-base font-bold">{t.partners.deprecationTitle}</h2>
        <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">{t.partners.deprecationBody}</p>
      </VidyutCard>

      {/* Three Partner Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {partners.map((p) => (
          <VidyutCard key={p.id} tone="ivory" className="p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-mono font-bold text-[#B9831D] dark:text-[#D49B2A]">
                    {p.id} · {p.role}
                  </p>
                  <h3 className="font-display text-xl font-bold mt-0.5">{p.name}</h3>
                </div>
                <StateStatusLabel status={p.connectionStatus} />
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-[#E6DFD0]/60 dark:bg-[#2F2C29]">
                  <p className="text-[#5C5248] dark:text-[#ADA496]">{t.partners.apiVersion}</p>
                  <p className="font-mono font-bold mt-0.5">{p.apiVersion}</p>
                </div>
                <div className="p-3 rounded-xl bg-[#E6DFD0]/60 dark:bg-[#2F2C29]">
                  <p className="text-[#5C5248] dark:text-[#ADA496]">{t.partners.contractGate}</p>
                  <div className="mt-0.5">
                    <StateStatusLabel status={p.contractStatus} />
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#DBD2C0]/40 dark:bg-[#191817]/70">
                  <p className="text-[#5C5248] dark:text-[#ADA496]">{t.partners.authRequests}</p>
                  <p className="font-bold tabular-nums mt-0.5">
                    {p.authorisationRequests.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#DBD2C0]/40 dark:bg-[#191817]/70">
                  <p className="text-[#5C5248] dark:text-[#ADA496]">{t.partners.sessions}</p>
                  <p className="font-bold tabular-nums mt-0.5">
                    {p.sessionCount.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="text-xs space-y-1 text-[#5C5248] dark:text-[#ADA496]">
                <p>
                  <span className="font-bold">{t.partners.cadence}:</span> {p.releaseCadence}
                </p>
                <p>
                  <span className="font-bold">{t.partners.healthScore}:</span>{" "}
                  <span className="tabular-nums font-semibold">{p.healthScore}%</span>
                </p>
                <p>
                  <span className="font-bold">{t.partners.deprecationAck}:</span> {p.deprecationAck}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#26211D]/15 dark:border-[#3A3632] flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-[#5C5248] dark:text-[#ADA496]">
                {p.lastSync.slice(11, 19)} UTC
              </span>
              <VidyutButton size="sm" variant="secondary" onClick={() => setSelectedPartner(p)}>
                {t.common.viewDetails}
              </VidyutButton>
            </div>
          </VidyutCard>
        ))}
      </div>

      {/* Partner Detail Modal */}
      <VidyutModal
        open={Boolean(selectedPartner)}
        onClose={() => setSelectedPartner(null)}
        title={selectedPartner ? selectedPartner.name : ""}
      >
        {selectedPartner && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#E6DFD0]/60 dark:bg-[#2F2C29]">
                <p className="text-[#5C5248] dark:text-[#ADA496]">Partner ID</p>
                <p className="font-mono font-bold">{selectedPartner.id}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#E6DFD0]/60 dark:bg-[#2F2C29]">
                <p className="text-[#5C5248] dark:text-[#ADA496]">OAuth 2.0</p>
                <p className="font-bold flex items-center gap-1 text-[#24574A] dark:text-[#589E89]">
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{isHi ? "सक्रिय (सीक्रेट्स सुरक्षित)" : "Active (Secrets Redacted)"}</span>
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#589E89]/20 dark:bg-[#191817]/70 space-y-2 text-xs">
              <p className="font-bold flex items-center gap-1.5">
                <Network className="w-4 h-4" />
                <span>{t.partners.deprecationTitle}</span>
              </p>
              <p>
                <BrandWordmark variant="vidyut" className="text-xs font-bold" />{" "}
                {isHi
                  ? `सक्रिय कॉन्ट्रैक्ट: /v1 (${selectedPartner.apiVersion})। किसी भी ब्रेकिंग बदलाव के लिए /v2 प्रमुख पथ और ${selectedPartner.releaseCadence} चक्र के साथ 12-माह की पूर्ण सूचना अनिवार्य है।`
                  : `Active contract: /v1 (${selectedPartner.apiVersion}). Breaking changes require a new /v2 path and full 12-month notice alongside ${selectedPartner.name}'s ${selectedPartner.releaseCadence} cadence.`}
              </p>
              <p className="flex items-center gap-1.5 font-semibold text-[#24574A] dark:text-[#589E89]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {isHi
                    ? `चालान जिम्मेदारी: ${selectedPartner.name} अपने चालक को बिल भेजता है।`
                    : `Invoicing Responsibility: ${selectedPartner.name} bills its own driver.`}
                </span>
              </p>
            </div>
          </div>
        )}
      </VidyutModal>
    </div>
  );
};
