"use client";

import { PilotCheckInStatus } from "@/hooks/useTodayCheckIns";
import { Card, CardHeader } from "@/components/ui/Card";
import { BandBar } from "@/components/ui/BandBar";
import { ReadinessBand } from "@/types/firestore";

interface FleetReadinessSummaryProps {
  checkIns: Map<string, PilotCheckInStatus>;
  totalPilots: number;
}

export function FleetReadinessSummary({
  checkIns,
  totalPilots,
}: FleetReadinessSummaryProps) {
  let green = 0;
  let amber = 0;
  let red = 0;

  checkIns.forEach((ci) => {
    if (ci.band === "GREEN") green++;
    else if (ci.band === "AMBER+" || ci.band === "AMBER-") amber++;
    else if (ci.band === "RED") red++;
  });

  const checkedIn = checkIns.size;
  const notCheckedIn = totalPilots - checkedIn;

  // Compute average readiness score
  let totalScore = 0;
  let scoreCount = 0;
  checkIns.forEach((ci) => {
    if (ci.score != null) {
      totalScore += ci.score;
      scoreCount++;
    }
  });
  const avgScore = scoreCount > 0 ? totalScore / scoreCount : null;

  return (
    <Card>
      <CardHeader title="Fleet Readiness" subtitle="Today's check-in summary" />

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center p-4 rounded-xl bg-ps-bg/50">
          <p className="stat-value text-ps-cyan">{checkedIn}</p>
          <p className="text-xs text-ps-text-secondary mt-1">Checked In</p>
        </div>
        <div className="text-center p-4 rounded-xl bg-ps-bg/50">
          <p className="stat-value text-ps-text-secondary">{notCheckedIn}</p>
          <p className="text-xs text-ps-text-secondary mt-1">Pending</p>
        </div>
        <div className="text-center p-4 rounded-xl bg-ps-bg/50">
          <p className="stat-value text-ps-text">
            {avgScore != null ? avgScore.toFixed(1) : "—"}
          </p>
          <p className="text-xs text-ps-text-secondary mt-1">Avg Score</p>
        </div>
      </div>

      <BandBar green={green} amber={amber} red={red} />
    </Card>
  );
}
