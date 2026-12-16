import React, { useMemo, useState } from "react";
import { Bell, CheckCheck, Search } from "lucide-react";
import { useApp } from "../context/AppContext.tsx";
import { getCopy } from "../translations/i18n.ts";
import {
  EmptyIllustratedState,
  PageSectionHeader,
  StateStatusLabel,
  VidyutButton,
  VidyutCard,
} from "../components/ui/VidyutPrimitives.tsx";

const CATEGORY_LABELS: Record<string, { en: string; hi: string }> = {
  ALL: { en: "All", hi: "सभी" },
  Meter: { en: "Meter", hi: "मीटर" },
  Session: { en: "Session", hi: "सेशन" },
  Unlock: { en: "Unlock", hi: "अनलॉक" },
  Availability: { en: "Availability", hi: "उपलब्धता" },
  PartnerAPI: { en: "Partner API", hi: "पार्टनर API" },
  Billing: { en: "Billing", hi: "बिलिंग" },
};

export const AlertsPage: React.FC = () => {
  const { incidents, language, markIncidentRead, markAllIncidentsRead, resolveIncident } = useApp();
  const t = getCopy(language);
  const isHi = language === "hi";

  const [category, setCategory] = useState<string>("ALL");
  const [statusScope, setStatusScope] = useState<"ALL" | "ACTIVE">("ALL");
  const [query, setQuery] = useState("");

  const unreadCount = incidents.filter((i) => !i.read).length;

  const filtered = useMemo(() => {
    return incidents.filter((inc) => {
      const catOk = category === "ALL" || inc.category === category;
      const scopeOk = statusScope === "ALL" || inc.status === "Active";
      const q = query.trim().toLowerCase();
      const qOk =
        !q ||
        inc.title.toLowerCase().includes(q) ||
        inc.description.toLowerCase().includes(q) ||
        (inc.sessionId || "").toLowerCase().includes(q);
      return catOk && scopeOk && qOk;
    });
  }, [incidents, category, statusScope, query]);

  return (
    <div className="space-y-6">
      <PageSectionHeader
        demoLabel={`${t.common.demoBadge} · ${unreadCount} ${isHi ? "अपठित अलर्ट" : "unread notifications"}`}
        title={t.alerts.title}
        subtitle={t.alerts.subtitle}
        rightSlot={
          <VidyutButton size="sm" variant="secondary" onClick={markAllIncidentsRead}>
            <CheckCheck className="w-4 h-4" />
            <span>{t.alerts.markAllReadBtn}</span>
          </VidyutButton>
        }
      />

      <VidyutCard tone="ivory" className="p-4 flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
        <div className="flex flex-col sm:flex-row gap-2 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5C5248]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.common.search}
              className="w-full rounded-xl pl-9 pr-3 py-2 text-xs bg-[#E6DFD0]/50 dark:bg-[#191817] border border-[#26211D]/20 dark:border-[#3A3632]"
            />
          </div>
          <div className="flex gap-1.5">
            <button
              onClick={() => setStatusScope("ALL")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                statusScope === "ALL"
                  ? "bg-[#2E6D5D] text-[#F7F4EC]"
                  : "bg-[#E6DFD0]/60 dark:bg-[#2F2C29] text-[#26211D] dark:text-[#ADA496]"
              }`}
            >
              {t.alerts.allAlerts}
            </button>
            <button
              onClick={() => setStatusScope("ACTIVE")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                statusScope === "ACTIVE"
                  ? "bg-[#2E6D5D] text-[#F7F4EC]"
                  : "bg-[#E6DFD0]/60 dark:bg-[#2F2C29] text-[#26211D] dark:text-[#ADA496]"
              }`}
            >
              {t.alerts.activeOnly}
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {Object.keys(CATEGORY_LABELS).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                category === cat
                  ? "bg-[#D49B2A] text-[#191817]"
                  : "bg-[#E6DFD0]/60 dark:bg-[#2F2C29] text-[#26211D] dark:text-[#ADA496]"
              }`}
            >
              {isHi ? CATEGORY_LABELS[cat].hi : CATEGORY_LABELS[cat].en}
            </button>
          ))}
        </div>
      </VidyutCard>

      {filtered.length === 0 ? (
        <EmptyIllustratedState
          title={t.common.noResults}
          description={t.stations.emptyDesc}
          actionLabel={t.common.reset}
          onAction={() => {
            setCategory("ALL");
            setStatusScope("ALL");
            setQuery("");
          }}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((inc) => (
            <VidyutCard
              key={inc.id}
              tone={inc.severity === "Critical" && inc.status === "Active" ? "coral" : "ivory"}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <Bell className="w-3.5 h-3.5 text-[#B9831D] dark:text-[#D49B2A]" />
                  <span className="font-mono font-bold">{inc.id}</span>
                  <span>·</span>
                  <StateStatusLabel status={inc.severity} />
                  <span>·</span>
                  <StateStatusLabel status={inc.status} />
                  {!inc.read && (
                    <span className="font-bold text-[#9E3E26] dark:text-[#D49B2A]">
                      {isHi ? "अपठित" : "Unread"}
                    </span>
                  )}
                </div>
                <h3 className="font-display font-bold text-base">{inc.title}</h3>
                <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">{inc.description}</p>
                <p className="text-[11px] font-mono text-[#5C5248] dark:text-[#ADA496]">
                  {inc.timestamp} {inc.sessionId ? `· ${inc.sessionId}` : ""}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!inc.read && (
                  <VidyutButton size="sm" variant="secondary" onClick={() => markIncidentRead(inc.id)}>
                    {t.alerts.markReadBtn}
                  </VidyutButton>
                )}
                {inc.status === "Active" && (
                  <VidyutButton size="sm" variant="teal" onClick={() => resolveIncident(inc.id)}>
                    {t.alerts.resolveBtn}
                  </VidyutButton>
                )}
              </div>
            </VidyutCard>
          ))}
        </div>
      )}
    </div>
  );
};
