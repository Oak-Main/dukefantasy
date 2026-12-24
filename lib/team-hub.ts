import { datasetAsOf, getTeamSchedule, seasonRules, stadiums, standings, tvWeeks, type TeamScheduleGame } from "./cfb-dataset.ts";
import { easternDay } from "./eastern.ts";
import { clubSiteUrl } from "./team-identity.ts";
import type { Stadium, Team, TeamStanding } from "./types";

export type HubTeam = Pick<Team, "slug" | "name" | "shortName" | "conference" | "record" | "color" | "logo">;

export interface TeamHubProps {
  team: HubTeam;
  season: number;
  referenceDate: string;
  asOf: string;
  weeks: number[];
  division: { name: string; slug: string; place: string } | null;
  schedule: TeamScheduleGame[];
  stadium: Pick<Stadium, "slug" | "name" | "city"> | null;
  clubSite: string | null;
}

const winPercentage = ({ wins, losses, ties }: TeamStanding) => {
  const played = wins + losses + ties;
  return played ? (wins + ties / 2) / played : 0;
};

const ordinals = ["1st", "2nd", "3rd", "4th"];

/** Place by record alone. Equal records say "tied", because the league's tiebreakers are not applied here. */
export function divisionPlace(slug: string, rows: readonly TeamStanding[] = standings) {
  const own = rows.find((row) => row.teamSlug === slug);
  if (!own) return null;
  const rivals = rows.filter((row) => row.division === own.division && row.teamSlug !== slug);
  const percentage = winPercentage(own);
  const place = ordinals[rivals.filter((row) => winPercentage(row) > percentage).length];
  const tied = rivals.some((row) => winPercentage(row) === percentage);
  return {
    name: own.division,
    slug: own.division.toLowerCase().replaceAll(" ", "-"),
    place: tied ? `Tied for ${place}` : place,
  };
}

/** Adds the bye when exactly one week of an otherwise full schedule has no game. */
export function withByeWeek(slug: string, schedule: TeamScheduleGame[], weeks: readonly number[]): TeamScheduleGame[] {
  const open = weeks.filter((week) => !schedule.some((game) => game.week === week));
  if (open.length !== 1) return schedule;
  const bye: TeamScheduleGame = {
    id: `${slug}-bye`, eventId: null, date: null, week: open[0], opponent: null, opponentSlug: null, homeAway: null,
    isBye: true, status: "scheduled", result: null, kickoffLabel: null, broadcast: null, venue: null, href: null,
  };
  return [...schedule, bye].sort((a, b) => (a.week ?? 0) - (b.week ?? 0));
}

export function getTeamHubData(
  team: Team,
  // Schedule rows carry Eastern days, so "today" is the Eastern day (UTC has
  // already turned over by the time tonight's primetime game kicks off).
  referenceDate = easternDay(),
): TeamHubProps {
  const weeks = tvWeeks();
  const stadium = stadiums.find((candidate) => candidate.teamId === team.slug);
  return {
    team: { slug: team.slug, name: team.name, shortName: team.shortName, conference: team.conference, record: team.record, color: team.color, logo: team.logo },
    season: seasonRules.season,
    referenceDate,
    asOf: datasetAsOf,
    weeks,
    division: divisionPlace(team.slug),
    schedule: withByeWeek(team.slug, getTeamSchedule(team.slug), weeks),
    stadium: stadium ? { slug: stadium.slug, name: stadium.name, city: stadium.city } : null,
    clubSite: clubSiteUrl(team.slug),
  };
}
