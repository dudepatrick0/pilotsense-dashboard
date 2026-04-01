"use client";

import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { FatigueSnapshot, PilotFlight } from "@/types/firestore";
import { useAuth } from "@/context/AuthContext";
import { getWeekStart, getWeekEnd, isSameDay } from "@/utils/dateHelpers";

export interface PilotDayData {
  fatigueLevel: number;
  riskLevel: string;
  confidenceScore?: string;
  dataSourcesUsed: string[];
  sleepTotalHours?: number;
  pvtMedianMs?: number;
  hasSnapshot: boolean;
  hasFlight: boolean;
}

export interface PilotRowData {
  pilotId: string;
  pilotName: string;
  days: (PilotDayData | null)[]; // 7 days, Mon-Sun
}

export function useFatigueSnapshots(weekOffset: number = 0) {
  const { orgId } = useAuth();
  const [rows, setRows] = useState<PilotRowData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orgId) return;

    const refDate = new Date();
    refDate.setDate(refDate.getDate() + weekOffset * 7);
    const weekStart = getWeekStart(refDate);
    const weekEnd = getWeekEnd(refDate);

    // Listen to fatigue snapshots
    const snapshotQ = query(
      collection(db, "fatigueSnapshots"),
      where("organizationId", "==", orgId),
      where("date", ">=", Timestamp.fromDate(weekStart)),
      where("date", "<=", Timestamp.fromDate(weekEnd))
    );

    // Listen to flights for the same week
    const flightQ = query(
      collection(db, "pilotFlights"),
      where("organizationId", "==", orgId),
      where("departureDate", ">=", Timestamp.fromDate(weekStart)),
      where("departureDate", "<=", Timestamp.fromDate(weekEnd))
    );

    let snapshots: FatigueSnapshot[] = [];
    let flights: PilotFlight[] = [];
    let snapshotsReady = false;
    let flightsReady = false;

    function buildGrid() {
      if (!snapshotsReady || !flightsReady) return;

      // Group snapshots by pilotId
      const pilotMap = new Map<
        string,
        { snapshots: FatigueSnapshot[]; flights: PilotFlight[] }
      >();

      snapshots.forEach((s) => {
        if (!pilotMap.has(s.pilotId)) {
          pilotMap.set(s.pilotId, { snapshots: [], flights: [] });
        }
        pilotMap.get(s.pilotId)!.snapshots.push(s);
      });

      flights.forEach((f) => {
        if (!pilotMap.has(f.pilotId)) {
          pilotMap.set(f.pilotId, { snapshots: [], flights: [] });
        }
        pilotMap.get(f.pilotId)!.flights.push(f);
      });

      // Build week dates array (Mon-Sun)
      const weekDates: Date[] = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(weekStart);
        d.setDate(d.getDate() + i);
        weekDates.push(d);
      }

      const today = new Date();
      const result: PilotRowData[] = [];

      pilotMap.forEach((data, pilotId) => {
        const days: (PilotDayData | null)[] = weekDates.map((dayDate) => {
          // Future dates show as null
          if (dayDate > today) return null;

          const daySnapshot = data.snapshots.find((s) =>
            isSameDay(s.date.toDate(), dayDate)
          );

          const dayFlight = data.flights.some((f) =>
            isSameDay(f.departureDate.toDate(), dayDate)
          );

          if (!daySnapshot) {
            return dayFlight
              ? {
                  fatigueLevel: 0,
                  riskLevel: "Unknown",
                  dataSourcesUsed: [],
                  hasSnapshot: false,
                  hasFlight: true,
                }
              : null;
          }

          return {
            fatigueLevel: daySnapshot.fatigueLevel,
            riskLevel: daySnapshot.riskLevel,
            confidenceScore: daySnapshot.confidenceScore,
            dataSourcesUsed: daySnapshot.dataSourcesUsed || [],
            hasSnapshot: true,
            hasFlight: dayFlight,
          };
        });

        // Get pilot name from the first snapshot or flight
        const name =
          flights.find((f) => f.pilotId === pilotId)?.pilotName || pilotId;

        result.push({ pilotId, pilotName: name, days });
      });

      // Sort by pilot name
      result.sort((a, b) => a.pilotName.localeCompare(b.pilotName));

      setRows(result);
      setLoading(false);
    }

    const unsub1 = onSnapshot(snapshotQ, (snap) => {
      snapshots = snap.docs.map((d) => d.data() as FatigueSnapshot);
      snapshotsReady = true;
      buildGrid();
    });

    const unsub2 = onSnapshot(flightQ, (snap) => {
      flights = snap.docs.map(
        (d) => ({ id: d.id, ...d.data() } as PilotFlight)
      );
      flightsReady = true;
      buildGrid();
    });

    return () => {
      unsub1();
      unsub2();
    };
  }, [orgId, weekOffset]);

  return { rows, loading };
}
