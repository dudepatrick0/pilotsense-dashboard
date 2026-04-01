"use client";

import { PilotDayData } from "@/hooks/useFatigueSnapshots";
import { RiskPill } from "@/components/ui/StatusPill";
import { RiskLevel } from "@/types/firestore";

interface CellDetailModalProps {
  pilotName: string;
  dayLabel: string;
  data: PilotDayData;
  onClose: () => void;
}

export function CellDetailModal({
  pilotName,
  dayLabel,
  data,
  onClose,
}: CellDetailModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="glass-card-elevated p-6 w-full max-w-md relative z-10">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-lg font-semibold text-ps-text">{pilotName}</h3>
            <p className="text-sm text-ps-text-secondary">{dayLabel}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-ps-bg flex items-center justify-center hover:bg-ps-surface-hover transition-colors"
          >
            <svg className="w-4 h-4 text-ps-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          {/* Risk Level */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-ps-text-secondary">Risk Level</span>
            <RiskPill level={data.riskLevel as RiskLevel} size="sm" />
          </div>

          {/* Fatigue Level */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-ps-text-secondary">
              Fatigue Level
            </span>
            <span className="font-mono text-ps-text">
              {(data.fatigueLevel * 100).toFixed(0)}%
            </span>
          </div>

          {/* Confidence */}
          {data.confidenceScore && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-ps-text-secondary">Confidence</span>
              <span className="text-ps-text">{data.confidenceScore}</span>
            </div>
          )}

          {/* Sleep Hours */}
          {data.sleepTotalHours != null && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-ps-text-secondary">
                Sleep Hours
              </span>
              <span className="font-mono text-ps-text">
                {data.sleepTotalHours.toFixed(1)}h
              </span>
            </div>
          )}

          {/* PVT Median */}
          {data.pvtMedianMs != null && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-ps-text-secondary">PVT Median</span>
              <span className="font-mono text-ps-text">
                {data.pvtMedianMs}ms
              </span>
            </div>
          )}

          {/* Flight Scheduled */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-ps-text-secondary">
              Flight Scheduled
            </span>
            <span className="text-ps-text">
              {data.hasFlight ? "Yes" : "No"}
            </span>
          </div>

          {/* Data Sources */}
          {data.dataSourcesUsed.length > 0 && (
            <div>
              <span className="text-sm text-ps-text-secondary block mb-2">
                Data Sources
              </span>
              <div className="flex flex-wrap gap-1.5">
                {data.dataSourcesUsed.map((source, i) => (
                  <span
                    key={i}
                    className="px-2 py-1 text-xs rounded-md bg-ps-bg text-ps-text-secondary"
                  >
                    {source}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
