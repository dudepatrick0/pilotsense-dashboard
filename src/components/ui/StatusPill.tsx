"use client";

import clsx from "clsx";
import { ReadinessBand, RiskLevel } from "@/types/firestore";
import { bandBgClass, bandTextClass } from "@/utils/riskColors";

interface StatusPillProps {
  band: ReadinessBand;
  size?: "sm" | "md";
}

export function StatusPill({ band, size = "md" }: StatusPillProps) {
  const bgClass = bandBgClass(band);
  return (
    <span
      className={clsx(
        "inline-flex items-center font-semibold rounded-full",
        bgClass + "/20",
        bandTextClass(band),
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm"
      )}
    >
      <span
        className={clsx(
          "rounded-full mr-1.5",
          bgClass,
          size === "sm" ? "w-1.5 h-1.5" : "w-2 h-2"
        )}
      />
      {band}
    </span>
  );
}

interface RiskPillProps {
  level: RiskLevel;
  size?: "sm" | "md";
}

export function RiskPill({ level, size = "md" }: RiskPillProps) {
  const colorMap: Record<RiskLevel, string> = {
    Low: "text-ps-green bg-ps-green/20",
    Moderate: "text-ps-green bg-ps-green/10",
    Elevated: "text-ps-amber bg-ps-amber/20",
    High: "text-ps-red bg-ps-red/20",
    Critical: "text-ps-red bg-ps-red/30",
  };

  const dotMap: Record<RiskLevel, string> = {
    Low: "bg-ps-green",
    Moderate: "bg-ps-green",
    Elevated: "bg-ps-amber",
    High: "bg-ps-red",
    Critical: "bg-ps-red",
  };

  return (
    <span
      className={clsx(
        "inline-flex items-center font-semibold rounded-full",
        colorMap[level],
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm"
      )}
    >
      <span
        className={clsx(
          "rounded-full mr-1.5",
          dotMap[level],
          size === "sm" ? "w-1.5 h-1.5" : "w-2 h-2"
        )}
      />
      {level}
    </span>
  );
}
