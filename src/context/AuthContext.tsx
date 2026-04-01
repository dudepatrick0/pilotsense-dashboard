"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { User, onAuthStateChanged } from "firebase/auth";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  limit,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { Membership, Organization } from "@/types/firestore";

interface AuthState {
  user: User | null;
  membership: Membership | null;
  organization: Organization | null;
  orgId: string | null;
  loading: boolean;
  accessDenied: boolean;
}

const AuthContext = createContext<AuthState>({
  user: null,
  membership: null,
  organization: null,
  orgId: null,
  loading: true,
  accessDenied: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    membership: null,
    organization: null,
    orgId: null,
    loading: true,
    accessDenied: false,
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setState({
          user: null,
          membership: null,
          organization: null,
          orgId: null,
          loading: false,
          accessDenied: false,
        });
        return;
      }

      try {
        // Query memberships for this user with organization_admin role
        const q = query(
          collection(db, "memberships"),
          where("userId", "==", user.uid),
          where("role", "==", "organization_admin"),
          where("status", "==", "active"),
          limit(1)
        );
        const snap = await getDocs(q);

        if (snap.empty) {
          setState({
            user,
            membership: null,
            organization: null,
            orgId: null,
            loading: false,
            accessDenied: true,
          });
          return;
        }

        const membershipData = {
          id: snap.docs[0].id,
          ...snap.docs[0].data(),
        } as Membership;

        // Fetch the organization document
        const orgDoc = await getDoc(
          doc(db, "organizations", membershipData.organizationId)
        );
        const orgData = orgDoc.exists()
          ? ({ id: orgDoc.id, ...orgDoc.data() } as Organization)
          : null;

        setState({
          user,
          membership: membershipData,
          organization: orgData,
          orgId: membershipData.organizationId,
          loading: false,
          accessDenied: false,
        });
      } catch (error) {
        console.error("Error fetching admin membership:", error);
        setState({
          user,
          membership: null,
          organization: null,
          orgId: null,
          loading: false,
          accessDenied: true,
        });
      }
    });

    return () => unsubscribe();
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
