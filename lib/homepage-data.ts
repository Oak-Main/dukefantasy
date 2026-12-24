import {
  broadcastAsOf,
  fantasyNotes,
  fantasyNotesAsOf,
  games,
  portalAsOf,
  portalCountsFor,
  preseasonRatings,
  stadiums,
  standings,
  teams,
} from "./cfb-dataset";
import { weekGames, type HomepageData } from "./homepage";
import type { SiteTeam } from "@/components/site-context";
import type { CardGame } from "./types";

const datasetAsOf =
  [broadcastAsOf, portalAsOf, fantasyNotesAsOf, "2026-09-05"]
    .filter((date): date is string => Boolean(date))
    .sort()
    .at(-1) ?? "2026-09-05";

/** One shape for every list of games sent to the browser. */
export const cardGames: CardGame[] = games.map(({ id, week, date, kickoffUtc, kickoffLabel, status, statusDetail, awayTeamId, homeTeamId, awayScore, homeScore, venueSlug, venue, broadcast, weather, line, neutralSite }) =>
  ({ id, week, date, kickoffUtc, kickoffLabel, status, statusDetail, awayTeamId, homeTeamId, awayScore, homeScore, venueSlug, venue, broadcast, weather, line, neutralSite }));

export const siteTeams: SiteTeam[] = teams.map(({ id, slug, name, shortName, abbreviation, monogram, conference, rank, record, color, logo }) =>
  ({ id, slug, name, shortName, abbreviation, monogram, conference, rank, record, color, logo }));

export const homepageData: HomepageData = {
  teams: siteTeams,
  games: weekGames(cardGames, datasetAsOf),
  standings,
  portalCounts: teams
    .map((team) => {
      const counts = portalCountsFor(team.slug);
      return {
        teamSlug: team.slug,
        // No recorded events is not evidence that a team's total is zero.
        incoming: counts.incoming > 0 ? counts.incoming : null,
        outgoing: counts.outgoing > 0 ? counts.outgoing : null,
      };
    })
    .sort((a, b) => (b.incoming ?? -1) - (a.incoming ?? -1)),
  fantasyNotes,
  preseasonRatings,
  stadiums: stadiums.map(({ slug, name, teamId, city, capacity }) => ({
    slug, name, teamId, city, capacity,
    image: "/images/saturday-lights.webp",
    imageIsIllustration: true,
  })),
  referenceDate: datasetAsOf,
  datasetAsOf,
  portalAsOf,
  fantasyAsOf: fantasyNotesAsOf,
};

export const tickerGames = [
  ...cardGames
    .filter((game) => game.status === "final")
    .sort((a, b) =>
      b.date.localeCompare(a.date) ||
      (b.kickoffUtc ?? "").localeCompare(a.kickoffUtc ?? ""),
    )
    .slice(0, 4),
  ...weekGames(cardGames, datasetAsOf)
    .filter((game) => game.status !== "final")
    .slice(0, 8),
];
