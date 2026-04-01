import { Membership } from "@/types/firestore";
import { MatchConfidence } from "@/types/csv";

interface MatchResult {
  membership: Membership;
  confidence: MatchConfidence;
}

/**
 * Fuzzy match a pilot identifier (name or email) against organization members.
 * Ported from ScheduleImporter.swift's matching algorithm.
 */
export function fuzzyMatchPilot(
  identifier: string,
  email: string | undefined,
  members: Membership[]
): MatchResult | null {
  const normalizedId = identifier.trim().toLowerCase();
  const normalizedEmail = email?.trim().toLowerCase();

  // 1. Exact email match
  if (normalizedEmail) {
    const match = members.find(
      (m) => m.pilotEmail?.toLowerCase() === normalizedEmail
    );
    if (match) return { membership: match, confidence: "exact" };
  }

  // 2. Exact name match
  const nameMatch = members.find(
    (m) => m.pilotName?.toLowerCase() === normalizedId
  );
  if (nameMatch) return { membership: nameMatch, confidence: "exact" };

  // 3. Token overlap (name words matching)
  const idTokens = normalizedId.split(/\s+/).filter((t) => t.length > 1);
  let bestOverlap = 0;
  let bestMember: Membership | null = null;

  for (const m of members) {
    const memberTokens = (m.pilotName || "")
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 1);

    const overlap = idTokens.filter((t) => memberTokens.includes(t)).length;
    if (overlap > bestOverlap && overlap >= 2) {
      bestOverlap = overlap;
      bestMember = m;
    }
  }

  if (bestMember) return { membership: bestMember, confidence: "high" };

  // 4. Email prefix contains name parts
  if (normalizedEmail) {
    const prefix = normalizedEmail.split("@")[0].replace(/[._-]/g, " ");
    for (const m of members) {
      const nameParts = (m.pilotName || "")
        .toLowerCase()
        .split(/\s+/)
        .filter((t) => t.length > 2);
      const matches = nameParts.filter((part) => prefix.includes(part)).length;
      if (matches >= 1) {
        return { membership: m, confidence: "high" };
      }
    }
  }

  // 5. Single token partial match (first or last name)
  for (const m of members) {
    const memberTokens = (m.pilotName || "")
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 2);
    const singleMatch = idTokens.some((t) => memberTokens.includes(t));
    if (singleMatch && idTokens.length === 1) {
      return { membership: m, confidence: "high" };
    }
  }

  return null;
}
