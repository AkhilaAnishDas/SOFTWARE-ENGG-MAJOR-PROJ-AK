import React, { useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { useApp } from "../../context/AppContext.tsx";
import { formatStatusLabel, getCopy } from "../../translations/i18n.ts";
import { BrandWordmark } from "../ui/BrandWordmark.tsx";
import { VidyutButton } from "../ui/VidyutPrimitives.tsx";

export const PrabhaFloatingWidget: React.FC = () => {
  const { route, navigate, simSnapshot, language } = useApp();
  const t = getCopy(language);
  const [open, setOpen] = useState(false);

  if (route === "landing" || route === "signin" || route === "signup" || route === "prabha-ai") {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {open && (
        <div className="mb-3 w-72 rounded-2xl bg-[#F7F4EC] dark:bg-[#242220] border border-[#D49B2A]/45 dark:border-[#3A3632] shadow-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img
                src="/src/assets/images/prabha_ai_orb_1797359174004.jpg"
                alt={t.prabhaTitle}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-[#D49B2A]/50"
              />
              <div>
                <p className="text-sm font-bold leading-none">
                  <BrandWordmark variant="prabha" withAi className="text-base" />
                </p>
                <p className="text-[10px] text-[#5C5248] dark:text-[#ADA496] mt-0.5">
                  {t.prabhaSubtitle}
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label={t.common.close}
              className="p-1 rounded-lg hover:bg-[#E6DFD0] dark:hover:bg-[#2F2C29] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="text-xs space-y-1 text-[#5C5248] dark:text-[#ADA496]">
            <p>
              {t.common.simStateLabel}:{" "}
              <strong className="text-[#26211D] dark:text-[#ECE6DA]">
                {formatStatusLabel(simSnapshot.state, language)}
              </strong>{" "}
              <span className="tabular-nums">({simSnapshot.currentA.toFixed(2)} A)</span>
            </p>
            <p>
              {t.simulator.verifiedEnergy}:{" "}
              <strong className="tabular-nums text-[#26211D] dark:text-[#ECE6DA]">
                {simSnapshot.verifiedEnergyKWh.toFixed(2)} kWh
              </strong>
            </p>
          </div>

          <VidyutButton
            size="sm"
            className="w-full"
            onClick={() => {
              setOpen(false);
              navigate("prabha-ai");
            }}
          >
            <span>☀️ {t.common.openFullPrabha}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </VidyutButton>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Toggle prabha AI"
        className="w-13 h-13 rounded-full p-1 bg-[#D49B2A] border-2 border-[#2B4C43] shadow-lg hover:scale-105 transition-transform cursor-pointer animate-orb-glow"
      >
        <img
          src="/src/assets/images/prabha_ai_orb_1797359174004.jpg"
          alt="prabha AI trigger"
          referrerPolicy="no-referrer"
          className="w-full h-full rounded-full object-cover"
        />
      </button>
    </div>
  );
};
