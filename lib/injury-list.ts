/** Shapes and ordering of ESPN's injury list. Used in the browser, so it holds no dataset. */

export type LiveInjuryStatus = "IR" | "OUT" | "DOUBTFUL" | "QUESTIONABLE" | "SUSPENSION" | "OTHER";

export interface LiveInjuryEntry {
  player: string;
  teamSlug: string;
  position: string | null;
  status: LiveInjuryStatus;
  /** ESPN's own words, so a status this site does not know is never renamed. */
  statusLabel: string;
  injury: string | null;
  /** Eastern calendar day of ESPN's update. */
  asOf: string | null;
}

export interface LiveInjuryFeed {
  /** When this site last read ESPN successfully. */
  checkedAt: string;
  entries: LiveInjuryEntry[];
}

/** What /api/injuries sends. `degraded` means no current statuses are included. */
export interface LiveInjuryResponse {
  checkedAt: string | null;
  degraded?: boolean;
  entries: LiveInjuryEntry[];
}

const STATUS_RANK: Record<LiveInjuryStatus, number> = { OUT: 0, DOUBTFUL: 1, QUESTIONABLE: 2, OTHER: 3, SUSPENSION: 4, IR: 5 };
const FANTASY_POSITIONS = new Set(["QB", "RB", "FB", "WR", "TE", "K", "PK"]);

/** One team's players, game-week questions first and injured reserve last. */
export function teamInjuries(entries: readonly LiveInjuryEntry[], teamSlug: string, fantasyOnly = false): LiveInjuryEntry[] {
  return entries
    .filter((entry) => entry.teamSlug === teamSlug && (!fantasyOnly || FANTASY_POSITIONS.has(entry.position ?? "")))
    .sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status] || a.player.localeCompare(b.player));
}

const POSITION_RANK = ["QB", "RB", "WR", "TE"];

/** The few names a fantasy player needs first: this week's questions by position, never players already on injured reserve. */
export function keyInjuries(entries: readonly LiveInjuryEntry[], teamSlugs: readonly string[], limit = 3): LiveInjuryEntry[] {
  const position = (entry: LiveInjuryEntry) => POSITION_RANK.indexOf(entry.position ?? "");
  return entries
    .filter((entry) => teamSlugs.includes(entry.teamSlug) && position(entry) >= 0 && STATUS_RANK[entry.status] < STATUS_RANK.OTHER)
    .sort((a, b) => position(a) - position(b) || STATUS_RANK[a.status] - STATUS_RANK[b.status] || a.player.localeCompare(b.player))
    .slice(0, limit);
}
