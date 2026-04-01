"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Home() {
  const { user, loading, accessDenied } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (user && !accessDenied) {
      router.replace("/dashboard");
    } else {
      router.replace("/login");
    }
  }, [user, loading, accessDenied, router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-ps-cyan border-t-transparent rounded-full animate-spin" />
        <p className="text-ps-text-secondary text-sm">Loading...</p>
      </div>
    </div>
  );
}
