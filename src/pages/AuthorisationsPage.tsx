import React, { useState } from "react";
import { KeyRound, ShieldCheck, XCircle } from "lucide-react";
import { useApp } from "../context/AppContext.tsx";
import { formatStatusLabel, getCopy } from "../translations/i18n.ts";
import {
  PageSectionHeader,
  StateStatusLabel,
  VidyutButton,
  VidyutCard,
} from "../components/ui/VidyutPrimitives.tsx";

export const AuthorisationsPage: React.FC = () => {
  const {
    authorisations,
    partners,
    chargePoints,
    language,
    createSimulatedAuthorisation,
    navigate,
  } = useApp();
  const t = getCopy(language);
  const isHi = language === "hi";

  const [partnerId, setPartnerId] = useState(partners[0]?.id || "emsp-001");
  const [stationId, setStationId] = useState(chargePoints[1]?.id || "VP-MUM-0102");
  const [decision, setDecision] = useState<"ALLOWED" | "DENIED">("ALLOWED");
  const [filter, setFilter] = useState<string>("ALL");
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSimulate = (e: React.FormEvent) => {
    e.preventDefault();
    const rec = createSimulatedAuthorisation({
      partnerId,
      chargePointId: stationId,
      decision,
    });
    setFeedback(
      rec.decision === "ALLOWED"
        ? isHi
          ? `प्राधिकरण ${rec.authorizationId} स्वीकृत (ALLOWED)। चालक सेशन शुरू कर सकता है, लेकिन बिलिंग अभी भी कनेक्टर लॉक + करंट > 0.5 A की प्रतीक्षा करेगी।`
          : `Authorisation ${rec.authorizationId} ALLOWED. Driver may initiate session, but billing still waits for locked connector + current > 0.5 A.`
        : isHi
          ? `प्राधिकरण ${rec.authorizationId} अस्वीकृत (DENIED: ${rec.reason})। HTTP 200 प्रोसेस हुआ; कोई बिल योग्य सेशन नहीं बन सकता।`
          : `Authorisation ${rec.authorizationId} DENIED (${rec.reason}). HTTP 200 processed; zero billable session can be created.`
    );
  };

  const visible = authorisations.filter((a) => filter === "ALL" || a.decision === filter);

  return (
    <div className="space-y-6">
      <PageSectionHeader
        demoLabel={`${t.common.demoBadge} · POST /v1/roaming/authorisations`}
        title={t.authorisations.title}
        subtitle={t.authorisations.subtitle}
        rightSlot={
          <VidyutButton size="sm" variant="secondary" onClick={() => navigate("live-sessions")}>
            {t.overview.openSimBtn}
          </VidyutButton>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <VidyutCard tone="cream" className="lg:col-span-4 p-5 space-y-4">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#B9831D] dark:text-[#D49B2A]" />
            <span>{t.authorisations.sequenceTitle}</span>
          </h2>
          <form onSubmit={handleSimulate} className="space-y-3 text-xs">
            <div>
              <label className="block font-bold mb-1">{t.authorisations.selectPartner}</label>
              <select
                value={partnerId}
                onChange={(e) => setPartnerId(e.target.value)}
                className="w-full rounded-xl px-3 py-2 bg-[#EFEAE0] dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632]"
              >
                {partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">{t.authorisations.selectStation}</label>
              <select
                value={stationId}
                onChange={(e) => setStationId(e.target.value)}
                className="w-full rounded-xl px-3 py-2 bg-[#EFEAE0] dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632]"
              >
                {chargePoints.map((cp) => (
                  <option key={cp.id} value={cp.id}>
                    {cp.id} ({cp.city})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">{t.authorisations.decisionCol}</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDecision("ALLOWED")}
                  className={`py-2 rounded-xl font-bold border cursor-pointer flex items-center justify-center gap-1 ${
                    decision === "ALLOWED"
                      ? "bg-[#2E6D5D] text-[#F7F4EC] border-[#191817]"
                      : "bg-[#EFEAE0] dark:bg-[#242220] border-[#26211D]/25 dark:border-[#3A3632]"
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{formatStatusLabel("ALLOWED", language)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDecision("DENIED")}
                  className={`py-2 rounded-xl font-bold border cursor-pointer flex items-center justify-center gap-1 ${
                    decision === "DENIED"
                      ? "bg-[#C75D42] text-[#191817] border-[#191817]"
                      : "bg-[#EFEAE0] dark:bg-[#242220] border-[#26211D]/25 dark:border-[#3A3632]"
                  }`}
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>{formatStatusLabel("DENIED", language)}</span>
                </button>
              </div>
            </div>
            <VidyutButton type="submit" className="w-full">
              {decision === "ALLOWED" ? t.authorisations.simulateAllowed : t.authorisations.simulateDenied}
            </VidyutButton>
          </form>

          {feedback && (
            <div className="p-3 rounded-xl bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/20 dark:border-[#3A3632] text-xs">
              {feedback}
            </div>
          )}
        </VidyutCard>

        <VidyutCard tone="ivory" className="lg:col-span-8 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold">{t.sidebar.authorisations}</h2>
            <div className="flex flex-wrap gap-1.5">
              {["ALL", "ALLOWED", "DENIED", "EXPIRED", "PENDING"].map((st) => (
                <button
                  key={st}
                  onClick={() => setFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    filter === st
                      ? "bg-[#D49B2A] text-[#191817]"
                      : "bg-[#E6DFD0]/60 dark:bg-[#2F2C29] text-[#26211D] dark:text-[#ADA496]"
                  }`}
                >
                  {st === "ALL" ? t.common.all : formatStatusLabel(st, language)}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#26211D]/15 dark:border-[#3A3632] text-[#5C5248] dark:text-[#ADA496]">
                  <th className="py-2 pr-3">{t.authorisations.authIdCol}</th>
                  <th className="py-2 pr-3">{t.authorisations.partnerCol}</th>
                  <th className="py-2 pr-3">{t.authorisations.stationCol}</th>
                  <th className="py-2 pr-3">Token</th>
                  <th className="py-2 pr-3">{t.authorisations.decisionCol}</th>
                  <th className="py-2 pr-3">{t.authorisations.reasonCol}</th>
                  <th className="py-2">{t.billing.sessionIdInput}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#26211D]/10 dark:divide-[#3A3632]/60">
                {visible.map((a) => (
                  <tr key={a.authorizationId} className="hover:bg-[#E6DFD0]/40 dark:hover:bg-[#2F2C29]/60">
                    <td className="py-2.5 pr-3 font-mono font-bold">{a.authorizationId}</td>
                    <td className="py-2.5 pr-3 truncate max-w-[140px]">{a.partnerName}</td>
                    <td className="py-2.5 pr-3 font-mono">{a.chargePointId}</td>
                    <td className="py-2.5 pr-3 font-mono text-[11px]">{a.driverTokenMasked}</td>
                    <td className="py-2.5 pr-3">
                      <StateStatusLabel status={a.decision} />
                    </td>
                    <td className="py-2.5 pr-3 text-[11px]">{a.reason}</td>
                    <td className="py-2.5 font-mono">{a.sessionId || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </VidyutCard>
      </div>
    </div>
  );
};
