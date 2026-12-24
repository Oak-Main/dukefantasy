import editorial from "../data/content-refresh/current-editorial.json" with { type: "json" };
import manifest from "../data/content-refresh/current.json" with { type: "json" };
import nfl from "./nfl-generated.ts";

export interface VerifiedTransaction {
  player: string;
  from_team_slug: string | null;
  to_team_slug: string | null;
  position: string | null;
  transaction_type: string;
  date: string;
  status: string;
  detail: string;
  sources: string[];
}
export interface StatLeader {
  category: string;
  rank: number;
  player: string;
  yards: number;
  sources: string[];
}
export interface PracticeReport {
  date: string;
  week: number;
  player: string;
  team_slug: string;
  participation: string;
  report_type: string;
  injury: string;
  sources: string[];
  note: string;
}
export const refreshAsOf = manifest.sourceAsOf;
export const refreshRevision = nfl.publicationId;
export const refreshFetchedAt = editorial.fetchedAt;
export const refreshCompiledAt = editorial.compiledAt;
export interface ReserveStatus { player: string; team_slug: string; status: string; sources: string[]; asOf?: string; checkedAt?: string; note?: string }
export const reserveStatuses: readonly ReserveStatus[] = editorial.reserveStatuses;
export const refreshWeek = editorial.week;
export const weekInPlay = nfl.season.currentWeek;
export const editionGames = nfl.schedule.filter(game => game.week === refreshWeek);
const firstIncomplete = Array.from({ length: nfl.season.weeks }, (_, index) => index + 1)
  .find(week => nfl.schedule.some(game => game.week === week && game.status !== "final"));
export const lastCompletedWeek = firstIncomplete === undefined ? nfl.season.weeks : firstIncomplete - 1;
export const seasonFinals = nfl.schedule.filter(game => game.status === "final").length;
const deskNote = editorial.deskNote;
export const weeklyDesk = deskNote.week === refreshWeek && deskNote.asOf === refreshAsOf ? deskNote : null;
export const deskLead = weeklyDesk?.lead ?? `Week ${refreshWeek} has ${editionGames.length} games. Check your league or contest's published lineup deadline and each team's latest injury report. Player decisions await the next desk review.`;
export interface ModuleSource { sourceAsOf: string | null; fetchedAt: string | null; compiledAt: string | null }
export const moduleSources: Record<string, ModuleSource> = editorial.moduleSources;
export const fantasyResearchAsOf = moduleSources.fantasy.sourceAsOf;
export const resultsAsOf = moduleSources.schedule.sourceAsOf;
/* The weekly injury report ships inside the generated dataset, so its coverage
   is read from the data instead of restated in prose that the next edition
   would leave wrong. */
const injuryDoc = (nfl as { injuryResearch?: { week?: number | null; watch?: Array<{ team_slug?: string }> } }).injuryResearch ?? {};
export const injuryReportWeek = injuryDoc.week ?? null;
export const injuryReportRows = injuryDoc.watch?.length ?? 0;
export const injuryReportTeams = new Set((injuryDoc.watch ?? []).map(row => row.team_slug)).size;
export interface InactiveReport {
  gameId: string;
  week: number;
  teamSlug: string;
  publishedAt: string;
  checkedAt: string;
  complete: boolean;
  players: Array<{ name: string; designation: "inactive" | "emergency_qb" }>;
  sources: string[];
}
export const inactiveReports: readonly InactiveReport[] = editorial.inactives as InactiveReport[];
const latestInactiveWeek = Math.max(0, ...inactiveReports.map(report => report.week));
const latestInactiveCount = inactiveReports.filter(report => report.week === latestInactiveWeek).length;

export interface ConfirmedPlayoffClinch {
  teamSlug: string;
  week: number;
  kind: "division_title" | "playoff_berth";
  heading: string;
  detail: string;
  confirmedAt: string;
  triggerGameIds: string[];
  officialSource: string;
  sources: string[];
}

export const confirmedPlayoffClinches: readonly ConfirmedPlayoffClinch[] =
  (editorial as typeof editorial & { confirmedPlayoffClinches?: ConfirmedPlayoffClinch[] }).confirmedPlayoffClinches ?? [];
export const byeTeams: readonly string[] = editorial.byes;
export const transactions: readonly VerifiedTransaction[] = editorial.transactions.moves;
export const transactionCoverage = editorial.transactions.coverage_note;
export const statLeaders: readonly StatLeader[] = editorial.statLeaders;
export const practiceReports: readonly PracticeReport[] = editorial.practiceReports;
export const refreshLimitations: readonly string[] = editorial.limitations;
export const verificationPolicy = editorial.verification;

/** Status depends on the age of the source, never the time this build ran. */
export function sourceFreshness(sourceAsOf: string | null, now = new Date(), maxAgeHours = 48): "current" | "stale" | "unavailable" {
  if (!sourceAsOf) return "unavailable";
  let time = Date.parse(sourceAsOf);
  if (sourceAsOf.length === 10) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(sourceAsOf) || !Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== sourceAsOf) return "unavailable";
    // Resolve midnight in Eastern via IANA, including November's EDT/EST
    // transition. Date-only sources retain day precision, never a claimed fetch time.
    const target = time;
    const clock = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    for (let attempt = 0; attempt < 3; attempt++) {
      const p = Object.fromEntries(clock.formatToParts(new Date(time)).map(part => [part.type, part.value]));
      time += target - Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute), Number(p.second));
    }
  }
  if (!Number.isFinite(time) || time > now.getTime()) return "unavailable";
  return now.getTime() - time > maxAgeHours * 3_600_000 ? "stale" : "current";
}

export function contentSourceModules(now = new Date(), sources = moduleSources) {
  return [
    { id: "schedule", label: "Schedule, results & standings", note: `${seasonFinals} season finals and 32 team records. ${lastCompletedWeek ? `Results are complete through Week ${lastCompletedWeek}.` : "The opening slate is in progress."} The Week ${refreshWeek} edition has ${editionGames.length} games and ${byeTeams.length} byes. Later fixtures can change.`, hours: 48 },
    { id: "injuries", label: "Injury research", note: `Full ledger review remains ${sources.injuries.sourceAsOf ?? "unpublished"}. ${injuryReportWeek ? `The Week ${injuryReportWeek} report covers ${injuryReportRows} players across ${injuryReportTeams} teams, each carried by at least two publisher families on its own source date.` : "No weekly report is published."} No all-team recertification. Current statuses on the injury, fantasy and game pages are separate: they come live from ESPN alone and say so. Two publishers can share an upstream feed.`, hours: 24 },
    { id: "inactives", label: latestInactiveWeek ? `Week ${latestInactiveWeek} game-day inactives` : "Game-day inactives", note: `${latestInactiveCount} complete two-source team lists for the latest published week. Emergency third quarterbacks remain separately labeled.`, hours: 24 },
    { id: "fantasy", label: "Fantasy decision boards", note: "Each decision board carries its own week and source date. The October 20 half-PPR redraft edition is archived. Ownership, usage and numeric projections require separate verification.", hours: 48 },
    { id: "transactions", label: "Transaction wire", note: transactionCoverage, hours: 48 },
    { id: "leaders", label: "Season yardage leaders", note: "Historical October 20 edition through Week 6: NFL + ESPN agreement. Proposed Week 7 leaders remain single-source research and are withheld pending successful corroboration. This is not a comprehensive statistics feed.", hours: 168 },
  ].map(row => { const source = sources[row.id]; return { ...row, ...source, freshness: sourceFreshness(source.sourceAsOf, now, row.hours) }; });
}
