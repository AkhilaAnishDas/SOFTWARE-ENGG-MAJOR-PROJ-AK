import React from "react";

export const VidyutLogo: React.FC<{
  size?: "sm" | "md" | "lg";
  className?: string;
}> = ({ size = "md", className = "" }) => {
  const dim =
    size === "sm" ? "w-7 h-7" : size === "lg" ? "w-11 h-11" : "w-9 h-9";

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${dim} shrink-0 drop-shadow-xs ${className}`}
    >
      <rect width="64" height="64" rx="16" fill="#2B4C43" />
      <rect
        x="2.5"
        y="2.5"
        width="59"
        height="59"
        rx="13.5"
        stroke="#D49B2A"
        strokeOpacity="0.75"
        strokeWidth="2.5"
      />
      <circle
        cx="32"
        cy="32"
        r="20"
        stroke="#589E89"
        strokeOpacity="0.45"
        strokeWidth="2"
        strokeDasharray="6 4"
      />
      <path
        d="M35.5 13L19 34.5h12.2L28.5 51 45 29.5H32.8L35.5 13z"
        fill="#D49B2A"
        stroke="#F7F4EC"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
};
