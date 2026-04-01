"use client";

import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  Timestamp,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { OrgCheckIn, ReadinessBand } from "@/types/firestore";
import { useAuth } from "@/context/AuthContext";
import { getStartOfToday } from "@/utils/dateHelpers";

export interface PilotCheckInStatus {
  pilotId: string;
  pilotName: string;
  band: ReadinessBand;
  score?: number;
  submittedAt: Date;
}

export function useTodayCheckIns() {
  const { orgId } = useAuth();
  const [checkIns, setCheckIns] = useState<Map<string, PilotCheckInStatus>>(
    new Map()
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orgId) return;

    const todayStart = getStartOfToday();

    const q = query(
      collection(db, "organizations", orgId, "checkIns"),
      where("timestamp", ">=", Timestamp.fromDate(todayStart))
    );

    const unsub = onSnapshot(q, (snap) => {
      const map = new Map<string, PilotCheckInStatus>();

      snap.docs.forEach((d) => {
        const data = d.data() as OrgCheckIn;
        const existing = map.get(data.pilotId);
        const ts = data.timestamp?.toDate() || new Date();

        // Keep the latest check-in per pilot (deduplication)
        if (!existing || ts > existing.submittedAt) {
          map.set(data.pilotId, {
            pilotId: data.pilotId,
            pilotName: data.pilotName || "Unknown",
            band: (data.readinessBand as ReadinessBand) || "GREEN",
            score: data.readinessScore,
            submittedAt: ts,
          });
        }
      });

      setCheckIns(map);
      setLoading(false);
    });

    return () => unsub();
  }, [orgId]);

  return { checkIns, loading };
}
