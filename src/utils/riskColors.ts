import { RiskLevel, ReadinessBand } from "@/types/firestore";

export function riskLevelColor(level: RiskLevel): string {
  switch (level) {
    case "Low":
      return "#10B981";
    case "Moderate":
      return "#10B981";
    case "Elevated":
      return "#F59E0B";
    case "High":
      return "#EF4444";
    case "Critical":
      return "#EF4444";
  }
}

export function riskLevelBg(level: RiskLevel): string {
  switch (level) {
    case "Low":
      return "bg-ps-green/20";
    case "Moderate":
      return "bg-ps-green/10";
    case "Elevated":
      return "bg-ps-amber/20";
    case "High":
      return "bg-ps-red/20";
    case "Critical":
      return "bg-ps-red/30";
  }
}

export function bandColor(band: ReadinessBand): string {
  switch (band) {
    case "GREEN":
      return "#10B981";
    case "AMBER+":
      return "#F59E0B";
    case "AMBER-":
      return "#F97316";
    case "RED":
      return "#EF4444";
  }
}

export function bandBgClass(band: ReadinessBand): string {
  switch (band) {
    case "GREEN":
      return "bg-ps-green";
    case "AMBER+":
      return "bg-ps-amber";
    case "AMBER-":
      return "bg-orange-500";
    case "RED":
      return "bg-ps-red";
  }
}

export function bandTextClass(band: ReadinessBand): string {
  switch (band) {
    case "GREEN":
      return "text-ps-green";
    case "AMBER+":
      return "text-ps-amber";
    case "AMBER-":
      return "text-orange-500";
    case "RED":
      return "text-ps-red";
  }
}

export function qualityRatingToNumber(
  rating: string
): number {
  switch (rating) {
    case "Excellent":
      return 4;
    case "Normal":
      return 3;
    case "Off Day":
      return 2;
    case "Incident":
      return 1;
    default:
      return 0;
  }
}
