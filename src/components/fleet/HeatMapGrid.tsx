"use client";

import { useState } from "react";
import { PilotRowData, PilotDayData } from "@/hooks/useFatigueSnapshots";
import { HeatMapCell } from "./HeatMapCell";
import { CellDetailModal } from "./CellDetailModal";
import { getWeekDayLabels, getWeekDates, formatShortDate } from "@/utils/dateHelpers";

interface HeatMapGridProps {
  rows: PilotRowData[];
  weekOffset: number;
}

interface SelectedCell {
  pilotName: string;
  dayLabel: string;
  data: PilotDayData;
}

export function HeatMapGrid({ rows, weekOffset }: HeatMapGridProps) {
  const [selectedCell, setSelectedCell] = useState<SelectedCell | null>(null);

  const dayLabels = getWeekDayLabels();
  const weekDates = getWeekDates(
    (() => {
      const d = new Date();
      d.setDate(d.getDate() + weekOffset * 7);
      return d;
    })()
  );

  if (rows.length === 0) {
    return (
      <div className="text-center py-16 text-ps-text-secondary">
        <svg className="w-16 h-16 mx-auto mb-4 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0112 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125" />
        </svg>
        <p className="text-lg font-medium">No fatigue data available</p>
        <p className="text-sm mt-1">
          Pilots will appear here once they start submitting check-ins
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <div className="min-w-[700px]">
          {/* Header Row */}
          <div className="grid grid-cols-[200px_repeat(7,1fr)] gap-2 mb-3">
            <div className="text-xs text-ps-text-secondary font-medium px-2">
              Pilot
            </div>
            {dayLabels.map((label, i) => (
              <div
                key={label}
                className="text-center text-xs text-ps-text-secondary font-medium"
              >
                <div>{label}</div>
                <div className="text-[10px] opacity-70">
                  {formatShortDate(weekDates[i])}
                </div>
              </div>
            ))}
          </div>

          {/* Data Rows */}
          {rows.map((row) => (
            <div
              key={row.pilotId}
              className="grid grid-cols-[200px_repeat(7,1fr)] gap-2 mb-2"
            >
              <div className="flex items-center px-2">
                <span className="text-sm font-medium text-ps-text truncate">
                  {row.pilotName}
                </span>
              </div>
              {row.days.map((dayData, dayIndex) => (
                <HeatMapCell
                  key={dayIndex}
                  data={dayData}
                  onClick={() => {
                    if (dayData?.hasSnapshot) {
                      setSelectedCell({
                        pilotName: row.pilotName,
                        dayLabel: `${dayLabels[dayIndex]}, ${formatShortDate(weekDates[dayIndex])}`,
                        data: dayData,
                      });
                    }
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 mt-6 text-xs text-ps-text-secondary">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-ps-green/30" />
          <span>Low / Moderate</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-ps-amber/30" />
          <span>Elevated</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-ps-red/30" />
          <span>High / Critical</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-ps-card-elevated" />
          <span>No Data</span>
        </div>
        <div className="flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 text-ps-text/60" fill="currentColor" viewBox="0 0 24 24">
            <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
          </svg>
          <span>Flight scheduled</span>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedCell && (
        <CellDetailModal
          pilotName={selectedCell.pilotName}
          dayLabel={selectedCell.dayLabel}
          data={selectedCell.data}
          onClose={() => setSelectedCell(null)}
        />
      )}
    </>
  );
}
