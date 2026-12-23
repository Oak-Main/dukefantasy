/**
 * Games the league lists on two networks while its weekly schedule page, and so
 * the reviewed snapshot, names only the primary one. Each entry needs a league source.
 */
const leagueSimulcasts: Record<string, { primary: string; label: string; source: string }> = {
  // Giants at Lions, Dec. 28. ESPN's own scoreboard feed also lists both networks.
  "401873155": {
    primary: "ESPN",
    label: "ESPN/ABC",
    source: "https://media.nfl.com/football-information/2026/weekly-preview---capsules-/week-16-nfl-preview---capsules-",
  },
};

/** The label applies only while the snapshot still names the same primary network. */
export function withLeagueSimulcast(gameId: string, broadcast: string | null): string | null {
  const simulcast = leagueSimulcasts[gameId];
  return simulcast && simulcast.primary === broadcast ? simulcast.label : broadcast;
}
