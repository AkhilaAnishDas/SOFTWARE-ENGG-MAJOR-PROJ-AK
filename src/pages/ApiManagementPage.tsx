import { apiUrl } from "../api";
import React, { useState } from "react";
import { Check, Copy, Shield, Zap } from "lucide-react";
import { useApp } from "../context/AppContext.tsx";
import { getCopy } from "../translations/i18n.ts";
import { API_ENDPOINTS_SPEC } from "../data/seedData.ts";
import {
  PageSectionHeader,
  VidyutButton,
  VidyutCard,
} from "../components/ui/VidyutPrimitives.tsx";

export const ApiManagementPage: React.FC = () => {
  const { language } = useApp();
  const t = getCopy(language);
  const isHi = language === "hi";

  const [selectedIndex, setSelectedIndex] = useState(3);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [playgroundResult, setPlaygroundResult] = useState<string | null>(null);
  const [playgroundStatus, setPlaygroundStatus] = useState<number | null>(null);
  const [playgroundBusy, setPlaygroundBusy] = useState(false);
  const [idempKey, setIdempKey] = useState("idem-api-play-01");
  const [decisionChoice, setDecisionChoice] = useState<"ALLOWED" | "DENIED">("ALLOWED");

  const activeEndpoint = API_ENDPOINTS_SPEC[selectedIndex];

  const handleCopy = (label: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(label);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const runPlayground = async () => {
    setPlaygroundBusy(true);
    try {
      const res = await fetch(apiUrl("/api/v1/roaming/authorisations"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Correlation-ID": crypto.randomUUID(),
          "Idempotency-Key": idempKey,
        },
        body: JSON.stringify({
          partnerId: "emsp-001",
          driverToken: "opaque-token-from-home-emsp",
          decision: decisionChoice,
          authorizationReference: "home-auth-839201",
          chargePointId: "VP-MUM-0101",
          connectorId: "1",
        }),
      });
      setPlaygroundStatus(res.status);
      const data = await res.json();
      setPlaygroundResult(JSON.stringify(data, null, 2));
    } catch (err: unknown) {
      setPlaygroundStatus(500);
      setPlaygroundResult(
        JSON.stringify({ error: err instanceof Error ? err.message : "Request failed" }, null, 2)
      );
    } finally {
      setPlaygroundBusy(false);
    }
  };

  const deprecationStages = isHi
    ? [
        {
          stage: "T − 12 माह",
          action: "डेप्रिकेशन नोटिस, प्रभावित एंडपॉइंट, कारण, माइग्रेशन गाइड, /v2 पथ और सनसेट तिथि प्रकाशित करें।",
        },
        {
          stage: "T − 12 से T − 3 माह",
          action: "पुराने व नए प्रमुख वर्ज़न को समानांतर चलाएँ; सैंडबॉक्स व प्रति-पार्टनर संगतता रिपोर्ट दें।",
        },
        {
          stage: "T − 3 माह",
          action: "तीनों पार्टनर के तकनीकी व व्यावसायिक संपर्कों को अंतिम अनुस्मारक भेजें।",
        },
        {
          stage: "सनसेट (T)",
          action: "नेटवर्क A, B और C की पूर्ण तैयारी समीक्षा व 12 माह की सूचना के बाद ही पुराना वर्ज़न बंद करें।",
        },
      ]
    : [
        {
          stage: "T − 12 Months",
          action: "Publish deprecation notice, affected endpoints/fields, reason, migration guide, /v2 path, and sunset date.",
        },
        {
          stage: "T − 12 to T − 3 Months",
          action: "Run old and new major versions in parallel with sandbox tooling and per-partner compatibility reports.",
        },
        {
          stage: "T − 3 Months",
          action: "Send final reminder to all three partners' technical & business contacts.",
        },
        {
          stage: "Sunset (T)",
          action: "Retire old major version only after full 12-month notice and partner-readiness verification.",
        },
      ];

  return (
    <div className="space-y-6">
      <PageSectionHeader
        demoLabel="VP-API-SPEC-001 v1.0 · /api/v1/*"
        title={t.apiMgmt.title}
        subtitle={t.apiMgmt.subtitle}
      />

      {/* Conventions strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { k: isHi ? "परिवहन" : "Transport", v: "HTTPS · TLS 1.3" },
          { k: isHi ? "समय प्रारूप" : "Timestamps", v: "RFC 3339 UTC" },
          { k: isHi ? "मुद्रा / ऊर्जा" : "Money / Energy", v: 'Decimal string + "INR" / kWh' },
          { k: isHi ? "डेप्रिकेशन सूचना" : "Deprecation Notice", v: isHi ? "12 माह प्रति पार्टनर" : "12 months per partner" },
        ].map((item) => (
          <VidyutCard key={item.k} tone="cream" className="p-3.5 text-xs">
            <p className="text-[#5C5248] dark:text-[#ADA496] font-semibold">{item.k}</p>
            <p className="font-bold mt-0.5">{item.v}</p>
          </VidyutCard>
        ))}
      </div>

      {/* Endpoint Catalogue + Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <VidyutCard tone="ivory" className="lg:col-span-5 p-4 space-y-2">
          <h2 className="font-display text-lg font-bold px-1 pb-2">{t.apiMgmt.endpointsTitle}</h2>
          {API_ENDPOINTS_SPEC.map((ep, idx) => {
            const active = idx === selectedIndex;
            return (
              <button
                key={ep.path + ep.method}
                onClick={() => setSelectedIndex(idx)}
                className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#D49B2A] text-[#191817] border-[#26211D]/40"
                    : "bg-[#E6DFD0]/50 dark:bg-[#2F2C29] border-[#26211D]/15 dark:border-[#3A3632] hover:bg-[#E6DFD0]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold">
                    {ep.method} {ep.path}
                  </span>
                  <span className="text-[10px] font-semibold opacity-80">{ep.scope}</span>
                </div>
                <p className="text-xs mt-1 opacity-90">{ep.purpose}</p>
              </button>
            );
          })}
        </VidyutCard>

        <VidyutCard tone="ivory" className="lg:col-span-7 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#26211D]/15 dark:border-[#3A3632]">
            <div>
              <p className="font-mono text-sm font-bold">
                {activeEndpoint.method} {activeEndpoint.path}
              </p>
              <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">
                Scope: <code className="font-mono">{activeEndpoint.scope}</code>
              </p>
            </div>
            <VidyutButton
              size="sm"
              variant="secondary"
              onClick={() => handleCopy("resp", activeEndpoint.sampleResponse)}
            >
              {copiedKey === "resp" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === "resp" ? t.common.copied : t.common.copyToClipboard}</span>
            </VidyutButton>
          </div>

          {activeEndpoint.sampleRequest && (
            <div className="space-y-1.5">
              <p className="text-xs font-bold">{isHi ? "नमूना अनुरोध पेलोड" : "Sample Request Payload"}</p>
              <pre className="p-3.5 rounded-xl bg-[#191817] text-[#ECE6DA] text-xs font-mono overflow-x-auto border border-[#3A3632]">
                {activeEndpoint.sampleRequest}
              </pre>
            </div>
          )}

          <div className="space-y-1.5">
            <p className="text-xs font-bold">{isHi ? "नमूना प्रतिक्रिया पेलोड" : "Sample Response Payload"}</p>
            <pre className="p-3.5 rounded-xl bg-[#191817] text-[#589E89] text-xs font-mono overflow-x-auto border border-[#3A3632]">
              {activeEndpoint.sampleResponse}
            </pre>
          </div>

          {/* Interactive Playground */}
          <div className="p-4 rounded-xl bg-[#589E89]/20 dark:bg-[#2F2C29] border border-[#2E6D5D]/30 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-[#2E6D5D] dark:text-[#589E89]" />
                <span>{t.apiMgmt.playgroundTitle}</span>
              </p>
              {playgroundStatus && (
                <span className="font-mono text-xs font-bold">HTTP {playgroundStatus}</span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <input
                type="text"
                value={idempKey}
                onChange={(e) => setIdempKey(e.target.value)}
                aria-label={t.billing.idempKeyInput}
                className="rounded-lg px-2.5 py-1.5 font-mono bg-[#EFEAE0] dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632]"
              />
              <select
                value={decisionChoice}
                onChange={(e) => setDecisionChoice(e.target.value as "ALLOWED" | "DENIED")}
                className="rounded-lg px-2.5 py-1.5 font-semibold bg-[#EFEAE0] dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632]"
              >
                <option value="ALLOWED">decision: ALLOWED</option>
                <option value="DENIED">decision: DENIED</option>
              </select>
              <VidyutButton size="sm" onClick={runPlayground} disabled={playgroundBusy}>
                <Zap className="w-3.5 h-3.5" />
                <span>{playgroundBusy ? t.common.loading : t.apiMgmt.testEndpointBtn}</span>
              </VidyutButton>
            </div>
            <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496]">
              {isHi
                ? "सुझाव: पहले ALLOWED भेजें, फिर उसी Idempotency-Key के साथ DENIED पर बदलकर HTTP 409 Conflict देखें!"
                : "Tip: Send with ALLOWED, then switch to DENIED with the same Idempotency-Key to observe HTTP 409 Conflict!"}
            </p>
            {playgroundResult && (
              <div className="space-y-1">
                <p className="text-[11px] font-bold">{t.apiMgmt.responseTitle}</p>
                <pre className="p-3 rounded-xl bg-[#191817] text-[#ECE6DA] text-xs font-mono overflow-x-auto border border-[#3A3632]">
                  {playgroundResult}
                </pre>
              </div>
            )}
          </div>
        </VidyutCard>
      </div>

      {/* Versioning & 12-Month Deprecation Policy */}
      <VidyutCard tone="sage" className="p-5 space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold">{t.apiMgmt.deprecationTitle}</h2>
          <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">{t.partners.deprecationBody}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {deprecationStages.map((d) => (
            <div
              key={d.stage}
              className="p-4 rounded-xl bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/15 dark:border-[#3A3632] space-y-1.5"
            >
              <p className="font-display font-bold text-sm text-[#24574A] dark:text-[#589E89]">
                {d.stage}
              </p>
              <p className="text-xs">{d.action}</p>
            </div>
          ))}
        </div>
      </VidyutCard>
    </div>
  );
};
