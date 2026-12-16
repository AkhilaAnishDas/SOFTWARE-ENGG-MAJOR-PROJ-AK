import React, { useState } from "react";
import { FileWarning, Plus } from "lucide-react";
import { useApp } from "../context/AppContext.tsx";
import { formatStatusLabel, getCopy } from "../translations/i18n.ts";
import type { DisputeCase, DisputeStatus } from "../types/vidyut.ts";
import {
  PageSectionHeader,
  StateStatusLabel,
  VidyutButton,
  VidyutCard,
  VidyutModal,
} from "../components/ui/VidyutPrimitives.tsx";

export const DisputesPage: React.FC = () => {
  const { disputes, sessionRecords, language, openDisputeCase, addDisputeAction } = useApp();
  const t = getCopy(language);
  const isHi = language === "hi";

  const [selected, setSelected] = useState<DisputeCase | null>(null);
  const [newOpenModal, setNewOpenModal] = useState(false);
  const [newSessionId, setNewSessionId] = useState(sessionRecords[0]?.sessionId || "ses-4012");
  const [newReason, setNewReason] = useState("");
  const [newReportedKwh, setNewReportedKwh] = useState("2.52");

  const [noteText, setNoteText] = useState("");
  const [nextStatus, setNextStatus] = useState<DisputeStatus>("INVESTIGATING");
  const [outcome, setOutcome] = useState<"Upheld" | "Partly upheld" | "Rejected">("Upheld");

  const activeSelected = disputes.find((d) => d.disputeId === selected?.disputeId) || null;

  const handleOpenDispute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReason.trim()) return;
    openDisputeCase({
      sessionId: newSessionId,
      reason: newReason.trim(),
      reportedEnergyKWh: Number(newReportedKwh) || 0,
    });
    setNewReason("");
    setNewOpenModal(false);
  };

  const handleSaveAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSelected || !noteText.trim()) return;
    addDisputeAction(
      activeSelected.disputeId,
      nextStatus,
      noteText.trim(),
      nextStatus === "RESOLVED" || nextStatus === "REJECTED" ? outcome : undefined
    );
    setNoteText("");
  };

  return (
    <div className="space-y-6">
      <PageSectionHeader
        demoLabel={`${t.common.demoBadge} · ${t.disputes.workflowTitle}`}
        title={t.disputes.title}
        subtitle={t.disputes.subtitle}
        rightSlot={
          <VidyutButton size="sm" onClick={() => setNewOpenModal(true)}>
            <Plus className="w-4 h-4" />
            <span>{t.disputes.openNewTitle}</span>
          </VidyutButton>
        }
      />

      <VidyutCard tone="ivory" className="p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#26211D]/15 dark:border-[#3A3632] text-[#5C5248] dark:text-[#ADA496]">
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">{t.billing.sessionIdInput}</th>
                <th className="py-2 pr-3">{t.authorisations.partnerCol}</th>
                <th className="py-2 pr-3 text-right">{t.disputes.reportedEnergy}</th>
                <th className="py-2 pr-3 text-right">{t.disputes.verifiedKwh}</th>
                <th className="py-2 pr-3 text-right">{t.disputes.disputedKwh}</th>
                <th className="py-2 pr-3">{t.common.status}</th>
                <th className="py-2 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#26211D]/10 dark:divide-[#3A3632]/60">
              {disputes.map((d) => (
                <tr key={d.disputeId} className="hover:bg-[#E6DFD0]/40 dark:hover:bg-[#2F2C29]/60">
                  <td className="py-3 pr-3 font-mono font-bold">{d.disputeId}</td>
                  <td className="py-3 pr-3 font-mono">{d.sessionId}</td>
                  <td className="py-3 pr-3 truncate max-w-[140px]">{d.partnerName}</td>
                  <td className="py-3 pr-3 text-right tabular-nums">
                    {d.reportedEnergyKWh.toFixed(2)} kWh
                  </td>
                  <td className="py-3 pr-3 text-right tabular-nums">
                    {d.verifiedEnergyKWh.toFixed(2)} kWh
                  </td>
                  <td className="py-3 pr-3 text-right tabular-nums font-bold text-[#9E3E26] dark:text-[#C75D42]">
                    {d.disputedEnergyKWh.toFixed(2)} kWh
                  </td>
                  <td className="py-3 pr-3">
                    <StateStatusLabel status={d.status} />
                  </td>
                  <td className="py-3 text-right">
                    <VidyutButton size="sm" variant="secondary" onClick={() => setSelected(d)}>
                      {t.disputes.investigateBtn}
                    </VidyutButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </VidyutCard>

      {/* Investigation Modal */}
      <VidyutModal
        open={Boolean(activeSelected)}
        onClose={() => setSelected(null)}
        title={activeSelected ? `${activeSelected.disputeId} — ${t.disputes.evidenceLabel}` : ""}
      >
        {activeSelected && (
          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#C75D42]/20 border border-[#C75D42]/45 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <FileWarning className="w-4 h-4 text-[#9E3E26] dark:text-[#C75D42]" />
                <span>{activeSelected.reason}</span>
              </p>
              <p className="text-[#5C5248] dark:text-[#ADA496]">{activeSelected.evidenceSummary}</p>
            </div>

            <div className="space-y-2">
              <p className="font-bold">{t.simulator.auditTitle}</p>
              {activeSelected.notes.map((n) => (
                <div key={n.id} className="p-3 rounded-xl bg-[#E6DFD0]/60 dark:bg-[#2F2C29] space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-[#5C5248] dark:text-[#ADA496]">
                    <span className="font-bold">
                      {n.author} ({n.action})
                    </span>
                    <span className="font-mono">{n.timestamp}</span>
                  </div>
                  <p>{n.note}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSaveAction} className="space-y-3 pt-3 border-t border-[#26211D]/15 dark:border-[#3A3632]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">{t.common.status}</label>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value as DisputeStatus)}
                    className="w-full rounded-xl px-3 py-2 bg-[#EFEAE0] dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632]"
                  >
                    {["OPEN", "INVESTIGATING", "AWAITING_PARTNER", "RESOLVED", "REJECTED"].map((st) => (
                      <option key={st} value={st}>
                        {formatStatusLabel(st, language)}
                      </option>
                    ))}
                  </select>
                </div>
                {(nextStatus === "RESOLVED" || nextStatus === "REJECTED") && (
                  <div>
                    <label className="block font-bold mb-1">{t.common.actions}</label>
                    <select
                      value={outcome}
                      onChange={(e) =>
                        setOutcome(e.target.value as "Upheld" | "Partly upheld" | "Rejected")
                      }
                      className="w-full rounded-xl px-3 py-2 bg-[#EFEAE0] dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632]"
                    >
                      <option value="Upheld">{t.disputes.upholdBtn}</option>
                      <option value="Partly upheld">{t.disputes.partlyBtn}</option>
                      <option value="Rejected">{t.disputes.rejectBtn}</option>
                    </select>
                  </div>
                )}
              </div>
              <textarea
                rows={3}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder={
                  isHi
                    ? "जाँच नोट या मीटर मिलान साक्ष्य जोड़ें..."
                    : "Append investigation note or reconciliation evidence..."
                }
                className="w-full rounded-xl p-3 bg-[#EFEAE0] dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632]"
              />
              <VidyutButton type="submit" size="sm">
                {t.common.save}
              </VidyutButton>
            </form>
          </div>
        )}
      </VidyutModal>

      {/* Open New Dispute Modal */}
      <VidyutModal
        open={newOpenModal}
        onClose={() => setNewOpenModal(false)}
        title={t.disputes.openNewTitle}
      >
        <form onSubmit={handleOpenDispute} className="space-y-3 text-xs">
          <div>
            <label className="block font-bold mb-1">{t.disputes.selectSession}</label>
            <select
              value={newSessionId}
              onChange={(e) => setNewSessionId(e.target.value)}
              className="w-full rounded-xl px-3 py-2 bg-[#EFEAE0] dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632]"
            >
              {sessionRecords.map((r) => (
                <option key={r.sessionId} value={r.sessionId}>
                  {r.sessionId} ({r.partnerName})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-bold mb-1">{t.disputes.reportedEnergy}</label>
            <input
              type="number"
              step="0.01"
              value={newReportedKwh}
              onChange={(e) => setNewReportedKwh(e.target.value)}
              className="w-full rounded-xl px-3 py-2 bg-[#EFEAE0] dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632]"
            />
          </div>
          <div>
            <label className="block font-bold mb-1">{t.disputes.reasonInput}</label>
            <textarea
              rows={3}
              value={newReason}
              onChange={(e) => setNewReason(e.target.value)}
              placeholder={
                isHi
                  ? "बताएँ कि सेशन शुल्क पर विवाद या असत्यापित अंतर क्यों है..."
                  : "Describe why the session charge is challenged or unreconciled..."
              }
              className="w-full rounded-xl p-3 bg-[#EFEAE0] dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632]"
            />
          </div>
          <VidyutButton type="submit">{t.disputes.submitDispute}</VidyutButton>
        </form>
      </VidyutModal>
    </div>
  );
};
