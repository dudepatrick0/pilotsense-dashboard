export type ScheduleFormat = "flight_school" | "airline";
export type MatchConfidence = "exact" | "high" | "unmatched";

export interface ParsedScheduleEntry {
  pilotIdentifier: string;
  pilotEmail?: string;
  flightDate: Date;
  departureTime: Date;
  arrivalTime: Date;
  departureAirport: string;
  arrivalAirport: string;
  estimatedDurationHours: number;
  flightType?: string;
  pairingId?: string;
  legNumber: number;
  dutyStart?: Date;
  dutyEnd?: Date;
  restBeforeHours?: number;
  matchedPilotId?: string;
  matchedPilotName?: string;
  matchConfidence: MatchConfidence;
  warnings: string[];
}

export interface CSVParseResult {
  format: ScheduleFormat;
  entries: ParsedScheduleEntry[];
  errors: string[];
  totalRows: number;
}
