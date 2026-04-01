"use client";

import clsx from "clsx";
import { MatchConfidence } from "@/types/csv";

interface PilotMatchBadgeProps {
  confidence: MatchConfidence;
  pilotName?: string;
}

export function PilotMatchBadge({ confidence, pilotName }: PilotMatchBadgeProps) {
  const styles: Record<MatchConfidence, string> = {
    exact: "bg-ps-green/20 text-ps-green",
    high: "bg-ps-amber/20 text-ps-amber",
    unmatched: "bg-ps-red/20 text-ps-red",
  };

  const labels: Record<MatchConfidence, string> = {
    exact: "Exact Match",
    high: "Likely Match",
    unmatched: "Unmatched",
  };

  return (
    <div className="flex items-center gap-2">
      {pilotName && (
        <span className="text-sm text-ps-text">{pilotName}</span>
      )}
      <span
        className={clsx(
          "px-2 py-0.5 text-xs font-medium rounded-full",
          styles[confidence]
        )}
      >
        {labels[confidence]}
      </span>
    </div>
  );
}
