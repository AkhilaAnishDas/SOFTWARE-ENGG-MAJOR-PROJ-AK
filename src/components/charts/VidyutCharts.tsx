import React, { useState } from "react";
import { useApp } from "../../context/AppContext.tsx";
import { getCopy } from "../../translations/i18n.ts";

export const WeeklyActivityBarChart: React.FC<{
  data: Array<{ label: string; sessions: number; energyKWh: number }>;
}> = ({ data }) => {
  const { language } = useApp();
  const t = getCopy(language);
  const [hovered, setHovered] = useState<number | null>(null);
  const maxSessions = Math.max(...data.map((d) => d.sessions), 1);

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between gap-2 h-44 pt-4 px-2">
        {data.map((d, idx) => {
          const pct = Math.round((d.sessions / maxSessions) * 100);
          const active = hovered === idx;
          return (
            <div
              key={d.label}
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
              className="flex-1 flex flex-col items-center gap-2 h-full justify-end group cursor-pointer"
            >
              <div className="text-[11px] font-semibold tabular-nums text-[#5C5248] dark:text-[#ADA496] h-4 whitespace-nowrap">
                {active ? `${d.sessions} · ${d.energyKWh} kWh` : d.sessions}
              </div>
              <div className="w-full max-w-[38px] bg-[#E6DFD0] dark:bg-[#191817]/70 rounded-xl h-28 flex items-end overflow-hidden border border-[#26211D]/12 dark:border-[#3A3632]">
                <div
                  style={{ height: `${Math.max(pct, 10)}%` }}
                  className={`w-full rounded-t-lg transition-all duration-200 ${
                    active
                      ? "bg-[#D49B2A]"
                      : "bg-[#2E6D5D] dark:bg-[#589E89]"
                  }`}
                />
              </div>
              <span className="text-xs font-semibold text-[#26211D] dark:text-[#ECE6DA]">
                {d.label}
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between text-xs text-[#5C5248] dark:text-[#ADA496] pt-2 border-t border-[#26211D]/10 dark:border-[#3A3632]">
        <span>{t.charts.hoverHint}</span>
        <span className="tabular-nums font-semibold">{t.charts.demoSample}</span>
      </div>
    </div>
  );
};

export const PartnerShareChart: React.FC<{
  items: Array<{ name: string; value: number; color: string }>;
}> = ({ items }) => {
  const total = Math.max(
    items.reduce((acc, item) => acc + item.value, 0),
    1
  );

  return (
    <div className="space-y-3.5">
      {items.map((item) => {
        const pct = ((item.value / total) * 100).toFixed(1);
        return (
          <div key={item.name} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#26211D] dark:text-[#ECE6DA] truncate max-w-[65%]">
                {item.name}
              </span>
              <span className="tabular-nums font-semibold text-[#5C5248] dark:text-[#ADA496]">
                {item.value.toLocaleString()} ({pct}%)
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-[#E6DFD0] dark:bg-[#191817]/70 overflow-hidden border border-[#26211D]/10 dark:border-[#3A3632]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: item.color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const SlaGaugeMeter: React.FC<{
  calculatedPct: number;
  slaTargetPct: number;
}> = ({ calculatedPct, slaTargetPct }) => {
  const { language } = useApp();
  const t = getCopy(language);
  const normalized = Math.min(100, Math.max(0, ((calculatedPct - 99) / 1) * 100));
  const strokeDash = 220;
  const dashOffset = strokeDash - (strokeDash * normalized) / 100;
  const meets = calculatedPct >= slaTargetPct;

  return (
    <div className="flex flex-col items-center justify-center py-2">
      <svg viewBox="0 0 180 110" className="w-52 h-32" aria-label={t.charts.availabilityAria}>
        <path
          d="M 20 95 A 70 70 0 0 1 160 95"
          fill="none"
          stroke="currentColor"
          strokeWidth="14"
          strokeLinecap="round"
          className="text-[#E6DFD0] dark:text-[#191817]"
        />
        <path
          d="M 20 95 A 70 70 0 0 1 160 95"
          fill="none"
          stroke={meets ? "#2E6D5D" : "#C75D42"}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={strokeDash}
          strokeDashoffset={dashOffset}
        />
        <text
          x="90"
          y="74"
          textAnchor="middle"
          className="fill-[#26211D] dark:fill-[#ECE6DA] font-bold text-xl tabular-nums"
          style={{ fontFamily: "Fredoka, Noto Sans Devanagari, sans-serif" }}
        >
          {calculatedPct.toFixed(4)}%
        </text>
        <text
          x="90"
          y="94"
          textAnchor="middle"
          className="fill-[#5C5248] dark:fill-[#ADA496] text-[10px] font-semibold"
        >
          {t.charts.targetSla}: {slaTargetPct.toFixed(1)}%
        </text>
      </svg>
    </div>
  );
};

export const SensitivityMttrCurve: React.FC<{
  currentMttr: number;
  mtbf: number;
  slaPct: number;
}> = ({ currentMttr, mtbf, slaPct }) => {
  const { language } = useApp();
  const t = getCopy(language);
  const points = [1, 2, 3, 4, 4.418, 5, 6, 7, 8].map((mttr) => {
    const avail = (mtbf / (mtbf + mttr)) * 100;
    return { mttr, avail };
  });

  const minY = 99.2;
  const maxY = 100.0;
  const toX = (m: number) => 40 + ((m - 1) / 7) * 330;
  const toY = (a: number) => 150 - ((a - minY) / (maxY - minY)) * 125;

  const polyline = points.map((p) => `${toX(p.mttr).toFixed(1)},${toY(p.avail).toFixed(1)}`).join(" ");
  const slaY = toY(slaPct);
  const currentAvail = (mtbf / (mtbf + currentMttr)) * 100;

  return (
    <svg viewBox="0 0 400 180" className="w-full h-48" aria-label={t.charts.sensitivityAria}>
      <line x1="40" y1="25" x2="40" y2="150" stroke="#5C5248" strokeOpacity="0.35" />
      <line x1="40" y1="150" x2="375" y2="150" stroke="#5C5248" strokeOpacity="0.35" />

      <line
        x1="40"
        y1={slaY}
        x2="375"
        y2={slaY}
        stroke="#C75D42"
        strokeWidth="2"
        strokeDasharray="5 4"
      />
      <text x="370" y={slaY - 5} textAnchor="end" className="fill-[#9E3E26] dark:fill-[#DE765A] text-[10px] font-semibold">
        SLA {slaPct}% ({t.charts.breakEvenLabel})
      </text>

      <polyline
        fill="none"
        stroke="#2E6D5D"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={polyline}
      />

      <circle
        cx={toX(Math.min(8, Math.max(1, currentMttr)))}
        cy={toY(Math.min(100, Math.max(99.2, currentAvail)))}
        r="5.5"
        fill="#D49B2A"
        stroke="#191817"
        strokeWidth="2"
      />

      <text x="40" y="168" className="fill-[#5C5248] dark:fill-[#ADA496] text-[10px]">
        MTTR 1h
      </text>
      <text x="200" y="168" textAnchor="middle" className="fill-[#5C5248] dark:fill-[#ADA496] text-[10px]">
        {t.charts.caseStudyMttr}
      </text>
      <text x="370" y="168" textAnchor="end" className="fill-[#5C5248] dark:fill-[#ADA496] text-[10px]">
        8h
      </text>
    </svg>
  );
};
