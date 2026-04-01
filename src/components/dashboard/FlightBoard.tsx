"use client";

import { PilotFlight } from "@/types/firestore";
import { PilotCheckInStatus } from "@/hooks/useTodayCheckIns";
import { Card, CardHeader } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { formatTime } from "@/utils/dateHelpers";

interface FlightBoardProps {
  flights: PilotFlight[];
  checkIns: Map<string, PilotCheckInStatus>;
}

export function FlightBoard({ flights, checkIns }: FlightBoardProps) {
  return (
    <Card>
      <CardHeader
        title="Today's Flight Board"
        subtitle={`${flights.length} flight${flights.length !== 1 ? "s" : ""} scheduled`}
      />

      {flights.length === 0 ? (
        <div className="text-center py-12 text-ps-text-secondary">
          <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
          </svg>
          <p>No flights scheduled today</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-ps-text-secondary text-xs uppercase tracking-wider">
                <th className="text-left pb-3 font-medium">Pilot</th>
                <th className="text-left pb-3 font-medium">Flight</th>
                <th className="text-left pb-3 font-medium">Route</th>
                <th className="text-left pb-3 font-medium">Departure</th>
                <th className="text-left pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ps-border">
              {flights.map((flight, i) => {
                const checkIn = checkIns.get(flight.pilotId);
                const depTime = flight.departureTime?.toDate();

                return (
                  <tr
                    key={flight.id || i}
                    className="hover:bg-ps-surface-hover/50 transition-colors"
                  >
                    <td className="py-3 pr-4">
                      <span className="font-medium text-ps-text">
                        {flight.pilotName || "Unknown"}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="font-mono text-sm text-ps-text-secondary">
                        {flight.flightNumber || "—"}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="font-mono text-sm">
                        {flight.departureAirport}
                        <span className="text-ps-text-secondary mx-1">→</span>
                        {flight.arrivalAirport}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="font-mono text-sm text-ps-text-secondary">
                        {depTime ? formatTime(depTime) : "—"}
                      </span>
                    </td>
                    <td className="py-3">
                      {checkIn ? (
                        <StatusPill band={checkIn.band} size="sm" />
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full bg-ps-card-elevated text-ps-text-secondary">
                          Not checked in
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
