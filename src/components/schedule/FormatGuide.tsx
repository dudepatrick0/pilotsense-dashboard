"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import clsx from "clsx";

export function FormatGuide() {
  const [open, setOpen] = useState(false);

  return (
    <Card className="mt-6">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full text-left"
      >
        <div>
          <h3 className="text-sm font-semibold text-ps-text">
            CSV Format Guide
          </h3>
          <p className="text-xs text-ps-text-secondary mt-0.5">
            Supported column layouts for schedule uploads
          </p>
        </div>
        <svg
          className={clsx(
            "w-5 h-5 text-ps-text-secondary transition-transform",
            open && "rotate-180"
          )}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {open && (
        <div className="mt-4 space-y-6">
          {/* Format A */}
          <div>
            <h4 className="text-sm font-medium text-ps-cyan mb-2">
              Format A — Flight Schools
            </h4>
            <div className="bg-ps-bg rounded-xl p-4 font-mono text-xs text-ps-text-secondary overflow-x-auto">
              <p className="text-ps-text/70 mb-1">Headers:</p>
              <p>
                pilot_name, pilot_email, flight_date, departure_time,
                departure_airport, arrival_airport, estimated_duration_hours,
                flight_type
              </p>
              <p className="text-ps-text/70 mt-3 mb-1">Example:</p>
              <p>
                John Smith, john@school.com, 2026-03-15, 09:00, KJFK, KLGA,
                1.5, dual
              </p>
            </div>
          </div>

          {/* Format B */}
          <div>
            <h4 className="text-sm font-medium text-ps-cyan mb-2">
              Format B — Airlines
            </h4>
            <div className="bg-ps-bg rounded-xl p-4 font-mono text-xs text-ps-text-secondary overflow-x-auto">
              <p className="text-ps-text/70 mb-1">Headers:</p>
              <p>
                pairing_id, pilot_id, duty_start, duty_end, leg_1_dep,
                leg_1_arr, leg_1_depart_time, leg_1_arrive_time,
                rest_before_hours, leg_2_dep, leg_2_arr, ...
              </p>
              <p className="text-ps-text/70 mt-3 mb-1">Example:</p>
              <p>
                P1234, EMP001, 2026-03-15, 2026-03-15, JFK, ORD, 06:00,
                09:30, 12.0, ORD, LAX, 11:00, 13:30
              </p>
            </div>
          </div>

          <div className="text-xs text-ps-text-secondary/70">
            <p>
              Date formats supported: YYYY-MM-DD, MM/DD/YYYY, YYYY/MM/DD.
              Time formats: HH:MM (24h), HHmm, h:mm AM/PM.
            </p>
          </div>
        </div>
      )}
    </Card>
  );
}
