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
import { PilotFlight } from "@/types/firestore";
import { useAuth } from "@/context/AuthContext";
import { getStartOfToday } from "@/utils/dateHelpers";

export function useTodayFlights() {
  const { orgId } = useAuth();
  const [flights, setFlights] = useState<PilotFlight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orgId) return;

    const todayStart = getStartOfToday();
    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setDate(tomorrowStart.getDate() + 1);

    const q = query(
      collection(db, "pilotFlights"),
      where("organizationId", "==", orgId),
      where("departureDate", ">=", Timestamp.fromDate(todayStart)),
      where("departureDate", "<", Timestamp.fromDate(tomorrowStart))
    );

    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(
        (d) => ({ id: d.id, ...d.data() } as PilotFlight)
      );
      // Sort by departure time
      data.sort((a, b) => {
        const aTime = a.departureTime?.toMillis() || 0;
        const bTime = b.departureTime?.toMillis() || 0;
        return aTime - bTime;
      });
      setFlights(data);
      setLoading(false);
    });

    return () => unsub();
  }, [orgId]);

  return { flights, loading };
}
