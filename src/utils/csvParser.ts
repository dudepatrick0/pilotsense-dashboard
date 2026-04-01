import {
  ParsedScheduleEntry,
  CSVParseResult,
  ScheduleFormat,
} from "@/types/csv";

/**
 * Parse a CSV string into schedule entries.
 * Auto-detects Format A (flight school) vs Format B (airline).
 * Ported from ScheduleImporter.swift.
 */
export function parseScheduleCSV(csvText: string): CSVParseResult {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    return { format: "flight_school", entries: [], errors: ["CSV file is empty or has no data rows."], totalRows: 0 };
  }

  const headerLine = lines[0].toLowerCase();
  const headers = parseCSVLine(lines[0]).map((h) => h.trim().toLowerCase());
  const format = detectFormat(headers, headerLine);
  const entries: ParsedScheduleEntry[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    try {
      const fields = parseCSVLine(lines[i]);
      if (format === "flight_school") {
        const entry = parseFormatA(headers, fields, i + 1);
        if (entry) entries.push(entry);
      } else {
        const legs = parseFormatB(headers, fields, i + 1);
        entries.push(...legs);
      }
    } catch (err) {
      errors.push(`Row ${i + 1}: ${(err as Error).message}`);
    }
  }

  return { format, entries, errors, totalRows: lines.length - 1 };
}

function detectFormat(headers: string[], headerLine: string): ScheduleFormat {
  if (
    headerLine.includes("pairing_id") ||
    headerLine.includes("pilot_id") ||
    headerLine.includes("leg_1_dep") ||
    headerLine.includes("duty_start")
  ) {
    return "airline";
  }
  return "flight_school";
}

// ─── Format A: Flight School ──────────────────────────────────
function parseFormatA(
  headers: string[],
  fields: string[],
  rowNum: number
): ParsedScheduleEntry | null {
  const get = (name: string) => {
    const idx = headers.indexOf(name);
    return idx >= 0 && idx < fields.length ? fields[idx].trim() : "";
  };

  const pilotName = get("pilot_name");
  const pilotEmail = get("pilot_email") || undefined;
  const flightDateStr = get("flight_date");
  const departureTimeStr = get("departure_time");
  const depAirport = get("departure_airport").toUpperCase();
  const arrAirport = get("arrival_airport").toUpperCase();
  const durationStr = get("estimated_duration_hours");
  const flightType = get("flight_type") || undefined;

  if (!pilotName || !flightDateStr || !depAirport || !arrAirport) {
    throw new Error("Missing required fields (pilot_name, flight_date, airports).");
  }

  const flightDate = parseDate(flightDateStr);
  if (!flightDate) throw new Error(`Invalid date: ${flightDateStr}`);

  const departureTime = parseDatetime(flightDateStr, departureTimeStr) || flightDate;
  const duration = parseFloat(durationStr) || 1.5;
  const arrivalTime = new Date(departureTime.getTime() + duration * 3600000);

  return {
    pilotIdentifier: pilotName,
    pilotEmail,
    flightDate,
    departureTime,
    arrivalTime,
    departureAirport: depAirport,
    arrivalAirport: arrAirport,
    estimatedDurationHours: duration,
    flightType,
    legNumber: 1,
    matchConfidence: "unmatched",
    warnings: [],
  };
}

// ─── Format B: Airline ────────────────────────────────────────
function parseFormatB(
  headers: string[],
  fields: string[],
  rowNum: number
): ParsedScheduleEntry[] {
  const get = (name: string) => {
    const idx = headers.indexOf(name);
    return idx >= 0 && idx < fields.length ? fields[idx].trim() : "";
  };

  const pairingId = get("pairing_id");
  const pilotId = get("pilot_id");
  const dutyStartStr = get("duty_start");
  const dutyEndStr = get("duty_end");
  const restBefore = parseFloat(get("rest_before_hours")) || undefined;
  const dutyStart = parseDate(dutyStartStr) || undefined;
  const dutyEnd = parseDate(dutyEndStr) || undefined;

  const legs: ParsedScheduleEntry[] = [];

  for (let leg = 1; leg <= 6; leg++) {
    const dep = get(`leg_${leg}_dep`).toUpperCase();
    const arr = get(`leg_${leg}_arr`).toUpperCase();
    const depTime = get(`leg_${leg}_depart_time`);
    const arrTime = get(`leg_${leg}_arrive_time`);

    if (!dep || !arr) break;

    const depDate = parseDatetime(dutyStartStr, depTime) || dutyStart || new Date();
    const arrDate = parseDatetime(dutyStartStr, arrTime) || new Date(depDate.getTime() + 5400000);
    const duration = (arrDate.getTime() - depDate.getTime()) / 3600000;

    legs.push({
      pilotIdentifier: pilotId || pairingId,
      flightDate: depDate,
      departureTime: depDate,
      arrivalTime: arrDate,
      departureAirport: dep,
      arrivalAirport: arr,
      estimatedDurationHours: Math.max(duration, 0.5),
      pairingId: pairingId || undefined,
      legNumber: leg,
      dutyStart,
      dutyEnd,
      restBeforeHours: restBefore,
      matchConfidence: "unmatched",
      warnings: [],
    });
  }

  if (legs.length === 0) {
    throw new Error("No valid legs found in airline format row.");
  }

  return legs;
}

// ─── Date Parsing ─────────────────────────────────────────────

const DATE_FORMATS = [
  /^(\d{4})-(\d{2})-(\d{2})$/,           // yyyy-MM-dd
  /^(\d{2})\/(\d{2})\/(\d{4})$/,          // MM/dd/yyyy
  /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/,      // M/d/yyyy
  /^(\d{4})\/(\d{2})\/(\d{2})$/,          // yyyy/MM/dd
];

function parseDate(str: string): Date | null {
  if (!str) return null;
  const trimmed = str.trim();

  // Try ISO first
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return new Date(parseInt(isoMatch[1]), parseInt(isoMatch[2]) - 1, parseInt(isoMatch[3]));
  }

  // MM/dd/yyyy or M/d/yyyy
  const usMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (usMatch) {
    return new Date(parseInt(usMatch[3]), parseInt(usMatch[1]) - 1, parseInt(usMatch[2]));
  }

  // yyyy/MM/dd
  const jpMatch = trimmed.match(/^(\d{4})\/(\d{2})\/(\d{2})$/);
  if (jpMatch) {
    return new Date(parseInt(jpMatch[1]), parseInt(jpMatch[2]) - 1, parseInt(jpMatch[3]));
  }

  // Fallback to JS Date parse
  const d = new Date(trimmed);
  return isNaN(d.getTime()) ? null : d;
}

function parseTime(str: string): { hours: number; minutes: number } | null {
  if (!str) return null;
  const trimmed = str.trim();

  // HH:mm or H:mm
  const match24 = trimmed.match(/^(\d{1,2}):(\d{2})$/);
  if (match24) {
    return { hours: parseInt(match24[1]), minutes: parseInt(match24[2]) };
  }

  // HHmm
  const match4digit = trimmed.match(/^(\d{2})(\d{2})$/);
  if (match4digit) {
    return { hours: parseInt(match4digit[1]), minutes: parseInt(match4digit[2]) };
  }

  // h:mm AM/PM
  const matchAmPm = trimmed.match(/^(\d{1,2}):(\d{2})\s*(am|pm)$/i);
  if (matchAmPm) {
    let hours = parseInt(matchAmPm[1]);
    const isPm = matchAmPm[3].toLowerCase() === "pm";
    if (isPm && hours < 12) hours += 12;
    if (!isPm && hours === 12) hours = 0;
    return { hours, minutes: parseInt(matchAmPm[2]) };
  }

  return null;
}

function parseDatetime(dateStr: string, timeStr: string): Date | null {
  const date = parseDate(dateStr);
  if (!date) return null;

  const time = parseTime(timeStr);
  if (time) {
    date.setHours(time.hours, time.minutes, 0, 0);
  }

  return date;
}

// ─── CSV Line Parser ──────────────────────────────────────────
function parseCSVLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && i + 1 < line.length && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        fields.push(current);
        current = "";
      } else {
        current += ch;
      }
    }
  }
  fields.push(current);
  return fields;
}
