import React, { useState } from "react";
import { BookOpen, CheckCircle2, FileText, GitCommit, Layers } from "lucide-react";
import { useApp } from "../context/AppContext.tsx";
import { getCopy } from "../translations/i18n.ts";
import { BrandWordmark } from "../components/ui/BrandWordmark.tsx";
import {
  PageSectionHeader,
  VidyutCard,
} from "../components/ui/VidyutPrimitives.tsx";

type HelpTab = "architecture" | "rules" | "testing" | "sla" | "caseStudy";

export const HelpDocsPage: React.FC = () => {
  const { language } = useApp();
  const t = getCopy(language);
  const isHi = language === "hi";
  const [tab, setTab] = useState<HelpTab>("architecture");

  const deliverables = isHi
    ? [
        {
          id: "01",
          title: "पार्टनर API विनिर्देश (VP-API-SPEC-001 v1.0)",
          summary: "OAuth 2.0, 9 एंडपॉइंट, RFC 3339 UTC, Idempotency-Key और 12-माह डेप्रिकेशन नीति।",
        },
        {
          id: "02",
          title: "UML डिज़ाइन पैक (VP-DES-001 v1.0)",
          summary: "चार्जिंग सेशन स्टेट आरेख (पुनर्प्राप्ति योग्य फ़ॉल्स-स्टार्ट पथ), रोमिंग अनुक्रम आरेख व घटक वास्तुकला।",
        },
        {
          id: "03",
          title: "व्हाइट-बॉक्स टेस्ट रिपोर्ट (VP-WBT-001 v1.0)",
          summary: "12 नोड्स, 15 एजेज, V(G) = 5, 5 आधार पथ, 14/14 पासिंग टेस्ट और 100% ब्रांच कवरेज।",
        },
        {
          id: "04",
          title: "बिलिंग नियम दस्तावेज़ (VP-BILL-001 v1.0)",
          summary: "नियम BR-01 से BR-16: लॉक-मात्र बिलिंग रोक, मीटर आउटेज सुरक्षा और विवाद प्रबंधन।",
        },
        {
          id: "05",
          title: "उपलब्धता रिपोर्ट (VP-AVAIL-001 v1.0)",
          summary: "MTBF 1,100 घंटे, MTTR 4 घंटे -> 99.6377% बनाम 99.6% SLA और रोकथाम सुधार योजना।",
        },
        {
          id: "06",
          title: "DevOps पाइपलाइन डिज़ाइन (VP-PIPE-001 v1.0)",
          summary: "गेट G1–G9 और पार्टनर 1, 2, 3 कॉन्ट्रैक्ट सूट वाली 13-चरणीय CI/CD पाइपलाइन।",
        },
      ]
    : [
        {
          id: "01",
          title: "Partner API Specification (VP-API-SPEC-001 v1.0)",
          summary: "OAuth 2.0 Client Credentials, 9 endpoints, UTC RFC3339, Idempotency-Key, and 12-month deprecation policy.",
        },
        {
          id: "02",
          title: "UML Design Pack (VP-DES-001 v1.0)",
          summary: "Charging session state diagram (recoverable false-start path), roaming sequence diagram, and component architecture.",
        },
        {
          id: "03",
          title: "White-Box Test Report (VP-WBT-001 v1.0)",
          summary: "CFG with 12 nodes, 15 edges, V(G) = 5, 5 basis paths, 14/14 passing tests, 100% statement & branch coverage.",
        },
        {
          id: "04",
          title: "Billing Rules Document (VP-BILL-001 v1.0)",
          summary: "Rules BR-01 to BR-16 preventing lock-only billing, handling meter outages, and resolving disputes.",
        },
        {
          id: "05",
          title: "Availability Report (VP-AVAIL-001 v1.0)",
          summary: "MTBF 1,100 h, MTTR 4 h -> 99.6377% vs 99.6% SLA (+0.0377 pp margin) and preventive remediation proposals.",
        },
        {
          id: "06",
          title: "DevOps Pipeline Design (VP-PIPE-001 v1.0)",
          summary: "13-stage CI/CD pipeline with gates G1–G9 and independent Partner 1, 2, and 3 contract suites.",
        },
      ];

  const basisPaths = isHi
    ? [
        { id: "P1", route: "N1-N2-N3-N5-N7-N8-N12", purpose: "आधारभूत: लॉक + करंट > 0.5 A -> बिलिंग शुरू" },
        { id: "P2", route: "N1-N2-N3-N4-N2-N3-N5-N7-N8-N12", purpose: "मीटर संपर्क टूटना -> अंतिम स्थिति होल्ड व अलार्म, फिर रिकवरी" },
        { id: "P3", route: "N1-N2-N3-N5-N6-N12", purpose: "अनलॉक -> सक्रिय होने पर बिलिंग रोकें व FAULT फ्लैग करें" },
        { id: "P4", route: "N1-N2-N3-N5-N7-N9-N10-N12", purpose: "लगातार 90s <= 0.5 A -> रद्द करें व अनलॉक करें" },
        { id: "P5", route: "N1-N2-N3-N5-N7-N9-N11-N2-N3-N5-N7-N8-N12", purpose: "< 90s प्रतीक्षा के बाद करंट > 0.5 A -> बिलिंग शुरू" },
      ]
    : [
        { id: "P1", route: "N1-N2-N3-N5-N7-N8-N12", purpose: "Baseline: locked + current > 0.5 A -> start billing" },
        { id: "P2", route: "N1-N2-N3-N4-N2-N3-N5-N7-N8-N12", purpose: "Meter unreachable -> hold last state + alarm, then recover" },
        { id: "P3", route: "N1-N2-N3-N5-N6-N12", purpose: "Unlocked -> stop billing and flag if active" },
        { id: "P4", route: "N1-N2-N3-N5-N7-N9-N10-N12", purpose: "90 s continuous <= 0.5 A -> abort and unlock" },
        { id: "P5", route: "N1-N2-N3-N5-N7-N9-N11-N2-N3-N5-N7-N8-N12", purpose: "Wait < 90 s, then current rises > 0.5 A -> start billing" },
      ];

  const rulesSummary = isHi
    ? [
        "BR-01 से BR-03: बिलिंग केवल ConnectorLocked = TRUE और Current > 0.5 A पर शुरू होती है (ठीक 0.5 A पर नहीं)।",
        "BR-04 व BR-05: लगातार 90s <= 0.5 A रहने पर रद्द व अनलॉक (0.00 INR); समय सीमा से पहले करंट बढ़ने पर टाइमर रीसेट।",
        "BR-06: चार्जिंग के दौरान अचानक अनलॉक होने पर तुरंत बिलिंग रोकें व FAULT दर्ज करें।",
        "BR-07 से BR-10: मीटर संपर्क टूटने पर अंतिम स्थिति होल्ड व अलार्म; बिना मिलान के कोई ऊर्जा बिल नहीं।",
        "BR-11 से BR-16: Idempotency-Key से डुप्लिकेट सुरक्षा; VoltPoint CDR भेजता है और होम eMSP चालक को बिल करता है।",
      ]
    : [
        "BR-01 to BR-03: Billing starts only if ConnectorLocked = TRUE and Current > 0.5 A strictly (0.5 A does not bill).",
        "BR-04 & BR-05: 90 s continuous <= 0.5 A aborts and unlocks (0.00 INR); current > 0.5 A before timeout resets timer.",
        "BR-06: Unexpected unlock during charging halts billing immediately and marks FAULT.",
        "BR-07 to BR-10: Meter unreachable holds last state and alarms; unverified energy is never invented or billed.",
        "BR-11 to BR-16: Idempotency-Key prevents duplicates; VoltPoint sends CDR and home eMSP invoices the driver.",
      ];

  return (
    <div className="space-y-6">
      <PageSectionHeader
        demoLabel={t.footer.academic}
        title={t.help.title}
        subtitle={t.help.subtitle}
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(t.help.tabs) as HelpTab[]).map((key) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
              tab === key
                ? "bg-[#D49B2A] text-[#1E1A16] border-[#26211D]/25"
                : "bg-[#F7F4EC] dark:bg-[#242220] text-[#26211D] dark:text-[#ADA496] border-[#26211D]/12 dark:border-[#3A3632]"
            }`}
          >
            {t.help.tabs[key]}
          </button>
        ))}
      </div>

      {(tab === "architecture" || tab === "caseStudy") && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {deliverables.map((d) => (
            <VidyutCard key={d.id} tone="ivory" className="p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#24574A] dark:text-[#589E89]">
                <FileText className="w-4 h-4" />
                <span>{d.id}</span>
              </div>
              <h3 className="font-display font-bold text-base">{d.title}</h3>
              <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">{d.summary}</p>
            </VidyutCard>
          ))}
        </div>
      )}

      {tab === "architecture" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Interactive UML Session State Diagram SVG */}
          <VidyutCard tone="ivory" className="p-5 space-y-3">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#2E6D5D] dark:text-[#589E89]" />
              <span>
                {isHi ? "UML सेशन स्टेट आरेख (VP-DES-001)" : "UML Charging Session State Diagram (VP-DES-001)"}
              </span>
            </h2>
            <svg viewBox="0 0 540 245" className="w-full h-auto rounded-xl bg-[#EFEAE0] dark:bg-[#191817] p-2 border border-[#26211D]/10 dark:border-[#3A3632]">
              <defs>
                <marker id="umlArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#2E6D5D" />
                </marker>
              </defs>
              {/* Idle */}
              <rect x="16" y="24" width="84" height="38" rx="10" fill="#E6DFD0" stroke="#2E6D5D" strokeWidth="1.6" />
              <text x="58" y="47" textAnchor="middle" className="fill-[#26211D] text-[11px] font-bold">IDLE</text>

              {/* Waiting */}
              <rect x="148" y="24" width="128" height="38" rx="10" fill="#EFE9DC" stroke="#D49B2A" strokeWidth="1.8" />
              <text x="212" y="47" textAnchor="middle" className="fill-[#26211D] text-[10px] font-bold">WAITING_FOR_CURRENT</text>

              {/* Charging */}
              <rect x="330" y="24" width="110" height="38" rx="10" fill="#2E6D5D" />
              <text x="385" y="47" textAnchor="middle" className="fill-[#F7F4EC] text-[11px] font-bold">CHARGING</text>

              {/* Aborted */}
              <rect x="148" y="114" width="128" height="38" rx="10" fill="#F6E6E0" stroke="#C75D42" strokeWidth="1.6" />
              <text x="212" y="137" textAnchor="middle" className="fill-[#9E3E26] text-[10px] font-bold">ABORTED (0.00 INR)</text>

              {/* Fault */}
              <rect x="330" y="114" width="110" height="38" rx="10" fill="#C75D42" />
              <text x="385" y="137" textAnchor="middle" className="fill-[#F7F4EC] text-[11px] font-bold">FAULT</text>

              {/* Meter Hold & Disputed */}
              <rect x="330" y="190" width="186" height="38" rx="10" fill="#2F2C29" stroke="#D49B2A" strokeWidth="1.5" />
              <text x="423" y="213" textAnchor="middle" className="fill-[#ECE6DA] text-[10px] font-bold">HOLD_STATE -&gt; DISPUTED</text>

              {/* Transitions */}
              <line x1="100" y1="43" x2="146" y2="43" stroke="#2E6D5D" strokeWidth="1.5" markerEnd="url(#umlArrow)" />
              <text x="123" y="36" textAnchor="middle" className="fill-[#5C5248] dark:fill-[#ADA496] text-[8px]">lock</text>

              <line x1="276" y1="43" x2="328" y2="43" stroke="#2E6D5D" strokeWidth="1.5" markerEnd="url(#umlArrow)" />
              <text x="302" y="36" textAnchor="middle" className="fill-[#5C5248] dark:fill-[#ADA496] text-[8px]">I &gt; 0.5 A</text>

              <line x1="212" y1="62" x2="212" y2="112" stroke="#2E6D5D" strokeWidth="1.5" markerEnd="url(#umlArrow)" />
              <text x="247" y="91" textAnchor="middle" className="fill-[#9E3E26] dark:fill-[#DE765A] text-[8px]">I &lt;= 0.5 A x 90s</text>

              <line x1="148" y1="133" x2="58" y2="65" stroke="#2E6D5D" strokeWidth="1.4" strokeDasharray="4 3" markerEnd="url(#umlArrow)" />
              <text x="72" y="114" textAnchor="middle" className="fill-[#5C5248] dark:fill-[#ADA496] text-[8px]">unlock &amp; recover</text>

              <line x1="385" y1="62" x2="385" y2="112" stroke="#C75D42" strokeWidth="1.5" markerEnd="url(#umlArrow)" />
              <text x="442" y="91" textAnchor="middle" className="fill-[#9E3E26] dark:fill-[#DE765A] text-[8px]">unexpected unlock</text>

              <line x1="440" y1="50" x2="490" y2="188" stroke="#D49B2A" strokeWidth="1.5" markerEnd="url(#umlArrow)" />
              <text x="495" y="135" textAnchor="middle" className="fill-[#B9831D] dark:fill-[#D9A438] text-[8px]">meter unreachable</text>
            </svg>
          </VidyutCard>

          {/* White-Box CFG V(G)=5 Diagram SVG */}
          <VidyutCard tone="sage" className="p-5 space-y-3">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <GitCommit className="w-4 h-4 text-[#2E6D5D] dark:text-[#589E89]" />
              <span>
                {isHi ? "कंट्रोल फ़्लो ग्राफ़ (CFG · V(G) = 5)" : "Control Flow Graph (CFG · V(G) = 5)"}
              </span>
            </h2>
            <svg viewBox="0 0 540 245" className="w-full h-auto rounded-xl bg-[#EFEAE0] dark:bg-[#191817] p-2 border border-[#26211D]/10 dark:border-[#3A3632]">
              <defs>
                <marker id="cfgArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#D49B2A" />
                </marker>
              </defs>
              {/* Nodes */}
              <circle cx="48" cy="44" r="18" fill="#2E6D5D" />
              <text x="48" y="48" textAnchor="middle" className="fill-[#F7F4EC] text-[10px] font-bold">N1-2</text>

              <polygon points="150,20 198,44 150,68 102,44" fill="#EFE9DC" stroke="#D49B2A" strokeWidth="1.6" />
              <text x="150" y="47" textAnchor="middle" className="fill-[#26211D] text-[9px] font-bold">D1 Meter?</text>

              <rect x="115" y="102" width="72" height="28" rx="8" fill="#F6E6E0" stroke="#C75D42" strokeWidth="1.4" />
              <text x="151" y="120" textAnchor="middle" className="fill-[#9E3E26] text-[9px] font-bold">N4 Hold+Alarm</text>

              <polygon points="278,20 326,44 278,68 230,44" fill="#EFE9DC" stroke="#D49B2A" strokeWidth="1.6" />
              <text x="278" y="47" textAnchor="middle" className="fill-[#26211D] text-[9px] font-bold">D2 Locked?</text>

              <rect x="242" y="102" width="72" height="28" rx="8" fill="#C75D42" />
              <text x="278" y="120" textAnchor="middle" className="fill-[#F7F4EC] text-[9px] font-bold">N6 Stop+Flag</text>

              <polygon points="405,20 455,44 405,68 355,44" fill="#EFE9DC" stroke="#D49B2A" strokeWidth="1.6" />
              <text x="405" y="47" textAnchor="middle" className="fill-[#26211D] text-[9px] font-bold">D3 I&gt;0.5A?</text>

              <rect x="370" y="102" width="72" height="28" rx="8" fill="#2E6D5D" />
              <text x="406" y="120" textAnchor="middle" className="fill-[#F7F4EC] text-[9px] font-bold">N8 Start Bill</text>

              <polygon points="405,154 455,178 405,202 355,178" fill="#EFE9DC" stroke="#D49B2A" strokeWidth="1.6" />
              <text x="405" y="181" textAnchor="middle" className="fill-[#26211D] text-[9px] font-bold">D4 t&gt;=90s?</text>

              <rect x="235" y="164" width="84" height="28" rx="8" fill="#F6E6E0" stroke="#C75D42" strokeWidth="1.4" />
              <text x="277" y="182" textAnchor="middle" className="fill-[#9E3E26] text-[9px] font-bold">N10 Abort/Unlock</text>

              <circle cx="496" cy="178" r="18" fill="#26211D" />
              <text x="496" y="182" textAnchor="middle" className="fill-[#ECE6DA] text-[10px] font-bold">N12</text>

              <line x1="66" y1="44" x2="100" y2="44" stroke="#D49B2A" strokeWidth="1.5" markerEnd="url(#cfgArrow)" />
              <line x1="150" y1="68" x2="150" y2="100" stroke="#D49B2A" strokeWidth="1.5" markerEnd="url(#cfgArrow)" />
              <line x1="198" y1="44" x2="228" y2="44" stroke="#D49B2A" strokeWidth="1.5" markerEnd="url(#cfgArrow)" />
              <line x1="278" y1="68" x2="278" y2="100" stroke="#D49B2A" strokeWidth="1.5" markerEnd="url(#cfgArrow)" />
              <line x1="326" y1="44" x2="353" y2="44" stroke="#D49B2A" strokeWidth="1.5" markerEnd="url(#cfgArrow)" />
              <line x1="405" y1="68" x2="405" y2="100" stroke="#D49B2A" strokeWidth="1.5" markerEnd="url(#cfgArrow)" />
              <line x1="455" y1="44" x2="492" y2="158" stroke="#D49B2A" strokeWidth="1.5" markerEnd="url(#cfgArrow)" />
              <line x1="355" y1="178" x2="321" y2="178" stroke="#D49B2A" strokeWidth="1.5" markerEnd="url(#cfgArrow)" />
              <line x1="455" y1="178" x2="476" y2="178" stroke="#D49B2A" strokeWidth="1.5" markerEnd="url(#cfgArrow)" />
            </svg>
          </VidyutCard>
        </div>
      )}

      {tab === "rules" && (
        <VidyutCard tone="ivory" className="p-5 space-y-3">
          <h2 className="font-display text-lg font-bold">{t.billing.rulesTitle}</h2>
          <div className="space-y-2.5 text-xs">
            {rulesSummary.map((line) => (
              <div
                key={line}
                className="p-3.5 rounded-xl bg-[#E6DFD0]/70 dark:bg-[#2F2C29] border border-[#26211D]/12 dark:border-[#3A3632]"
              >
                {line}
              </div>
            ))}
          </div>
        </VidyutCard>
      )}

      {(tab === "testing" || tab === "architecture") && (
        <VidyutCard tone="sage" className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span>{t.simulator.cfgMetricsTitle}</span>
            </h2>
            <span className="font-mono text-xs font-bold">
              V(G) = E − N + 2P = 15 − 12 + 2(1) = 5
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#26211D]/12 dark:border-[#3A3632]">
                  <th className="py-2 pr-3">Path</th>
                  <th className="py-2 pr-3">CFG Route</th>
                  <th className="py-2">{t.common.viewDetails}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#26211D]/10 dark:divide-[#3A3632]/70">
                {basisPaths.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-3 font-mono font-bold">{p.id}</td>
                    <td className="py-2.5 pr-3 font-mono text-[11px]">{p.route}</td>
                    <td className="py-2.5">{p.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </VidyutCard>
      )}

      {tab === "sla" && (
        <VidyutCard tone="cream" className="p-5 space-y-3 text-xs">
          <h2 className="font-display text-lg font-bold">{t.help.tabs.sla}</h2>
          <p>{t.availability.headroomNote}</p>
          <p>{t.partners.deprecationBody}</p>
        </VidyutCard>
      )}

      <VidyutCard tone="cream" className="p-5 space-y-1.5 text-xs">
        <p className="font-bold flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-[#2E6D5D] dark:text-[#589E89]" />
          <BrandWordmark variant="vidyut" className="text-sm font-bold" />
        </p>
        <p>{t.footer.crafted}</p>
        <p>{t.footer.academic}</p>
      </VidyutCard>
    </div>
  );
};
