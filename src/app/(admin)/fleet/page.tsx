"use client";

import { useState } from "react";
import { useFatigueSnapshots } from "@/hooks/useFatigueSnapshots";
import { HeatMapGrid } from "@/components/fleet/HeatMapGrid";
import { Card } from "@/components/ui/Card";
import { PageLoader } from "@/components/ui/Spinner";
import { getWeekStart, formatShortDate } from "@/utils/dateHelpers";
import clsx from "clsx";

type FleetFilter = "all" | "flying_today" | "needs_attention";

export default function FleetPage() {
  const [weekOffset, setWeekOffset] = useState(0);
  const [filter, setFilter] = useState<FleetFilter>("all");
  const { rows, loading } = useFatigueSnapshots(weekOffset);

  // Apply filters
  const filteredRows = rows.filter((row) => {
    if (filter === "flying_today") {
      const todayIndex = new Date().getDay();
      // Convert to Mon=0 index
      const idx = todayIndex === 0 ? 6 : todayIndex - 1;
      return row.days[idx]?.hasFlight === true;
    }
    if (filter === "needs_attention") {
      return row.days.some(
        (d) =>
          d &&
          (d.riskLevel === "High" || d.riskLevel === "Critical")
      );
    }
    return true;
  });

  // Week label
  const refDate = new Date();
  refDate.setDate(refDate.getDate() + weekOffset * 7);
  const weekStart = getWeekStart(refDate);
  const weekEndDate = new Date(weekStart);
  weekEndDate.setDate(weekEndDate.getDate() + 6);
  const weekLabel = `${formatShortDate(weekStart)} – ${formatShortDate(weekEndDate)}`;

  if (loading) {
    return <PageLoader message="Loading fleet data..." />;
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-ps-text">Fleet Heat Map</h1>
          <p className="text-ps-text-secondary mt-1">
            7-day fatigue overview across your fleet
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between mb-6">
        {/* Week Navigation */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setWeekOffset((w) => w - 1)}
            className="w-8 h-8 rounded-lg bg-ps-card border border-ps-border flex items-center justify-center hover:bg-ps-surface-hover transition-colors"
          >
            <svg className="w-4 h-4 text-ps-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>
          <span className="text-sm font-medium text-ps-text min-w-[140px] text-center">
            {weekLabel}
          </span>
          <button
            onClick={() => setWeekOffset((w) => Math.min(w + 1, 0))}
            disabled={weekOffset >= 0}
            className="w-8 h-8 rounded-lg bg-ps-card border border-ps-border flex items-center justify-center hover:bg-ps-surface-hover transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <svg className="w-4 h-4 text-ps-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </button>
          {weekOffset !== 0 && (
            <button
              onClick={() => setWeekOffset(0)}
              className="text-xs text-ps-cyan hover:text-ps-cyan/80 transition-colors"
            >
              Today
            </button>
          )}
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-ps-card border border-ps-border">
          {(
            [
              { key: "all", label: "All" },
              { key: "flying_today", label: "Flying Today" },
              { key: "needs_attention", label: "Needs Attention" },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              onClick={() => setFilter(item.key)}
              className={clsx(
                "px-4 py-2 text-sm rounded-lg transition-all",
                filter === item.key
                  ? "bg-ps-cyan/10 text-ps-cyan font-medium"
                  : "text-ps-text-secondary hover:text-ps-text"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Heat Map */}
      <Card>
        <HeatMapGrid rows={filteredRows} weekOffset={weekOffset} />
      </Card>
    </div>
  );
}
