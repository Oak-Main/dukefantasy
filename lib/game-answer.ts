import type { Game } from "./types";

export function formatGameDate(date: string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
  }).format(new Date(date));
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
    const channel = game.broadcast ? ` on ${game.broadcast}` : "";
    return `NFL Week ${game.week}: ${away} at ${home} on ${date}, ${kickoff}${channel} at ${game.venue}.`;
  }
  return null;
}
