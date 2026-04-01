"use client";

import { Card } from "@/components/ui/Card";
import { BandBar } from "@/components/ui/BandBar";
import { FleetAnalytics } from "@/hooks/useFleetAnalytics";

interface FleetHealthMetricsProps {
  analytics: FleetAnalytics;
}

export function FleetHealthMetrics({ analytics }: FleetHealthMetricsProps) {
  const stats = [
    {
      label: "Avg Readiness",
      value: analytics.avgReadiness.toFixed(1),
      suffix: "/10",
      color: "text-ps-cyan",
    },
    {
      label: "Avg Sleep",
      value: analytics.avgSleepHours.toFixed(1),
      suffix: "h",
      color: "text-ps-teal",
    },
    {
      label: "Total Check-ins",
      value: analytics.totalCheckIns.toString(),
      suffix: "",
      color: "text-ps-text",
    },
    {
      label: "Prediction Accuracy",
      value: analytics.predictionAccuracy.toFixed(0),
      suffix: "%",
      color: "text-ps-green",
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <p className="text-xs text-ps-text-secondary uppercase tracking-wider mb-2">
              {stat.label}
            </p>
            <p className={`stat-value ${stat.color}`}>
              {stat.value}
              <span className="text-lg text-ps-text-secondary">
                {stat.suffix}
              </span>
            </p>
          </Card>
        ))}
      </div>

      {/* Band Distribution */}
      <Card>
        <p className="text-sm font-medium text-ps-text mb-3">
          Readiness Distribution (30 days)
        </p>
        <BandBar
          green={analytics.greenCount}
          amber={analytics.amberCount}
          red={analytics.redCount}
        />
      </Card>
    </div>
  );
}
