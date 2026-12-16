import React from "react";
import { useApp } from "../../context/AppContext.tsx";

export const BrandWordmark: React.FC<{
  variant: "vidyut" | "prabha";
  withAi?: boolean;
  className?: string;
}> = ({ variant, withAi = false, className = "" }) => {
  const { language } = useApp();
  const isHindi = language === "hi";

  const label =
    variant === "vidyut"
      ? isHindi
        ? "विद्युत"
        : "vidyut"
      : isHindi
        ? "प्रभा"
        : "prabha";

  return (
    <span className={`inline-flex items-baseline gap-1.5 whitespace-nowrap ${className}`}>
      <span
        className={
          isHindi
            ? "font-brand-hi font-bold"
            : "font-brand-en lowercase font-normal"
        }
      >
        {label}
      </span>
      {withAi && <span className="font-display font-bold tracking-normal">AI</span>}
    </span>
  );
};
