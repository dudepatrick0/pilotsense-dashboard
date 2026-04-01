"use client";

import { useState, useCallback } from "react";
import {
  collection,
  writeBatch,
  doc,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useOrgPilots } from "@/hooks/useOrgPilots";
import { parseScheduleCSV } from "@/utils/csvParser";
import { fuzzyMatchPilot } from "@/utils/fuzzyMatch";
import { CSVUploader } from "@/components/schedule/CSVUploader";
import { PreviewTable } from "@/components/schedule/PreviewTable";
import { FormatGuide } from "@/components/schedule/FormatGuide";
import { Card, CardHeader } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import { ParsedScheduleEntry, CSVParseResult } from "@/types/csv";
import { formatISO } from "@/utils/dateHelpers";

export default function SchedulePage() {
  const { orgId, user } = useAuth();
  const { pilots } = useOrgPilots();
  const [parseResult, setParseResult] = useState<CSVParseResult | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{
    success: number;
    failed: number;
  } | null>(null);
  const [fileName, setFileName] = useState<string>("");

  const handleFileLoaded = useCallback(
    (content: string, filename: string) => {
      setFileName(filename);
      setUploadResult(null);

      const result = parseScheduleCSV(content);

      // Run fuzzy matching against org pilots
      result.entries = result.entries.map((entry) => {
        const match = fuzzyMatchPilot(
          entry.pilotIdentifier,
          entry.pilotEmail,
          pilots
        );
        if (match) {
          return {
            ...entry,
            matchedPilotId: match.membership.userId,
            matchedPilotName: match.membership.pilotName || undefined,
            matchConfidence: match.confidence,
          };
        }
        return entry;
      });

      setParseResult(result);
    },
    [pilots]
  );

  const handleUpload = useCallback(async () => {
    if (!parseResult || !orgId || !user) return;

    setUploading(true);
    let success = 0;
    let failed = 0;

    try {
      // Batch write in chunks of 500 (Firestore limit)
      const entries = parseResult.entries.filter(
        (e) => e.matchConfidence !== "unmatched"
      );

      for (let i = 0; i < entries.length; i += 450) {
        const chunk = entries.slice(i, i + 450);
        const batch = writeBatch(db);

        chunk.forEach((entry) => {
          const pilotId = entry.matchedPilotId || "unknown";
          const dateStr = formatISO(entry.flightDate);
          const docId = `flight_${dateStr}_${entry.departureAirport}-${entry.arrivalAirport}_${pilotId.substring(0, 8)}`;

          const docRef = doc(collection(db, "pilotFlights"), docId);

          batch.set(docRef, {
            pilotId,
            organizationId: orgId,
            pilotName: entry.matchedPilotName || entry.pilotIdentifier,
            flightNumber: entry.pairingId || "",
            departureAirport: entry.departureAirport,
            arrivalAirport: entry.arrivalAirport,
            departureDate: Timestamp.fromDate(entry.flightDate),
            departureTime: Timestamp.fromDate(entry.departureTime),
            arrivalTime: Timestamp.fromDate(entry.arrivalTime),
            aircraftCategory: "",
            crewConfiguration: "",
            estimatedDurationHours: entry.estimatedDurationHours,
            flightType: entry.flightType || "",
            uploadedBy: user.uid,
            uploadedAt: Timestamp.now(),
          });
        });

        await batch.commit();
        success += chunk.length;
      }
    } catch (error) {
      console.error("Upload error:", error);
      failed = parseResult.entries.length - success;
    }

    setUploading(false);
    setUploadResult({ success, failed });
  }, [parseResult, orgId, user]);

  const matchedCount = parseResult?.entries.filter(
    (e) => e.matchConfidence !== "unmatched"
  ).length || 0;

  const unmatchedCount = parseResult?.entries.filter(
    (e) => e.matchConfidence === "unmatched"
  ).length || 0;

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-ps-text">Schedule Management</h1>
        <p className="text-ps-text-secondary mt-1">
          Upload flight schedules via CSV for fatigue tracking
        </p>
      </div>

      {/* Upload or Result */}
      {!parseResult ? (
        <CSVUploader onFileLoaded={handleFileLoaded} />
      ) : (
        <div>
          {/* Summary Bar */}
          <Card className="mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <svg className="w-4 h-4 text-ps-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                  <span className="text-ps-text font-medium">{fileName}</span>
                </div>
                <span className="text-xs text-ps-text-secondary">
                  {parseResult.totalRows} rows
                </span>
                <span className="text-xs text-ps-green">
                  {matchedCount} matched
                </span>
                {unmatchedCount > 0 && (
                  <span className="text-xs text-ps-red">
                    {unmatchedCount} unmatched
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setParseResult(null);
                    setUploadResult(null);
                  }}
                  className="btn-secondary text-sm py-2"
                >
                  Clear
                </button>
                <button
                  onClick={handleUpload}
                  disabled={uploading || matchedCount === 0}
                  className="btn-primary text-sm py-2 flex items-center gap-2"
                >
                  {uploading ? (
                    <>
                      <Spinner size="sm" />
                      Uploading...
                    </>
                  ) : (
                    <>Upload {matchedCount} Flights</>
                  )}
                </button>
              </div>
            </div>
          </Card>

          {/* Upload Result */}
          {uploadResult && (
            <div className="mb-6">
              <Card
                className={
                  uploadResult.failed > 0
                    ? "border-ps-amber/30"
                    : "border-ps-green/30"
                }
              >
                <div className="flex items-center gap-3">
                  {uploadResult.failed === 0 ? (
                    <div className="w-10 h-10 rounded-full bg-ps-green/10 flex items-center justify-center">
                      <svg className="w-5 h-5 text-ps-green" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-ps-amber/10 flex items-center justify-center">
                      <svg className="w-5 h-5 text-ps-amber" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                      </svg>
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-ps-text">
                      {uploadResult.success} flight
                      {uploadResult.success !== 1 ? "s" : ""} uploaded
                      successfully
                    </p>
                    {uploadResult.failed > 0 && (
                      <p className="text-xs text-ps-amber">
                        {uploadResult.failed} failed
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* Preview Table */}
          <PreviewTable
            entries={parseResult.entries}
            errors={parseResult.errors}
            format={parseResult.format}
          />
        </div>
      )}

      {/* Format Guide */}
      <FormatGuide />
    </div>
  );
}
