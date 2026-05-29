import type { Athlete, CompEntry, Gender } from '../types';

// --- CSV parsing (minimal, no deps) -----------------------------------------
// Mirrors the format scrape.mjs / build_unified.mjs produce: comma-separated,
// fields containing commas/quotes/newlines are wrapped in "double-quotes" with
// internal " doubled.

function parseCSVLine(line: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < line.length) {
    if (line[i] === '"') {
      let val = '';
      i++;
      while (i < line.length) {
        if (line[i] === '"' && line[i + 1] === '"') { val += '"'; i += 2; }
        else if (line[i] === '"') { i++; break; }
        else { val += line[i++]; }
      }
      out.push(val);
      if (line[i] === ',') i++;
    } else {
      const start = i;
      while (i < line.length && line[i] !== ',') i++;
      out.push(line.slice(start, i));
      if (line[i] === ',') i++;
    }
  }
  return out;
}

function parseCSV(text: string): Record<string, string>[] {
  // Split on both LF and CRLF — Google Sheets' published CSV uses CRLF,
  // which would otherwise leave a stray \r on every last field (including
  // the header "Points", so the row object would have "Points\r" as key).
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  if (lines.length === 0) return [];
  const headers = parseCSVLine(lines[0]);
  return lines.slice(1).map(line => {
    const values = parseCSVLine(line);
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => { obj[h] = values[i] ?? ''; });
    return obj;
  });
}

// --- Name normalization -----------------------------------------------------
// Same rules as scrape.mjs / sync_sheets.py: strip emojis (symbol-class
// unicode), NFKD-fold accents, smart quotes → ASCII, collapse whitespace,
// uppercase. Used for the stable athlete id so cosmetic name variations
// across comps don't fork into two leaderboard rows.

export function normalizeName(name: string): string {
  let n = name || '';
  n = n.normalize('NFKD').replace(/\p{M}+/gu, '');
  n = n.replace(/\p{S}+/gu, '');
  n = n.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
  return n.replace(/\s+/g, ' ').trim().toUpperCase();
}

// --- Loader -----------------------------------------------------------------
// Fetches the unified CSV from the published Google Sheets tab, groups rows
// by (normName, gender), and derives the leaderboard-summary fields per
// athlete. The URL points at the "Unified" tab of the USFA sheet, published
// via File → Share → Publish to web → Unified tab → CSV. With "Automatically
// republish when changes are made" enabled, every scrape that writes to the
// sheet propagates to the live leaderboard within Google's caching window
// (typically a few minutes — no redeploy needed).

const UNIFIED_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTQONp-hXBGOK3ztV8qX1SKQRFwwQ_hMYv82X-2Tk0C8ODaKB1rH1P4iHToMQqs-JB9MOdUo-MUlN9n/pub?gid=2131394074&single=true&output=csv';

export async function loadAthletes(): Promise<Athlete[]> {
  const res = await fetch(UNIFIED_URL);
  if (!res.ok) throw new Error(`Failed to load ${UNIFIED_URL}: ${res.status}`);
  const csv = await res.text();
  const rows = parseCSV(csv);

  // Group per athlete identity (normalized name + gender).
  const byId = new Map<string, {
    name: string;
    gender: Gender;
    comps: CompEntry[];
    /** Latest Post Comp Rating, tracked by max date seen. */
    latestRating: number;
    latestDate: string;
    /** Most-common raw spelling, used for display (e.g. preserves accents). */
    rawSpellings: Map<string, number>;
  }>();

  for (const r of rows) {
    const gender = r['Gender'] as Gender;
    if (gender !== 'Male' && gender !== 'Female') continue;
    const name = r['Name']?.trim();
    if (!name) continue;
    const id = `${normalizeName(name)}|${gender}`;

    const date = r['Date'] || '';
    const post = parseFloat(r['Post Comp Rating'] || '0');
    const points = parseInt(r['Points'] || '0', 10) || 0;
    const rank = parseInt(r['Rank'] || '0', 10) || 0;
    const source = (r['Source'] === 'Team' ? 'Team' : 'Individual') as CompEntry['type'];

    let entry = byId.get(id);
    if (!entry) {
      entry = {
        name,
        gender,
        comps: [],
        latestRating: 0,
        latestDate: '',
        rawSpellings: new Map(),
      };
      byId.set(id, entry);
    }
    entry.rawSpellings.set(name, (entry.rawSpellings.get(name) ?? 0) + 1);
    entry.comps.push({
      compName: r['Comp Name'] || '',
      date,
      type: source,
      rank,
      points,
    });
    if (date >= entry.latestDate) {
      entry.latestDate = date;
      entry.latestRating = post;
    }
  }

  // Build Athlete[] with summary fields.
  const athletes: Athlete[] = [];
  for (const [id, e] of byId) {
    const totalPoints = e.comps.reduce((s, c) => s + c.points, 0);
    const floorRating = Math.floor(e.latestRating / 0.5) * 0.5;
    // Sort comp breakdown most recent first (modal display order).
    const comps = [...e.comps].sort((a, b) => b.date.localeCompare(a.date));
    // Use the most-common raw spelling (max-count) as the display name.
    const displayName = [...e.rawSpellings.entries()]
      .sort((a, b) => b[1] - a[1])[0][0];
    athletes.push({
      id,
      name: displayName,
      gender: e.gender,
      currentRating: e.latestRating,
      floorRating,
      totalPoints,
      compCount: comps.length,
      comps,
    });
  }

  // Default order: total points desc (this is what the leaderboard wants
  // before bucket-filtering). The Leaderboard component re-filters and
  // re-ranks per (floor, gender).
  athletes.sort((a, b) => b.totalPoints - a.totalPoints);
  return athletes;
}

/** Compute per-(floor, gender) ranking — used for search-result display + leaderboard rendering. */
export function rankWithinBucket(
  athletes: Athlete[],
  floor: number,
  gender: Gender
): Athlete[] {
  return athletes
    .filter(a => a.floorRating === floor && a.gender === gender)
    .sort((a, b) => b.totalPoints - a.totalPoints);
}
