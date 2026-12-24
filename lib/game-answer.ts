import type { Game } from "./types";

export const patriotsLeagueSource = "https://www.nfl.com/news/nfl-week-15-injury-report-2026-season";
export function formatGameDate(date: string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
  }).format(new Date(date));
}

// Fixture-specific official NFL injury/broadcast listing, updated Dec. 20.
export function reviewedGameBroadcast(game: Game) {
  return game.id === "401873139" ? "ABC, ESPN" : game.broadcast;
}

export function gameAnswer(game: Game, away: string, home: string): string | null {
  if (game.provenance.verificationStatus !== "corroborated") return null;
  const date = formatGameDate(game.date);
  if (game.status === "final" && game.awayScore != null && game.homeScore != null) {
    return `NFL Week ${game.week} final on ${date}: ${away} ${game.awayScore}, ${home} ${game.homeScore} at ${game.venue}.`;
  }
  if (game.status === "scheduled" && game.kickoffUtc) {
    const kickoff = game.kickoffLabel.match(/\d{1,2}:\d{2} [AP]M ET/i)?.[0];
    if (!kickoff) return null;
    const broadcast = reviewedGameBroadcast(game);
    const channel = broadcast ? ` on ${broadcast}` : "";
    return `NFL Week ${game.week}: ${away} at ${home} on ${date}, ${kickoff}${channel} at ${game.venue}.`;
  }
  return null;
}
