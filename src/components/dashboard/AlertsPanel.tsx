"use client";

import { PilotFlight, Membership } from "@/types/firestore";
import { PilotCheckInStatus } from "@/hooks/useTodayCheckIns";
import { Card, CardHeader } from "@/components/ui/Card";

interface AlertsPanelProps {
  flights: PilotFlight[];
  checkIns: Map<string, PilotCheckInStatus>;
  pilots: Membership[];
}

interface Alert {
  type: "missing_checkin" | "red_status" | "amber_status";
  pilotName: string;
  message: string;
}

export function AlertsPanel({ flights, checkIns, pilots }: AlertsPanelProps) {
  const alerts: Alert[] = [];

  // Find pilots flying today who haven't checked in
  const flyingPilotIds = new Set(flights.map((f) => f.pilotId));

  flyingPilotIds.forEach((pilotId) => {
    if (!checkIns.has(pilotId)) {
      const flight = flights.find((f) => f.pilotId === pilotId);
      alerts.push({
        type: "missing_checkin",
        pilotName: flight?.pilotName || "Unknown Pilot",
        message: "Flying today but has not checked in",
      });
    }
  });

  // Find RED status pilots
  checkIns.forEach((checkIn) => {
    if (checkIn.band === "RED") {
      alerts.push({
        type: "red_status",
        pilotName: checkIn.pilotName,
        message: `RED readiness (${checkIn.score?.toFixed(1) || "N/A"}/10)`,
      });
    }
  });

  // Find AMBER- status pilots who are flying
  checkIns.forEach((checkIn) => {
    if (checkIn.band === "AMBER-" && flyingPilotIds.has(checkIn.pilotId)) {
      alerts.push({
        type: "amber_status",
        pilotName: checkIn.pilotName,
        message: `AMBER- readiness and flying today`,
      });
    }
  });

  const iconMap = {
    missing_checkin: (
      <div className="w-8 h-8 rounded-lg bg-ps-amber/10 flex items-center justify-center flex-shrink-0">
        <svg className="w-4 h-4 text-ps-amber" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
      </div>
    ),
    red_status: (
      <div className="w-8 h-8 rounded-lg bg-ps-red/10 flex items-center justify-center flex-shrink-0">
        <svg className="w-4 h-4 text-ps-red" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
      </div>
    ),
    amber_status: (
      <div className="w-8 h-8 rounded-lg bg-ps-amber/10 flex items-center justify-center flex-shrink-0">
        <svg className="w-4 h-4 text-ps-amber" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
      </div>
    ),
  };

  return (
    <Card>
      <CardHeader
        title="Alerts"
        subtitle={
          alerts.length === 0
            ? "No issues detected"
            : `${alerts.length} alert${alerts.length !== 1 ? "s" : ""}`
        }
      />

      {alerts.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-12 h-12 rounded-full bg-ps-green/10 flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-ps-green" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-ps-text-secondary text-sm">All clear</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-3 rounded-xl bg-ps-bg/50"
            >
              {iconMap[alert.type]}
              <div>
                <p className="text-sm font-medium text-ps-text">
                  {alert.pilotName}
                </p>
                <p className="text-xs text-ps-text-secondary">
                  {alert.message}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
