"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Sidebar } from "@/components/layout/Sidebar";
import { PageLoader } from "@/components/ui/Spinner";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, accessDenied } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || accessDenied)) {
      router.replace("/login");
    }
  }, [user, loading, accessDenied, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <PageLoader message="Authenticating..." />
      </div>
    );
  }

  if (!user || accessDenied) {
    return null;
  }

  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="ml-64 p-8">{children}</main>
    </div>
  );
}
