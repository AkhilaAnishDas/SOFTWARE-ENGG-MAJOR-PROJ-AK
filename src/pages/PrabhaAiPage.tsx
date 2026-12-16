import { apiUrl } from "../api";
import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  Eraser,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useApp } from "../context/AppContext.tsx";
import { formatStatusLabel, getCopy } from "../translations/i18n.ts";
import { BrandWordmark } from "../components/ui/BrandWordmark.tsx";
import {
  DataSourceBadge,
  PageSectionHeader,
  VidyutButton,
  VidyutCard,
} from "../components/ui/VidyutPrimitives.tsx";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  isFallback?: boolean;
  sourcePrompt?: string;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith("**") && tok.endsWith("**") && tok.length > 4) {
      return (
        <strong key={i} className="font-bold">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith("`") && tok.endsWith("`") && tok.length > 2) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded-md bg-[#26211D]/10 dark:bg-[#ECE6DA]/12 font-mono text-[12px]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

const FormattedChatText: React.FC<{ text: string }> = ({ text }) => {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((raw, idx) => {
        const trimmed = raw.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }
        if (trimmed.startsWith("### ") || trimmed.startsWith("## ")) {
          const clean = trimmed.replace(/^#{2,3}\s+/, "");
          return (
            <p key={idx} className="font-display font-bold text-sm pt-1">
              {renderInlineFormatting(clean)}
            </p>
          );
        }
        if (/^[-*•]\s+/.test(trimmed)) {
          const clean = trimmed.replace(/^[-*•]\s+/, "");
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-current opacity-65 shrink-0" />
              <span>{renderInlineFormatting(clean)}</span>
            </div>
          );
        }
        if (/^\d+\.\s+/.test(trimmed)) {
          const match = trimmed.match(/^(\d+\.)\s+(.*)$/);
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="font-mono font-bold text-xs mt-0.5 shrink-0">
                {match?.[1]}
              </span>
              <span>{renderInlineFormatting(match?.[2] ?? trimmed)}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInlineFormatting(raw)}</p>;
      })}
    </div>
  );
};

function generateCaseStudyFallback(prompt: string, lang: "en" | "hi"): string {
  const q = prompt.toLowerCase();
  if (lang === "hi") {
    if (q.includes("0.5") || q.includes("करंट") || q.includes("फ़ॉल्स") || q.includes("90")) {
      return [
        "### बिलिंग प्रारंभ व फ़ॉल्स-स्टार्ट सुरक्षा (BR-01 से BR-05)",
        "- **सख्त > 0.5 A नियम:** केवल कनेक्टर लॉक होने से बिलिंग शुरू नहीं होती। सेशन `WAITING_FOR_CURRENT` में रहता है जब तक `ConnectorLocked === true` और करंट सख्त रूप से `> 0.5 A` न हो (ठीक `0.5 A` पर बिलिंग शुरू नहीं होती)।",
        "- **90 सेकंड सुरक्षित रद्दीकरण:** यदि करंट लगातार 90 सेकंड तक `<= 0.5 A` रहता है, तो सेशन रद्द होकर अनलॉक हो जाता है और **0.00 INR** शुल्क दर्ज होता है।",
      ].join("\n");
    }
    if (q.includes("sla") || q.includes("1,100") || q.includes("1100") || q.includes("mttr") || q.includes("99.6")) {
      return [
        "### विश्वसनीयता व SLA विश्लेषण (VP-AVAIL-001)",
        "- **सूत्र:** `A = MTBF / (MTBF + MTTR) = 1,100 / (1,100 + 4) = 99.6377%`",
        "- **बनाम अनुबंधित SLA (99.6%):** अंतर केवल **+0.0377 प्रतिशत अंक** (~3.3 घंटे/वर्ष) है।",
        "- **ब्रेक-ईवन सीमा:** यदि MTTR **4.418 घंटे** से अधिक हो जाए तो SLA टूट जाएगा — इसलिए तेज़ मरम्मत और पूर्वानुमानित रखरखाव आवश्यक है।",
      ].join("\n");
    }
    if (q.includes("ses-4012") || q.includes("4012") || q.includes("cdr") || q.includes("बहीखाता")) {
      return [
        "### मानक CDR रिकॉर्ड: `ses-4012`",
        "- **प्रारंभ / अंतिम रीडिंग:** `12.10 kWh` से `14.62 kWh` = **2.52 kWh**",
        "- **राशि व मुद्रा:** `\"24.00\" INR` (`emsp-001`, गुणवत्ता `VALID`, स्थिति `COMPLETED`)",
        "- **ऑडिट संदर्भ:** `aud-77631` (BR-11 आइडेम्पोटेंसी व BR-16 दायित्व सीमा सहित)",
      ].join("\n");
    }
    if (q.includes("ses-4015") || q.includes("मीटर") || q.includes("आउटेज") || q.includes("disput") || q.includes("विवाद")) {
      return [
        "### मीटर आउटेज व विवाद प्रबंधन (BR-07 से BR-10)",
        "- **असंपर्कित मीटर:** अंतिम प्रमाणित स्थिति को होल्ड कर `METER_UNREACHABLE` अलार्म बजाया जाता है और असत्यापित बिलिंग रोक दी जाती है।",
        "- **कोई काल्पनिक रीडिंग नहीं:** ऊर्जा अनुमान से नहीं जोड़ी जाती; मिलान न होने पर सेशन `DISPUTED` चिह्नित होता है और विवादित ऊर्जा निपटान से बाहर रहती है।",
      ].join("\n");
    }
    if (q.includes("ci") || q.includes("cd") || q.includes("contract") || q.includes("पार्टनर") || q.includes("api") || q.includes("cfg")) {
      return [
        "### पार्टनर कॉन्ट्रैक्ट, डेप्रिकेशन व व्हाइट-बॉक्स परीक्षण",
        "- **3 पार्टनर चक्र:** द्वि-साप्ताहिक (`emsp-001`), मासिक (`emsp-002`) और त्रैमासिक (`emsp-003`)।",
        "- **फेल-फ़ास्ट गेट G2:** बिना `/v2` बदलाव के फ़ील्ड का नाम बदलना (जैसे `authorizationId -> authId`) CI/CD में बिल्ड को तुरंत रोक देता है; **12-माह** की ठोस डेप्रिकेशन नीति लागू है।",
        "- **व्हाइट-बॉक्स CFG:** 12 नोड्स, 15 एजेज, `V(G) = 5`, 5 आधार पथ, 14 यूनिट टेस्ट (100% स्टेटमेंट व ब्रांच कवरेज)।",
      ].join("\n");
    }
    return "प्रभा ऑफ़लाइन केस स्टडी 17 संदर्भ मोड में उत्तर दे रही है: विद्युत के **2,300 नेटवर्क पॉइंट्स**, **3 पार्टनर eMSPs**, सख्त **> 0.5 A** बिलिंग गेट, **90 सेकंड** फ़ॉल्स-स्टार्ट सुरक्षा, **99.6377% SLA** और **12-माह** API डेप्रिकेशन नीति सभी प्रमाणित नियम BR-01 से BR-16 द्वारा सुरक्षित हैं।";
  }

  if (q.includes("0.5") || q.includes("false") || q.includes("90")) {
    return [
      "### Current-Verified Initiation & False-Start Protection (BR-01 to BR-05)",
      "- **Strict > 0.5 A Gate:** Connector lock alone NEVER starts billing. Controller holds in `WAITING_FOR_CURRENT` until `ConnectorLocked === true` AND current `> 0.5 A` strictly (exactly `0.5 A` does not bill).",
      "- **90 s Recovery Path:** If current remains `<= 0.5 A` continuously for 90 s, the attempt aborts cleanly, unlocks the connector, and records **0.00 INR**.",
    ].join("\n");
  }
  if (q.includes("sla") || q.includes("1,100") || q.includes("1100") || q.includes("mttr") || q.includes("99.6")) {
    return [
      "### Availability & SLA Analysis (VP-AVAIL-001)",
      "- **Formula:** `A = 1,100 / (1,100 + 4) = 99.6377%`",
      "- **Contracted SLA (99.6%):** Positive headroom is only **+0.0377 percentage points** (~3.3 hours/year per point).",
      "- **Break-Even Threshold:** If MTTR exceeds **4.418 hours**, SLA fails — preventive telemetry alerts and regional spare staging are essential.",
    ].join("\n");
  }
  if (q.includes("ses-4012") || q.includes("4012") || q.includes("cdr")) {
    return [
      "### Benchmark Verified CDR: `ses-4012`",
      "- **Meter Interval:** `12.10 kWh` to `14.62 kWh` = **2.52 kWh** verified energy",
      "- **Settlement:** `\"24.00\" INR` billed to `emsp-001` (`VALID` meter quality, `COMPLETED`)",
      "- **Audit Reference:** `aud-77631` (Idempotent under BR-11; VoltPoint sends CDR and home eMSP invoices the driver under BR-16)",
    ].join("\n");
  }
  if (q.includes("ses-4015") || q.includes("meter") || q.includes("outage") || q.includes("disput")) {
    return [
      "### Meter Outage & Disputed Settlement (BR-07 to BR-10)",
      "- **Hold & Alarm:** When `ses-4015` lost meter communication, vidyut held the last confirmed state, raised `METER_UNREACHABLE`, and suspended unverified energy billing.",
      "- **Never Extrapolate:** Estimated readings are prohibited. Unreconciled intervals mark the session `DISPUTED` and withhold disputed kWh until 7-step investigation resolves it.",
    ].join("\n");
  }
  if (q.includes("ci") || q.includes("cd") || q.includes("contract") || q.includes("partner") || q.includes("cfg") || q.includes("api")) {
    return [
      "### Partner Contracts, Deprecation & White-Box Testing",
      "- **3 eMSP Cadences:** Network A (bi-weekly), Network B (monthly), Network C (quarterly).",
      "- **Fail-Fast Gate G2:** Breaking field renames (`authorizationId -> authId`) without a `/v2` major prefix fail the CI/CD build immediately; **12-month** concrete deprecation notice is enforced.",
      "- **White-Box CFG:** 12 nodes, 15 edges, `V(G) = 5`, 5 independent basis paths, and 14/14 unit tests (100% statement & branch coverage).",
    ].join("\n");
  }
  return "prabha offline Case Study 17 analyst: Across **2,300 scope points** and **3 partner eMSPs** (bi-weekly, monthly, quarterly), vidyut enforces strict **> 0.5 A** billing, **90 s** false-start abort, idempotent CDRs (`ses-4012`), **99.6377%** SLA tracking, and a **12-month** API deprecation window.";
}

export const PrabhaAiPage: React.FC = () => {
  const {
    language,
    simSnapshot,
    partners,
    contractTests,
    disputes,
    sessionRecords,
    geminiConfigured,
  } = useApp();
  const t = getCopy(language);
  const isHi = language === "hi";
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      id: "welcome-1",
      role: "assistant",
      text: t.prabhaPage.welcomeMsg,
      timestamp: isHi ? "तैयार" : "Ready",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const extraPrompts = isHi
    ? [
        ...t.prabhaPage.prompts,
        "बेंचमार्क रिकॉर्ड ses-4012 और दायित्व सीमा समझाइए।",
      ]
    : [
        ...t.prabhaPage.prompts,
        "Walk through benchmark record ses-4012 and the CPO/eMSP boundary.",
      ];

  const buildContextSnapshot = () => ({
    simulator: {
      sessionId: simSnapshot.sessionId,
      state: simSnapshot.state,
      billingActive: simSnapshot.billingActive,
      billingStatus: simSnapshot.billingStatus,
      connectorLocked: simSnapshot.connectorLocked,
      currentA: simSnapshot.currentA,
      lowElapsedS: simSnapshot.lowElapsedS,
      meterUnavailable: simSnapshot.meterUnavailable,
      verifiedEnergyKWh: simSnapshot.verifiedEnergyKWh,
    },
    partners: partners.map((p) => ({
      id: p.id,
      name: p.name,
      contractStatus: p.contractStatus,
      apiVersion: p.apiVersion,
    })),
    failingContractTests: contractTests.filter((c) => c.status === "FAIL").map((c) => c.id),
    openDisputes: disputes.filter((d) => d.status !== "RESOLVED").map((d) => d.disputeId),
    recentCdrs: sessionRecords.slice(0, 3).map((r) => ({
      sessionId: r.sessionId,
      energyKWh: r.verifiedEnergyKWh,
      amount: r.amount,
      status: r.settlementStatus,
    })),
  });

  const handleCopyTurn = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      // Ignore clipboard failure silently
    }
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatTurn = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: new Date().toLocaleTimeString(),
    };
    const streamReplyId = `a-${Date.now() + 1}`;
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    let receivedAnyChunk = false;

    try {
      const res = await fetch(apiUrl("/api/prabha/chat"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          language,
          stream: true,
          history: messages
            .filter((m) => !m.isFallback)
            .slice(-4)
            .map((m) => ({ role: m.role, text: m.text })),
          contextSnapshot: buildContextSnapshot(),
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("text/event-stream") && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine.startsWith("data:")) continue;
            const payloadRaw = trimmedLine.slice(5).trim();
            if (!payloadRaw) continue;
            try {
              const evt = JSON.parse(payloadRaw) as {
                type: string;
                text?: string;
                error?: string;
              };
              if (evt.type === "delta" && evt.text) {
                accumulated += evt.text;
                if (!receivedAnyChunk) {
                  receivedAnyChunk = true;
                  setLoading(false);
                  setMessages((prev) => [
                    ...prev,
                    {
                      id: streamReplyId,
                      role: "assistant",
                      text: accumulated,
                      timestamp: new Date().toLocaleTimeString(),
                      sourcePrompt: trimmed,
                    },
                  ]);
                } else {
                  setMessages((prev) =>
                    prev.map((m) => (m.id === streamReplyId ? { ...m, text: accumulated } : m))
                  );
                }
              } else if (evt.type === "error") {
                throw new Error(evt.error || "Stream error");
              }
            } catch (parseErr) {
              if (parseErr instanceof Error && parseErr.message !== "Unexpected end of JSON input") {
                throw parseErr;
              }
            }
          }
        }

        if (!receivedAnyChunk || !accumulated.trim()) {
          throw new Error("Empty SSE stream");
        }
      } else {
        const data = (await res.json()) as { reply?: string };
        if (!data.reply) {
          throw new Error("Empty JSON reply");
        }
        setMessages((prev) => [
          ...prev,
          {
            id: streamReplyId,
            role: "assistant",
            text: data.reply!,
            timestamp: new Date().toLocaleTimeString(),
            sourcePrompt: trimmed,
          },
        ]);
      }
    } catch {
      if (!receivedAnyChunk) {
        setMessages((prev) => [
          ...prev,
          {
            id: `fb-${Date.now()}`,
            role: "assistant",
            text: `${t.prabhaPage.unavailableMsg}\n\n${generateCaseStudyFallback(trimmed, language)}`,
            timestamp: t.prabhaPage.demoContextMode,
            isFallback: true,
            sourcePrompt: trimmed,
          },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  const failingContracts = contractTests.filter((c) => c.status === "FAIL").length;
  const openDisputesCount = disputes.filter((d) => d.status !== "RESOLVED").length;

  return (
    <div className="space-y-6">
      <PageSectionHeader
        demoLabel={geminiConfigured ? t.prabhaPage.liveMode : t.prabhaPage.demoContextMode}
        title={t.prabhaPage.title}
        subtitle={t.prabhaPage.subtitle}
        rightSlot={
          <VidyutButton
            size="sm"
            variant="secondary"
            onClick={() =>
              setMessages([
                {
                  id: `welcome-${Date.now()}`,
                  role: "assistant",
                  text: t.prabhaPage.welcomeMsg,
                  timestamp: isHi ? "तैयार" : "Ready",
                },
              ])
            }
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>{t.prabhaPage.clearBtn}</span>
          </VidyutButton>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <VidyutCard tone="cream" className="lg:col-span-4 p-5 space-y-5">
          <div className="flex items-center gap-4">
            <img
              src="/src/assets/images/prabha_ai_orb_1797359174004.jpg"
              alt="prabha AI energy orb"
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full object-cover border-2 border-[#D49B2A]/60 shadow-sm animate-orb-glow"
            />
            <div>
              <BrandWordmark variant="prabha" withAi className="text-xl" />
              <p className="text-xs font-semibold text-[#5C5248] dark:text-[#D9A438]">
                {t.prabhaSubtitle}
              </p>
              <div className="mt-1">
                <DataSourceBadge
                  kind={geminiConfigured ? "LIVE" : "DEMO"}
                  label={geminiConfigured ? t.prabhaPage.liveMode : t.prabhaPage.demoContextMode}
                />
              </div>
            </div>
          </div>

          {/* Grounded Telemetry Snapshot */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/10 dark:border-[#3A3632]">
              <p className="text-[10px] text-[#5C5248] dark:text-[#ADA496]">
                {t.common.simStateLabel}
              </p>
              <p className="font-bold truncate">
                {formatStatusLabel(simSnapshot.state, language)}
              </p>
              <p className="font-mono text-[11px] text-[#2E6D5D] dark:text-[#589E89] tabular-nums">
                {simSnapshot.currentA.toFixed(2)} A
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/10 dark:border-[#3A3632]">
              <p className="text-[10px] text-[#5C5248] dark:text-[#ADA496]">
                {isHi ? "लाइव संदर्भ" : "Live Context"}
              </p>
              <p className="font-bold tabular-nums">99.6377% SLA</p>
              <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496] tabular-nums">
                {isHi
                  ? `${openDisputesCount} विवाद · ${failingContracts} गेट अलर्ट`
                  : `${openDisputesCount} disputes · ${failingContracts} gate alerts`}
              </p>
            </div>
          </div>

          <div className="text-[11px] text-[#5C5248] dark:text-[#ADA496] p-3 rounded-xl bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/10 dark:border-[#3A3632] flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2E6D5D] dark:text-[#589E89] shrink-0 mt-0.5" />
            <span>{t.prabhaPage.authorityNote}</span>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#B9831D] dark:text-[#D9A438]" />
              <span>{t.prabhaPage.suggestedTitle}</span>
            </p>
            <div className="space-y-2">
              {extraPrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="w-full text-left p-2.5 rounded-xl text-xs font-semibold bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/12 dark:border-[#3A3632] hover:bg-[#D49B2A]/20 dark:hover:bg-[#2F2C29] transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </VidyutCard>

        <VidyutCard tone="ivory" className="lg:col-span-8 p-5 flex flex-col min-h-[540px] max-h-[700px]">
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm space-y-2 ${
                    m.role === "user"
                      ? "bg-[#2B4C43] text-[#F7F4EC]"
                      : m.isFallback
                        ? "bg-[#F6E6E0] dark:bg-[#312320] border border-[#C75D42]/40 text-[#26211D] dark:text-[#ECE6DA]"
                        : "bg-[#EFE9DC] dark:bg-[#2B2825] text-[#26211D] dark:text-[#ECE6DA] border border-[#26211D]/10 dark:border-[#3A3632]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 text-[10px] opacity-80 font-semibold">
                    <span className="flex items-center gap-1.5">
                      {m.role === "assistant" && (
                        <img
                          src="/src/assets/images/prabha_ai_orb_1797359174004.jpg"
                          alt=""
                          className="w-4 h-4 rounded-full object-cover"
                        />
                      )}
                      {m.isFallback && <AlertCircle className="w-3 h-3" />}
                      {m.role === "user" ? (isHi ? "ऑपरेटर" : "Operator") : t.prabhaTitle}
                    </span>
                    <div className="flex items-center gap-2">
                      <span>{m.timestamp}</span>
                      {m.role === "assistant" && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleCopyTurn(m.id, m.text)}
                            title={t.common.copyToClipboard}
                            className="p-1 rounded hover:bg-[#26211D]/10 dark:hover:bg-[#ECE6DA]/10 cursor-pointer"
                          >
                            {copiedId === m.id ? (
                              <Check className="w-3 h-3 text-[#2E6D5D] dark:text-[#589E89]" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                          {m.sourcePrompt && (
                            <button
                              type="button"
                              onClick={() => sendMessage(m.sourcePrompt!)}
                              title={isHi ? "पुनः पूछें" : "Regenerate"}
                              className="p-1 rounded hover:bg-[#26211D]/10 dark:hover:bg-[#ECE6DA]/10 cursor-pointer"
                            >
                              <RefreshCw className="w-3 h-3" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  <FormattedChatText text={m.text} />
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs font-semibold text-[#5C5248] dark:text-[#D9A438] px-2">
                <img
                  src="/src/assets/images/prabha_ai_orb_1797359174004.jpg"
                  alt=""
                  className="w-5 h-5 rounded-full object-cover animate-pulse"
                />
                <span>{t.common.loading}</span>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="pt-4 mt-4 border-t border-[#26211D]/12 dark:border-[#3A3632] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.prabhaPage.inputPlaceholder}
              className="flex-1 rounded-xl px-4 py-2.5 text-sm bg-[#E6DFD0]/70 dark:bg-[#191817] border border-[#26211D]/18 dark:border-[#3A3632] focus:outline-2 focus:outline-[#D49B2A]"
            />
            <VidyutButton type="submit" disabled={loading || !input.trim()}>
              <Send className="w-4 h-4" />
              <span>{t.prabhaPage.sendBtn}</span>
            </VidyutButton>
          </form>
        </VidyutCard>
      </div>
    </div>
  );
};
