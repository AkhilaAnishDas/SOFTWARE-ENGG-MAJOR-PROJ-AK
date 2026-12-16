import React, { useMemo, useState } from "react";
import { ArrowUpDown, MapPin, Search } from "lucide-react";
import { useApp } from "../context/AppContext.tsx";
import { formatStatusLabel, getCopy } from "../translations/i18n.ts";
import { PROJECT_CONSTANTS } from "../data/seedData.ts";
import type { ChargePoint } from "../types/vidyut.ts";
import {
  EmptyIllustratedState,
  LockStatusIndicator,
  PageSectionHeader,
  StateStatusLabel,
  VidyutButton,
  VidyutCard,
  VidyutModal,
} from "../components/ui/VidyutPrimitives.tsx";

export const StationsPage: React.FC = () => {
  const { chargePoints, language, navigate, setSimSelectedStationId, setFocusedStationId } =
    useApp();
  const t = getCopy(language);
  const isHi = language === "hi";

  const [query, setQuery] = useState("");
  const [cityFilter, setCityFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const [selectedStation, setSelectedStation] = useState<ChargePoint | null>(null);
  const pageSize = 7;

  const cities = useMemo(
    () => ["ALL", ...Array.from(new Set(chargePoints.map((c) => c.city)))],
    [chargePoints]
  );

  const filtered = useMemo(() => {
    return chargePoints
      .filter((cp) => {
        const matchesCity = cityFilter === "ALL" || cp.city === cityFilter;
        const matchesStatus = statusFilter === "ALL" || cp.status === statusFilter;
        const q = query.trim().toLowerCase();
        const matchesQuery =
          !q ||
          cp.id.toLowerCase().includes(q) ||
          cp.hubName.toLowerCase().includes(q) ||
          cp.city.toLowerCase().includes(q);
        return matchesCity && matchesStatus && matchesQuery;
      })
      .sort((a, b) => (sortAsc ? a.id.localeCompare(b.id) : b.id.localeCompare(a.id)));
  }, [chargePoints, cityFilter, statusFilter, query, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const countByStatus = (status: ChargePoint["status"]) =>
    chargePoints
      .filter((c) => c.status === status)
      .reduce((sum, c) => sum + c.representsCount, 0);

  return (
    <div className="space-y-6">
      <PageSectionHeader
        demoLabel={`${t.common.demoBadge} · ${isHi ? "प्रतिनिधि क्लस्टर (कुल 2,300 पॉइंट्स)" : "Simulated Representative Clusters (Total 2,300 Points)"}`}
        title={t.stations.title}
        subtitle={t.stations.subtitle}
      />

      {/* Network Rollup Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: t.overview.kpiNetworkScope, val: PROJECT_CONSTANTS.totalChargePoints, tone: "cream" as const },
          { label: formatStatusLabel("AVAILABLE", language), val: countByStatus("Available"), tone: "sage" as const },
          { label: formatStatusLabel("OCCUPIED", language), val: countByStatus("Occupied"), tone: "ivory" as const },
          { label: formatStatusLabel("OFFLINE", language), val: countByStatus("Offline"), tone: "beige" as const },
          { label: formatStatusLabel("FAULTED", language), val: countByStatus("Faulted"), tone: "coral" as const },
          { label: formatStatusLabel("MAINTENANCE", language), val: countByStatus("Maintenance"), tone: "beige" as const },
        ].map((stat) => (
          <VidyutCard key={stat.label} tone={stat.tone} className="p-4">
            <p className="text-xs font-semibold text-[#5C5248] dark:text-[#ADA496]">{stat.label}</p>
            <p className="font-display text-2xl font-bold tabular-nums mt-1">
              {stat.val.toLocaleString()}
            </p>
          </VidyutCard>
        ))}
      </div>

      {/* Filters Toolbar */}
      <VidyutCard tone="ivory" className="p-4 flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
        <div className="flex flex-col sm:flex-row gap-2 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5C5248]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={t.stations.searchPlaceholder}
              className="w-full rounded-xl pl-9 pr-3 py-2 text-sm bg-[#E6DFD0]/50 dark:bg-[#191817] border border-[#26211D]/20 dark:border-[#3A3632] focus:outline-2 focus:outline-[#D49B2A]"
            />
          </div>

          <select
            value={cityFilter}
            onChange={(e) => {
              setCityFilter(e.target.value);
              setPage(1);
            }}
            aria-label={t.stations.allCities}
            className="rounded-xl px-3 py-2 text-xs font-semibold bg-[#E6DFD0]/50 dark:bg-[#191817] border border-[#26211D]/20 dark:border-[#3A3632]"
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c === "ALL" ? t.stations.allCities : c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {["ALL", "Available", "Occupied", "Faulted", "Offline", "Maintenance"].map((st) => (
            <button
              key={st}
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === st
                  ? "bg-[#D49B2A] text-[#191817]"
                  : "bg-[#E6DFD0]/60 dark:bg-[#2F2C29] text-[#26211D] dark:text-[#ADA496] hover:bg-[#E6DFD0]"
              }`}
            >
              {st === "ALL" ? t.stations.allStatuses : formatStatusLabel(st, language)}
            </button>
          ))}
          <VidyutButton size="sm" variant="secondary" onClick={() => setSortAsc((s) => !s)}>
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>ID</span>
          </VidyutButton>
        </div>
      </VidyutCard>

      {/* Station Table */}
      {paginated.length === 0 ? (
        <EmptyIllustratedState
          title={t.stations.emptyTitle}
          description={t.stations.emptyDesc}
          actionLabel={t.common.reset}
          onAction={() => {
            setQuery("");
            setCityFilter("ALL");
            setStatusFilter("ALL");
          }}
        />
      ) : (
        <VidyutCard tone="ivory" className="p-4 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#26211D]/15 dark:border-[#3A3632] text-[#5C5248] dark:text-[#ADA496]">
                  <th className="py-2.5 pr-3">ID</th>
                  <th className="py-2.5 pr-3">{t.stations.stationCol}</th>
                  <th className="py-2.5 pr-3">{t.stations.connectorCol}</th>
                  <th className="py-2.5 pr-3">{t.stations.lockCol}</th>
                  <th className="py-2.5 pr-3 text-right">{t.stations.currentCol}</th>
                  <th className="py-2.5 pr-3">{t.stations.meterCol}</th>
                  <th className="py-2.5 pr-3">{t.stations.statusCol}</th>
                  <th className="py-2.5 text-right">{t.stations.actionsCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#26211D]/10 dark:divide-[#3A3632]/60">
                {paginated.map((cp) => (
                  <tr key={cp.id} className="hover:bg-[#E6DFD0]/40 dark:hover:bg-[#2F2C29]/60">
                    <td className="py-3 pr-3 font-mono font-bold whitespace-nowrap">{cp.id}</td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold">{cp.hubName}</p>
                      <p className="text-[11px] text-[#5C5248] dark:text-[#ADA496]">{cp.city}</p>
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      #{cp.connectorId} · {cp.connectorType} ({cp.maxPowerKw} kW)
                    </td>
                    <td className="py-3 pr-3">
                      <LockStatusIndicator locked={cp.connectorLocked} />
                    </td>
                    <td className="py-3 pr-3 text-right font-mono tabular-nums font-semibold">
                      {cp.currentA.toFixed(2)} A
                    </td>
                    <td className="py-3 pr-3">
                      <StateStatusLabel status={cp.meterStatus} />
                    </td>
                    <td className="py-3 pr-3">
                      <StateStatusLabel status={cp.status} />
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <VidyutButton
                          size="sm"
                          variant="teal"
                          onClick={() => {
                            setFocusedStationId(cp.id);
                            navigate("charging-map");
                          }}
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          <span>{t.stations.viewOnMap}</span>
                        </VidyutButton>
                        <VidyutButton
                          size="sm"
                          variant="secondary"
                          onClick={() => setSelectedStation(cp)}
                        >
                          {t.common.viewDetails}
                        </VidyutButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-4 mt-2 border-t border-[#26211D]/15 dark:border-[#3A3632] text-xs">
            <span className="text-[#5C5248] dark:text-[#ADA496]">{t.stations.clusterNote}</span>
            <div className="flex items-center gap-2">
              <VidyutButton
                size="sm"
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ←
              </VidyutButton>
              <span className="tabular-nums font-semibold">
                {page} / {totalPages}
              </span>
              <VidyutButton
                size="sm"
                variant="secondary"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                →
              </VidyutButton>
            </div>
          </div>
        </VidyutCard>
      )}

      {/* Station Detail Modal */}
      <VidyutModal
        open={Boolean(selectedStation)}
        onClose={() => setSelectedStation(null)}
        title={selectedStation ? `${selectedStation.id} — ${selectedStation.hubName}` : ""}
      >
        {selectedStation && (
          <div className="space-y-4 text-sm">
            <p className="text-xs font-semibold text-[#5C5248] dark:text-[#D49B2A]">
              {t.stations.detailTitle} ({selectedStation.representsCount} pts)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-[#E6DFD0]/50 dark:bg-[#2F2C29]">
                <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">{t.stations.cityCol}</p>
                <p className="font-bold">{selectedStation.city}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#E6DFD0]/50 dark:bg-[#2F2C29]">
                <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">{t.stations.currentCol}</p>
                <p className="font-bold tabular-nums">{selectedStation.currentA.toFixed(2)} A</p>
              </div>
              <div className="p-3 rounded-xl bg-[#E6DFD0]/50 dark:bg-[#2F2C29]">
                <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">{t.overview.kpiAvailability}</p>
                <p className="font-bold tabular-nums">{selectedStation.availabilityPct}%</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-4">
                <LockStatusIndicator locked={selectedStation.connectorLocked} />
                <StateStatusLabel status={selectedStation.meterStatus} />
              </div>
              <div className="flex flex-wrap gap-2">
                <VidyutButton
                  size="sm"
                  variant="teal"
                  onClick={() => {
                    setFocusedStationId(selectedStation.id);
                    setSelectedStation(null);
                    navigate("charging-map");
                  }}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{t.stations.viewOnMap}</span>
                </VidyutButton>
                <VidyutButton
                  size="sm"
                  onClick={() => {
                    setSimSelectedStationId(selectedStation.id);
                    setSelectedStation(null);
                    navigate("live-sessions");
                  }}
                >
                  {t.stations.simulateHere}
                </VidyutButton>
              </div>
            </div>
          </div>
        )}
      </VidyutModal>
    </div>
  );
};
