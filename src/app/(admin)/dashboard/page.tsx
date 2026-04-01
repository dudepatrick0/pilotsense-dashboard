"use client";

import { useAuth } from "@/context/AuthContext";
import { useOrgPilots } from "@/hooks/useOrgPilots";
import { useTodayFlights } from "@/hooks/useTodayFlights";
import { useTodayCheckIns } from "@/hooks/useTodayCheckIns";
import { FlightBoard } from "@/components/dashboard/FlightBoard";
import { AlertsPanel } from "@/components/dashboard/AlertsPanel";
import { FleetReadinessSummary } from "@/components/dashboard/FleetReadinessSummary";
import { PageLoader } from "@/components/ui/Spinner";

export default function DashboardPage() {
  const { organization } = useAuth();
  const { pilots, loading: pilotsLoading } = useOrgPilots();
  const { flights, loading: flightsLoading } = useTodayFlights();
  const { checkIns, loading: checkInsLoading } = useTodayCheckIns();

  const loading = pilotsLoading || flightsLoading || checkInsLoading;

  if (loading) {
    return <PageLoader message="Loading dashboard..." />;
  }

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-ps-text">Operations Dashboard</h1>
        <p className="text-ps-text-secondary mt-1">{today}</p>
      </div>

      {/* Top Row: Summary + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2">
          <FleetReadinessSummary
            checkIns={checkIns}
            totalPilots={pilots.filter((p) => p.role === "pilot").length}
          />
        </div>
        <div>
          <AlertsPanel
            flights={flights}
            checkIns={checkIns}
            pilots={pilots}
          />
        </div>
      </div>

      {/* Flight Board */}
      <FlightBoard flights={flights} checkIns={checkIns} />
    </div>
  );
}
