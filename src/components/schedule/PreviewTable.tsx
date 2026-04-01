"use client";

import { ParsedScheduleEntry } from "@/types/csv";
import { Card, CardHeader } from "@/components/ui/Card";
import { PilotMatchBadge } from "./PilotMatchBadge";
import { formatTime, formatShortDate } from "@/utils/dateHelpers";

interface PreviewTableProps {
  entries: ParsedScheduleEntry[];
  errors: string[];
  format: string;
}

export function PreviewTable({ entries, errors, format }: PreviewTableProps) {
  return (
    <Card>
      <CardHeader
        title="Preview"
        subtitle={`${entries.length} entries parsed (${format === "airline" ? "Airline" : "Flight School"} format)`}
      />

      {errors.length > 0 && (
        <div className="mb-4 p-3 rounded-xl bg-ps-red/10 border border-ps-red/20">
          <p className="text-sm font-medium text-ps-red mb-1">
            {errors.length} parsing error{errors.length !== 1 ? "s" : ""}:
          </p>
          <ul className="text-xs text-ps-red/80 space-y-0.5">
            {errors.slice(0, 5).map((err, i) => (
              <li key={i}>{err}</li>
            ))}
            {errors.length > 5 && (
              <li>...and {errors.length - 5} more errors</li>
            )}
          </ul>
        </div>
      )}

      {entries.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-ps-text-secondary text-xs uppercase tracking-wider">
                <th className="text-left pb-3 font-medium">Pilot</th>
                <th className="text-left pb-3 font-medium">Match</th>
                <th className="text-left pb-3 font-medium">Date</th>
                <th className="text-left pb-3 font-medium">Time</th>
                <th className="text-left pb-3 font-medium">Route</th>
                <th className="text-left pb-3 font-medium">Duration</th>
                {format === "airline" && (
                  <th className="text-left pb-3 font-medium">Leg</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-ps-border">
              {entries.map((entry, i) => (
                <tr key={i} className="hover:bg-ps-surface-hover/50 transition-colors">
                  <td className="py-3 pr-4">
                    <span className="text-sm text-ps-text">
                      {entry.pilotIdentifier}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <PilotMatchBadge
                      confidence={entry.matchConfidence}
                      pilotName={entry.matchedPilotName}
                    />
                  </td>
                  <td className="py-3 pr-4">
                    <span className="text-sm font-mono text-ps-text-secondary">
                      {formatShortDate(entry.flightDate)}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="text-sm font-mono text-ps-text-secondary">
                      {formatTime(entry.departureTime)}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="text-sm font-mono">
                      {entry.departureAirport}
                      <span className="text-ps-text-secondary mx-1">→</span>
                      {entry.arrivalAirport}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="text-sm font-mono text-ps-text-secondary">
                      {entry.estimatedDurationHours.toFixed(1)}h
                    </span>
                  </td>
                  {format === "airline" && (
                    <td className="py-3">
                      <span className="text-sm text-ps-text-secondary">
                        {entry.legNumber}
                      </span>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
