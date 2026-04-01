"use client";

import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  getDocs,
  Timestamp,
  orderBy,
  limit,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import {
  OrgCheckIn,
  OrgSurvey,
  OrgInsight,
  FlightOutcome,
  ReadinessBand,
} from "@/types/firestore";
import { daysAgo } from "@/utils/dateHelpers";

export interface FleetAnalytics {
  // Fleet Health (30 days)
  totalCheckIns: number;
  avgReadiness: number;
  avgSleepHours: number;
  greenCount: number;
  amberCount: number;
  redCount: number;

  // Readiness by day of week
  readinessByDay: { day: string; avg: number; count: number }[];

  // Safety Outcomes (90 days)
  debriefCount: number;
  incidentCount: number;
  completionRate: number;

  // Scatter data
  scatterPoints: { fatigueScore: number; qualityRating: number }[];

  // Case Study Flags
  caseStudies: OrgInsight[];

  // Survey metrics
  predictionAccuracy: number;
  safetyActionsCount: number;
}

const EMPTY_ANALYTICS: FleetAnalytics = {
  totalCheckIns: 0,
  avgReadiness: 0,
  avgSleepHours: 0,
  greenCount: 0,
  amberCount: 0,
  redCount: 0,
  readinessByDay: [],
  debriefCount: 0,
  incidentCount: 0,
  completionRate: 0,
  scatterPoints: [],
  caseStudies: [],
  predictionAccuracy: 0,
  safetyActionsCount: 0,
};

export function useFleetAnalytics() {
  const { orgId } = useAuth();
  const [analytics, setAnalytics] = useState<FleetAnalytics>(EMPTY_ANALYTICS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orgId) return;

    async function fetchAnalytics() {
      try {
        const cutoff30 = Timestamp.fromDate(daysAgo(30));
        const cutoff90 = Timestamp.fromDate(daysAgo(90));

        // 1. Check-ins (30 days)
        const checkInsQ = query(
          collection(db, "organizations", orgId!, "checkIns"),
          where("timestamp", ">=", cutoff30),
          limit(500)
        );
        const checkInsSnap = await getDocs(checkInsQ);
        const checkIns = checkInsSnap.docs.map(
          (d) => d.data() as OrgCheckIn
        );

        // 2. Surveys (30 days)
        const surveysQ = query(
          collection(db, "organizations", orgId!, "surveys"),
          where("timestamp", ">=", cutoff30),
          limit(200)
        );
        const surveysSnap = await getDocs(surveysQ);
        const surveys = surveysSnap.docs.map((d) => d.data() as OrgSurvey);

        // 3. Insights
        const insightsQ = query(
          collection(db, "organizations", orgId!, "insights"),
          limit(20)
        );
        const insightsSnap = await getDocs(insightsQ);
        const insights = insightsSnap.docs.map(
          (d) => ({ id: d.id, ...d.data() } as OrgInsight)
        );
        // Sort by severity desc
        insights.sort((a, b) => (b.severity || 0) - (a.severity || 0));

        // 4. Flight Outcomes (90 days)
        const outcomesQ = query(
          collection(db, "flightOutcomes"),
          where("organizationId", "==", orgId),
          where("logbookEntryDate", ">=", cutoff90),
          limit(500)
        );
        const outcomesSnap = await getDocs(outcomesQ);
        const outcomes = outcomesSnap.docs.map(
          (d) => ({ id: d.id, ...d.data() } as FlightOutcome)
        );

        // ─── Compute Fleet Health ──────────────────────────
        let totalReadiness = 0;
        let readinessCount = 0;
        let totalSleep = 0;
        let sleepCount = 0;
        let green = 0;
        let amber = 0;
        let red = 0;

        // Day-of-week buckets (0=Sun, 1=Mon, ..., 6=Sat)
        const dayBuckets: { total: number; count: number }[] = Array.from(
          { length: 7 },
          () => ({ total: 0, count: 0 })
        );

        checkIns.forEach((ci) => {
          if (ci.readinessScore != null) {
            totalReadiness += ci.readinessScore;
            readinessCount++;

            // Day of week
            const ts = ci.timestamp?.toDate();
            if (ts) {
              const dow = ts.getDay();
              dayBuckets[dow].total += ci.readinessScore;
              dayBuckets[dow].count++;
            }
          }

          if (ci.sleepTotalHours != null) {
            totalSleep += ci.sleepTotalHours;
            sleepCount++;
          }

          const band = ci.readinessBand as ReadinessBand;
          if (band === "GREEN") green++;
          else if (band === "AMBER+" || band === "AMBER-") amber++;
          else if (band === "RED") red++;
        });

        const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        // Reorder to Mon-Sun
        const readinessByDay = [1, 2, 3, 4, 5, 6, 0].map((i) => ({
          day: dayNames[i],
          avg: dayBuckets[i].count > 0
            ? dayBuckets[i].total / dayBuckets[i].count
            : 0,
          count: dayBuckets[i].count,
        }));

        // ─── Compute Safety Outcomes ──────────────────────
        const incidentCount = outcomes.filter(
          (o) => o.qualityRating === "Incident"
        ).length;

        // Quality rating to number
        const ratingMap: Record<string, number> = {
          Excellent: 4,
          Normal: 3,
          "Off Day": 2,
          Incident: 1,
        };

        const scatterPoints = outcomes
          .filter((o) => o.fatigueScoreAtDeparture != null)
          .map((o) => ({
            fatigueScore: o.fatigueScoreAtDeparture!,
            qualityRating: ratingMap[o.qualityRating] || 0,
          }));

        // ─── Compute Survey Metrics ──────────────────────
        const accurateCount = surveys.filter(
          (s) => s.predictionAccuracy === "About Right"
        ).length;
        const predictionAccuracy =
          surveys.length > 0 ? (accurateCount / surveys.length) * 100 : 0;

        const safetyActionsCount = surveys.filter(
          (s) =>
            s.safetyActionTaken &&
            s.safetyActionTaken !== "None" &&
            s.safetyActionTaken !== "N/A"
        ).length;

        setAnalytics({
          totalCheckIns: checkIns.length,
          avgReadiness:
            readinessCount > 0 ? totalReadiness / readinessCount : 0,
          avgSleepHours: sleepCount > 0 ? totalSleep / sleepCount : 0,
          greenCount: green,
          amberCount: amber,
          redCount: red,
          readinessByDay,
          debriefCount: outcomes.length,
          incidentCount,
          completionRate: 0, // Would need total flights to compute
          scatterPoints,
          caseStudies: insights,
          predictionAccuracy,
          safetyActionsCount,
        });
      } catch (error) {
        console.error("Error fetching analytics:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, [orgId]);

  return { analytics, loading };
}
