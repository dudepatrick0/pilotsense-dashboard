"use client";

import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Membership } from "@/types/firestore";
import { useAuth } from "@/context/AuthContext";

export function useOrgPilots() {
  const { orgId } = useAuth();
  const [pilots, setPilots] = useState<Membership[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orgId) return;

    const q = query(
      collection(db, "memberships"),
      where("organizationId", "==", orgId),
      where("status", "==", "active")
    );

    const unsub = onSnapshot(q, (snap) => {
      const members = snap.docs.map(
        (d) => ({ id: d.id, ...d.data() } as Membership)
      );
      setPilots(members);
      setLoading(false);
    });

    return () => unsub();
  }, [orgId]);

  return { pilots, loading };
}
