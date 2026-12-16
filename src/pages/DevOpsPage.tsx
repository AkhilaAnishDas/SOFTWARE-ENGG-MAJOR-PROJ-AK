import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, GitBranch, Play, RotateCcw } from "lucide-react";
import { useApp } from "../context/AppContext.tsx";
import { getCopy } from "../translations/i18n.ts";
import {
  PageSectionHeader,
  StateStatusLabel,
  VidyutButton,
  VidyutCard,
} from "../components/ui/VidyutPrimitives.tsx";

export const DevOpsPage: React.FC = () => {
  const {
    pipelineStages,
    breakingFieldSimulated,
    language,
    runContractSuite,
    navigate,
  } = useApp();
  const t = getCopy(language);
  const isHi = language === "hi";

  const [buildNum, setBuildNum] = useState(142);
  const [releaseNote, setReleaseNote] = useState<string | null>(null);

  const isBlocked = pipelineStages.some((s) => s.status === "FAIL" || s.status === "BLOCKED");

  const triggerSimulatedBuild = (breaking: boolean) => {
    setBuildNum((n) => n + 1);
    runContractSuite("ALL", breaking);
    setReleaseNote(
      breaking
        ? isHi
          ? `बिल्ड #${buildNum + 1} संगतता गेट (G2/G6) पर अवरुद्ध हुआ। स्टेजिंग व प्रोडक्शन परिनियोजन रोका गया।`
          : `Build #${buildNum + 1} failed at Compatibility Gate (G2/G6). Staging and production deployment blocked.`
        : isHi
          ? `बिल्ड #${buildNum + 1} ने सभी 13 चरण (G1–G9) सफलतापूर्वक पार किए।`
          : `Build #${buildNum + 1} passed all 13 simulated stages (G1–G9 green). Ready for release approval.`
    );
  };

  return (
    <div className="space-y-6">
      <PageSectionHeader
        demoLabel="VP-PIPE-001 v1.0 · CI/CD"
        title={t.devops.title}
        subtitle={t.devops.subtitle}
        rightSlot={
          <>
            <VidyutButton size="sm" variant="teal" onClick={() => triggerSimulatedBuild(false)}>
              <Play className="w-3.5 h-3.5" />
              <span>{t.devops.triggerPassBtn}</span>
            </VidyutButton>
            <VidyutButton size="sm" variant="danger" onClick={() => triggerSimulatedBuild(true)}>
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{t.devops.triggerBreakBtn}</span>
            </VidyutButton>
          </>
        }
      />

      {/* Build Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <VidyutCard tone="cream" className="p-4">
          <p className="text-xs font-semibold text-[#5C5248] dark:text-[#ADA496]">Build</p>
          <p className="font-display text-2xl font-bold tabular-nums mt-1">#{buildNum}</p>
          <p className="text-[11px] font-mono text-[#5C5248] dark:text-[#ADA496]">commit 9a4e1c8</p>
        </VidyutCard>
        <VidyutCard tone="ivory" className="p-4">
          <p className="text-xs font-semibold text-[#5C5248] dark:text-[#ADA496]">Release</p>
          <p className="font-display text-2xl font-bold font-mono mt-1">v1.4.0</p>
          <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496]">SemVer</p>
        </VidyutCard>
        <VidyutCard tone={isBlocked ? "coral" : "sage"} className="p-4">
          <p className="text-xs font-semibold text-[#5C5248] dark:text-[#ADA496]">
            {t.devops.gatesTitle}
          </p>
          <div className="mt-2">
            <StateStatusLabel status={isBlocked ? "BLOCKED" : "PASS"} />
          </div>
          <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496] mt-1">
            {isBlocked
              ? isHi
                ? "पार्टनर कॉन्ट्रैक्ट विफल"
                : "Partner contract failed"
              : "G1–G9 PASS"}
          </p>
        </VidyutCard>
        <VidyutCard tone="beige" className="p-4">
          <p className="text-xs font-semibold text-[#5C5248] dark:text-[#ADA496]">Rollback</p>
          <p className="font-display text-lg font-bold mt-1 flex items-center gap-1.5">
            <RotateCcw className="w-4 h-4 text-[#2E6D5D] dark:text-[#589E89]" />
            <span>v1.3.9</span>
          </p>
          <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496]">Idempotent CDR safe</p>
        </VidyutCard>
      </div>

      {releaseNote && (
        <VidyutCard
          tone={breakingFieldSimulated ? "coral" : "sage"}
          className="p-4 text-xs font-semibold flex items-center justify-between gap-4"
        >
          <span>{releaseNote}</span>
          <button
            onClick={() => navigate("contract-testing")}
            className="underline font-bold cursor-pointer shrink-0"
          >
            {t.sidebar.contractTesting}
          </button>
        </VidyutCard>
      )}

      {/* 13 Pipeline Stages */}
      <VidyutCard tone="ivory" className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-[#2E6D5D] dark:text-[#589E89]" />
            <span>{t.devops.pipelineTitle}</span>
          </h2>
          <span className="text-xs text-[#5C5248] dark:text-[#ADA496]">{t.common.demoBadge}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {pipelineStages.map((st) => (
            <div
              key={st.order}
              className={`p-3.5 rounded-xl border space-y-1.5 ${
                st.status === "FAIL"
                  ? "bg-[#C75D42]/20 border-[#C75D42]"
                  : st.status === "BLOCKED"
                    ? "bg-[#E6DFD0]/40 dark:bg-[#191817]/70 border-[#26211D]/20 dark:border-[#3A3632] opacity-80"
                    : "bg-[#E6DFD0]/45 dark:bg-[#2F2C29] border-[#26211D]/15 dark:border-[#3A3632]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold tabular-nums">
                  {String(st.order).padStart(2, "0")}. {st.name}
                </span>
                <StateStatusLabel status={st.status} />
              </div>
              <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">{st.description}</p>
              <div className="flex items-center justify-between text-[11px] font-mono text-[#5C5248] dark:text-[#ADA496]">
                <span>{st.gateId}</span>
                <span>
                  {t.devops.durationLabel}: {st.durationSec}s
                </span>
              </div>
            </div>
          ))}
        </div>
      </VidyutCard>

      <VidyutCard tone="cream" className="p-5 space-y-2 text-xs">
        <h3 className="font-display text-base font-bold flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-[#2E6D5D] dark:text-[#589E89]" />
          <span>{t.devops.gatesTitle}</span>
        </h3>
        <p className="text-[#5C5248] dark:text-[#ADA496]">
          {isHi
            ? "1. G1–G9 में किसी भी विफलता पर स्टेजिंग और प्रोडक्शन स्वचालित रूप से रुक जाते हैं। 2. पिछले स्वीकृत बिल्ड पर रोलबैक करने से कभी भी डुप्लिकेट या छूटे हुए बिलिंग CDR नहीं बनते। 3. ब्रेकिंग API बदलाव के लिए नया /v2 पथ और 12 माह की स्वतंत्र पार्टनर सूचना आवश्यक है।"
            : "1. Any failure in gates G1–G9 blocks staging and production automatically. 2. Rollback to the previous approved build never duplicates or drops verified billing CDRs. 3. API breaking changes require a new /v2 path and independent 12-month partner notice."}
        </p>
      </VidyutCard>
    </div>
  );
};
