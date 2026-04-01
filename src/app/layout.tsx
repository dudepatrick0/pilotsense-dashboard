import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "PilotSense Dashboard",
  description: "Fleet fatigue management dashboard for aviation organizations",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-ps-bg">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
