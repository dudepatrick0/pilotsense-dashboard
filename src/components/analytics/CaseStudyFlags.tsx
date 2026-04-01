"use client";

import { OrgInsight } from "@/types/firestore";
import { Card, CardHeader } from "@/components/ui/Card";

interface CaseStudyFlagsProps {
  insights: OrgInsight[];
}

function getSeverityDots(severity: number) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <div
          key={i}
          className={`w-1.5 h-1.5 rounded-full ${
            i < severity ? "bg-ps-red" : "bg-ps-card-elevated"
          }`}
        />
      ))}
    </div>
  );
}

function getCaseStudyLabel(type: string): string {
  const labels: Record<string, string> = {
    low_readiness_admitted_struggle: "Low Readiness",
    green_prediction_bad_outcome: "Prediction Miss",
    high_fatigue_still_flew: "High Fatigue Flight",
    safety_action_taken: "Safety Action",
    countermeasure_success: "Countermeasure Success",
    repeated_low_readiness: "Repeated Low Readiness",
    night_flight_high_fatigue: "Night Flight Fatigue",
    long_duty_day_fatigue_spike: "Long Duty Day",
  };
  return labels[type] || type;
}

function getCaseStudyColor(type: string): string {
  if (type.includes("safety") || type.includes("success")) {
    return "text-ps-green bg-ps-green/10";
  }
  if (type.includes("high") || type.includes("low_readiness") || type.includes("repeated")) {
    return "text-ps-red bg-ps-red/10";
  }
  return "text-ps-amber bg-ps-amber/10";
}

export function CaseStudyFlags({ insights }: CaseStudyFlagsProps) {
  if (insights.length === 0) {
    return (
      <Card>
        <CardHeader title="Fatigue Insights" subtitle="Flagged patterns" />
        <div className="text-center py-8 text-ps-text-secondary text-sm">
          No insights flagged yet
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader
        title="Fatigue Insights"
        subtitle={`${insights.length} flagged pattern${insights.length !== 1 ? "s" : ""}`}
      />

      <div className="space-y-3">
        {insights.slice(0, 10).map((insight, i) => (
          <div
            key={insight.id || i}
            className="p-4 rounded-xl bg-ps-bg/50 hover:bg-ps-surface-hover/30 transition-colors"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <span
                  className={`px-2 py-0.5 text-xs font-medium rounded-full ${getCaseStudyColor(
                    insight.caseStudyType
                  )}`}
                >
                  {getCaseStudyLabel(insight.caseStudyType)}
                </span>
                {insight.pilotName && (
                  <span className="text-sm text-ps-text-secondary">
                    {insight.pilotName}
                  </span>
                )}
              </div>
              {getSeverityDots(insight.severity)}
            </div>
            <p className="text-sm font-medium text-ps-text mb-1">
              {insight.headline}
            </p>
            <p className="text-xs text-ps-text-secondary line-clamp-2">
              {insight.detail}
            </p>
            {insight.readinessScore != null && (
              <p className="text-xs text-ps-text-secondary mt-1">
                Readiness: {insight.readinessScore.toFixed(1)}/10
              </p>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
