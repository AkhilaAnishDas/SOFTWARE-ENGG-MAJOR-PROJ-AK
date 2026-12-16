import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Lock,
  ShieldAlert,
  Unlock,
  XCircle,
  Zap,
} from "lucide-react";
import { useApp } from "../../context/AppContext.tsx";
import { formatStatusLabel, getCopy } from "../../translations/i18n.ts";
import type { DataSourceKind } from "../../types/vidyut.ts";

export const VidyutCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  tone?: "ivory" | "cream" | "sage" | "beige" | "coral";
}> = ({ children, className = "", tone = "ivory" }) => {
  const toneClasses = {
    ivory:
      "bg-[#F7F4EC] dark:bg-[#242220] border-[#26211D]/12 dark:border-[#3A3632]",
    cream:
      "bg-[#EFE9DC] dark:bg-[#2B2825] border-[#D49B2A]/25 dark:border-[#D9A438]/22",
    sage:
      "bg-[#E3ECE8] dark:bg-[#212B28] border-[#2E6D5D]/22 dark:border-[#589E89]/25",
    beige:
      "bg-[#EAE3D5] dark:bg-[#2D2926] border-[#9C784B]/22 dark:border-[#3A3632]",
    coral:
      "bg-[#F6E6E0] dark:bg-[#312320] border-[#C75D42]/35 dark:border-[#DE765A]/35",
  }[tone];

  return (
    <div
      className={`rounded-2xl border shadow-[0_4px_18px_-6px_rgba(38,33,29,0.08)] dark:shadow-[0_6px_20px_-6px_rgba(0,0,0,0.35)] transition-all duration-200 ${toneClasses} ${className}`}
    >
      {children}
    </div>
  );
};

export const VidyutButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "secondary" | "teal" | "danger" | "ghost";
    size?: "sm" | "md" | "lg";
  }
 > = ({ variant = "primary", size = "md", className = "", children, ...rest }) => {
  const variantCls = {
    primary:
      "bg-[#D49B2A] hover:bg-[#B9831D] text-[#1E1A16] border border-[#1E1A16]/15 shadow-xs",
    secondary:
      "bg-[#E6DFD0] hover:bg-[#DBD2C0] text-[#26211D] dark:bg-[#2F2C29] dark:hover:bg-[#3B3733] dark:text-[#ECE6DA] border border-[#26211D]/15 dark:border-[#3A3632]",
    teal:
      "bg-[#2E6D5D] hover:bg-[#24574A] text-[#F7F4EC] border border-[#1E1A16]/15 shadow-xs",
    danger:
      "bg-[#C75D42] hover:bg-[#AE4D34] text-[#F7F4EC] font-bold border border-[#1E1A16]/15",
    ghost:
      "bg-transparent hover:bg-[#E6DFD0]/75 dark:hover:bg-[#2F2C29] text-[#26211D] dark:text-[#ECE6DA]",
  }[variant];

  const sizeCls = {
    sm: "px-3 py-1.5 text-xs min-h-[34px]",
    md: "px-4 py-2 text-sm min-h-[40px]",
    lg: "px-6 py-3 text-base min-h-[46px]",
  }[size];

  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D49B2A] cursor-pointer ${variantCls} ${sizeCls} ${className}`}
    >
      {children}
    </button>
  );
};

export const DataSourceBadge: React.FC<{
  kind: DataSourceKind;
  label?: string;
}> = ({ kind, label }) => {
  const { language } = useApp();
  const t = getCopy(language);
  const text =
    label ||
    (kind === "LIVE"
      ? t.common.liveBadge
      : kind === "NOT_CONFIGURED"
        ? t.common.notConfiguredBadge
        : t.common.demoBadge);

  const colorCls =
    kind === "LIVE"
      ? "text-[#2E6D5D] dark:text-[#589E89]"
      : kind === "NOT_CONFIGURED"
        ? "text-[#B54C32] dark:text-[#DE765A]"
        : "text-[#5C5248] dark:text-[#D9A438]";

  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide whitespace-nowrap ${colorCls}`}>
      <span aria-hidden="true">{kind === "LIVE" ? "🟢" : kind === "NOT_CONFIGURED" ? "⚙️" : "🧪"}</span>
      <span>{text}</span>
    </span>
  );
};

export const StateStatusLabel: React.FC<{
  status: string;
}> = ({ status }) => {
  const { language } = useApp();
  const upper = status.toUpperCase();
  const display = formatStatusLabel(status, language);

  let icon = <Clock className="w-3.5 h-3.5 shrink-0" />;
  let tone = "text-[#5C5248] dark:text-[#ADA496]";

  if (
    upper.includes("CHARGING") ||
    upper === "AVAILABLE" ||
    upper === "ALLOWED" ||
    upper === "COMPLETED" ||
    upper === "PASS" ||
    upper === "CONNECTED" ||
    upper === "VALID" ||
    upper === "RESOLVED" ||
    upper === "REACHABLE"
  ) {
    icon = <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#2E6D5D] dark:text-[#589E89]" />;
    tone = "text-[#24574A] dark:text-[#589E89] font-semibold";
  } else if (
    upper === "WAITING_FOR_CURRENT" ||
    upper === "OCCUPIED" ||
    upper === "PENDING" ||
    upper === "INVESTIGATING" ||
    upper === "AWAITING_PARTNER" ||
    upper === "MAINTENANCE" ||
    upper === "PENDING_RECONCILIATION"
  ) {
    icon = <Zap className="w-3.5 h-3.5 shrink-0 text-[#B9831D] dark:text-[#D9A438]" />;
    tone = "text-[#946610] dark:text-[#D9A438] font-semibold";
  } else if (
    upper === "FAULT" ||
    upper === "DISPUTED" ||
    upper === "FAIL" ||
    upper === "FAILED" ||
    upper === "DENIED" ||
    upper === "UNREACHABLE" ||
    upper === "FAULTED" ||
    upper === "CRITICAL" ||
    upper === "BLOCKED"
  ) {
    icon = <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-[#B54C32] dark:text-[#DE765A]" />;
    tone = "text-[#9E3E26] dark:text-[#DE765A] font-semibold";
  } else if (
    upper === "ABORTED" ||
    upper === "ABORTED_NO_CHARGE" ||
    upper === "OFFLINE" ||
    upper === "EXPIRED"
  ) {
    icon = <XCircle className="w-3.5 h-3.5 shrink-0 text-[#5C5248] dark:text-[#ADA496]" />;
    tone = "text-[#5C5248] dark:text-[#ADA496] font-semibold";
  }

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs whitespace-nowrap ${tone}`}>
      {icon}
      <span>{display}</span>
    </span>
  );
};

export const LockStatusIndicator: React.FC<{ locked: boolean }> = ({ locked }) => {
  const { language } = useApp();
  const t = getCopy(language);
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${
        locked ? "text-[#24574A] dark:text-[#589E89]" : "text-[#5C5248] dark:text-[#ADA496]"
      }`}
    >
      {locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
      <span>{locked ? t.common.connectorLocked : t.common.unlocked}</span>
    </span>
  );
};

export const PageSectionHeader: React.FC<{
  title: string;
  subtitle: string;
  rightSlot?: React.ReactNode;
  demoLabel?: string;
}> = ({ title, subtitle, rightSlot, demoLabel }) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between pb-4 border-b border-[#26211D]/12 dark:border-[#3A3632]">
    <div className="space-y-1">
      {demoLabel && (
        <p className="text-xs font-semibold tracking-wide text-[#5C5248] dark:text-[#D9A438]">
          {demoLabel}
        </p>
      )}
      <h1 className="text-2xl sm:text-3xl font-bold text-[#26211D] dark:text-[#ECE6DA] leading-tight">
        {title}
      </h1>
      <p className="text-sm text-[#5C5248] dark:text-[#ADA496] max-w-2xl">{subtitle}</p>
    </div>
    {rightSlot && <div className="flex flex-wrap items-center gap-2 shrink-0">{rightSlot}</div>}
  </div>
);

export const VidyutModal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, children }) => {
  const { language } = useApp();
  const t = getCopy(language);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191817]/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/15 dark:border-[#3A3632] shadow-2xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#26211D]/12 dark:border-[#3A3632]">
          <h2 className="text-xl font-bold text-[#26211D] dark:text-[#ECE6DA]">{title}</h2>
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#E6DFD0] hover:bg-[#DBD2C0] dark:bg-[#2F2C29] dark:hover:bg-[#3B3733] text-[#26211D] dark:text-[#ECE6DA] cursor-pointer"
          >
            {t.common.close}
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const EmptyIllustratedState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="flex flex-col items-center text-center py-10 px-6 rounded-2xl bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/12 dark:border-[#3A3632]">
    <img
      src="/src/assets/images/ev_highway_solar_hub_1797407619739.jpg"
      alt="EV solar charging hub"
      referrerPolicy="no-referrer"
      className="w-60 h-36 object-cover rounded-xl border border-[#26211D]/15 dark:border-[#3A3632] mb-4"
    />
    <h3 className="text-lg font-bold text-[#26211D] dark:text-[#ECE6DA]">{title}</h3>
    <p className="text-sm text-[#5C5248] dark:text-[#ADA496] max-w-md mt-1 mb-4">{description}</p>
    {actionLabel && onAction && (
      <VidyutButton onClick={onAction} size="sm">
        <ShieldAlert className="w-4 h-4" />
        {actionLabel}
      </VidyutButton>
    )}
  </div>
);
