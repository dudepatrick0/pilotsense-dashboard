import { Timestamp } from "firebase/firestore";

// ─── Memberships ──────────────────────────────────────────────
export interface Membership {
  id: string; // "{userId}_{organizationId}"
  userId: string;
  organizationId: string;
  role: "pilot" | "organization_admin";
  status: "pending" | "active" | "suspended" | "removed";
  privacyTier: "status_only" | "status_and_score" | "full";
  shareReadiness: boolean;
  joinedAt: Timestamp;
  updatedAt: Timestamp;
  pilotName?: string;
  pilotEmail?: string;
  photoURL?: string;
}

// ─── Organizations ────────────────────────────────────────────
export interface OrganizationSettings {
  requiredPrivacyTier: string;
  requireDailyCheckIn: boolean;
  alertOnRedStatus: boolean;
  alertOnMissedCheckIn: boolean;
  checkInDeadlineHour: number;
}

export interface Organization {
  id: string;
  name: string;
  type:
    | "flight_school"
    | "airline"
    | "corporate"
    | "charter"
    | "military"
    | "other";
  inviteCode: string;
  settings: OrganizationSettings;
  createdBy: string;
  createdAt: Timestamp;
  isActive: boolean;
}

// ─── Pilot Flights ────────────────────────────────────────────
export interface PilotFlight {
  id?: string;
  pilotId: string;
  organizationId: string;
  pilotName: string;
  flightNumber: string;
  departureAirport: string;
  arrivalAirport: string;
  departureDate: Timestamp;
  departureTime: Timestamp;
  arrivalTime: Timestamp;
  aircraftCategory: string;
  crewConfiguration: string;
}

// ─── Fatigue Snapshots ────────────────────────────────────────
export type RiskLevel =
  | "Low"
  | "Moderate"
  | "Elevated"
  | "High"
  | "Critical";

export interface FatigueSnapshot {
  pilotId: string;
  organizationId?: string;
  date: Timestamp;
  fatigueLevel: number; // 0.0 - 1.0
  alertnessLevel: number;
  riskLevel: RiskLevel;
  equivalentBAC: number;
  confidenceScore?: string;
  dataSourcesUsed: string[];
  flightHours24h?: number;
  flightHours7d?: number;
  createdAt: Timestamp;
}

// ─── Check-In Records ────────────────────────────────────────
export type ReadinessBand = "RED" | "AMBER-" | "AMBER+" | "GREEN";

export interface OrgCheckIn {
  id?: string;
  pilotId: string;
  pilotName?: string;
  organizationId?: string;
  readinessScore?: number;
  readinessBand?: ReadinessBand;
  sleepTotalHours?: number;
  sleepSource?: string;
  readinessDrivers?: string[];
  readinessConfidence?: string;
  readinessSummary?: string;
  submittedAt?: string;
  timestamp: Timestamp;
  isFlightDay?: boolean;
  // Self-report flags
  rested?: boolean;
  unusualFatigue?: boolean;
  unwell?: boolean;
  alcohol?: string;
  impairingMeds?: boolean;
  stress?: boolean;
  caffeine2h?: boolean;
  // PVT
  pvtMedianMs?: number;
  pvtLapses?: number;
  pvtPerformanceScore?: number;
  // Biometrics
  biometricHRV?: number;
  biometricRHR?: number;
}

// ─── Flight Outcomes ──────────────────────────────────────────
export type QualityRating = "Excellent" | "Normal" | "Off Day" | "Incident";

export interface FlightOutcome {
  id?: string;
  pilotId: string;
  organizationId?: string;
  flightId?: string;
  qualityRating: QualityRating;
  incidentTags?: string[];
  freeText?: string;
  fatigueScoreAtDeparture?: number;
  pvtScoreAtDeparture?: number;
  sleepHoursPrior?: number;
  dutyHoursAtTime?: number;
  departureAirport: string;
  arrivalAirport: string;
  logbookEntryDate: Timestamp;
  createdAt: Timestamp;
}

// ─── Organization Insights / Case Studies ─────────────────────
export interface OrgInsight {
  id?: string;
  caseStudyType: string;
  severity: number; // 1-5
  headline: string;
  detail: string;
  pilotName?: string;
  readinessScore?: number;
  timestamp: Timestamp;
}

// ─── Organization Surveys ─────────────────────────────────────
export interface OrgSurvey {
  id?: string;
  pilotId: string;
  predictionAccuracy?: string;
  safetyActionTaken?: string;
  fatigueExperience?: string;
  influencedDecision?: string;
  countermeasuresUsed?: string[];
  timestamp: Timestamp;
}

// ─── Schedule Predictions ─────────────────────────────────────
export interface SchedulePrediction {
  id: string;
  pilotId: string;
  pilotName: string;
  flightDate: Timestamp;
  departureAirport: string;
  arrivalAirport: string;
  predictedFatigueAtDeparture: number;
  predictedFatigueAtArrival: number;
  riskLevel: RiskLevel;
  primaryRiskFactor: string;
  mitigations: string[];
  flaggedForReview: boolean;
  organizationId?: string;
  createdAt: Timestamp;
}

// ─── User Profile ─────────────────────────────────────────────
export interface UserProfile {
  id: string;
  email: string;
  displayName?: string;
  role: "pilot" | "organization_admin";
  organizationId?: string;
}
