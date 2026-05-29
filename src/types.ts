// Mirrors the schema of the Unified leaderboard + Unified data tabs from
// our Google Sheet (see results_unified.csv in the scraper repo).

export type Gender = 'Male' | 'Female';
export type CompType = 'Individual' | 'Team';

export interface Athlete {
  /** Stable id used for selection. Derived from `${normalizedName}|${gender}`. */
  id: string;
  name: string;
  gender: Gender;
  /** Most recent Post Comp Rating across all comps (Individual + Team). */
  currentRating: number;
  /** floor(currentRating / 0.5) * 0.5 — the bucket they belong to. */
  floorRating: number;
  /** Sum of Points across every comp they've entered (Individual + Team). */
  totalPoints: number;
  /** Number of distinct comps they've entered. */
  compCount: number;
  /** Per-comp breakdown, sorted by date desc. */
  comps: CompEntry[];
}

export interface CompEntry {
  compName: string;
  date: string;
  type: CompType;
  /** Final placement in that comp. */
  rank: number;
  /** Points earned for that placement at the comp's tier. */
  points: number;
}

/** The set of floor-rating buckets surfaced as the Division filter. */
export const DIVISIONS = [6.5, 6.0, 5.5, 5.0, 4.5, 4.0, 3.5, 3.0, 2.5, 2.0] as const;
export type Division = (typeof DIVISIONS)[number];
