"use client";

import clsx from "clsx";
import { PilotDayData } from "@/hooks/useFatigueSnapshots";

interface HeatMapCellProps {
  data: PilotDayData | null;
  onClick?: () => void;
}

function getCellColor(data: PilotDayData | null): string {
  if (!data || !data.hasSnapshot) return "bg-ps-card-elevated";

  switch (data.riskLevel) {
    case "Low":
      return "bg-ps-green/30 hover:bg-ps-green/40";
    case "Moderate":
      return "bg-ps-green/20 hover:bg-ps-green/30";
    case "Elevated":
      return "bg-ps-amber/30 hover:bg-ps-amber/40";
    case "High":
      return "bg-ps-red/30 hover:bg-ps-red/40";
    case "Critical":
      return "bg-ps-red/50 hover:bg-ps-red/60";
    default:
      return "bg-ps-card-elevated";
  }
}

export function HeatMapCell({ data, onClick }: HeatMapCellProps) {
  const colorClass = getCellColor(data);
  const isClickable = data?.hasSnapshot;

  return (
    <button
      onClick={isClickable ? onClick : undefined}
      className={clsx(
        "w-full h-12 rounded-lg border border-ps-border transition-all duration-200 relative",
        colorClass,
        isClickable
          ? "cursor-pointer"
          : "cursor-default opacity-60"
      )}
      title={
        data?.hasSnapshot
          ? `${data.riskLevel} - ${(data.fatigueLevel * 100).toFixed(0)}%`
          : "No data"
      }
    >
      {data?.hasFlight && (
        <svg
          className="w-3.5 h-3.5 absolute top-1 right-1 text-ps-text/60"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
        </svg>
      )}
    </button>
  );
}
