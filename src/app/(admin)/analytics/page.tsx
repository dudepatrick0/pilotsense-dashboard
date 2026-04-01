"use client";

import { useFleetAnalytics } from "@/hooks/useFleetAnalytics";
import { FleetHealthMetrics } from "@/components/analytics/FleetHealthMetrics";
import { ReadinessTrendChart } from "@/components/analytics/ReadinessTrendChart";
import { FatigueScatterPlot } from "@/components/analytics/FatigueScatterPlot";
import { SafetyOutcomesCard } from "@/components/analytics/SafetyOutcomesCard";
import { CaseStudyFlags } from "@/components/analytics/CaseStudyFlags";
import { PageLoader } from "@/components/ui/Spinner";

export default function AnalyticsPage() {
  const { analytics, loading } = useFleetAnalytics();

  if (loading) {
    return <PageLoader message="Loading analytics..." />;
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-ps-text">Analytics</h1>
        <p className="text-ps-text-secondary mt-1">
          Fleet health metrics and safety outcomes
        </p>
      </div>

      {/* Fleet Health KPIs + Band Distribution */}
      <div className="mb-6">
        <FleetHealthMetrics analytics={analytics} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <ReadinessTrendChart data={analytics.readinessByDay} />
        <FatigueScatterPlot data={analytics.scatterPoints} />
      </div>

      {/* Safety + Case Studies Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SafetyOutcomesCard analytics={analytics} />
        <CaseStudyFlags insights={analytics.caseStudies} />
      </div>
    </div>
  );
}
