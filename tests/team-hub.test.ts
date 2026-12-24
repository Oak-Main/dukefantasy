import assert from "node:assert/strict";
import test from "node:test";
import { games, stadiums, teams } from "../lib/cfb-dataset.ts";
import { movedStadiumPaths } from "../lib/home-stadiums.ts";
import { divisionPlace, getTeamHubData } from "../lib/team-hub.ts";

const row = (teamSlug: string, wins: number, losses: number, ties = 0, division = "AFC West") =>
  ({ teamSlug, division, wins, losses, ties, pointsFor: 0, pointsAgainst: 0 });

test("every team page carries Weeks 1 to 18 with 17 games and one bye", () => {
  for (const team of teams) {
    const { schedule, weeks, division, stadium, clubSite } = getTeamHubData(team);
    assert.deepEqual(weeks, Array.from({ length: 18 }, (_, index) => index + 1));
    assert.deepEqual(schedule.map((game) => game.week), weeks, team.slug);
    assert.equal(schedule.filter((game) => game.isBye).length, 1, team.slug);
    assert.ok(division && stadium && clubSite, team.slug);
  }
});

test("division place counts better records only and never breaks a tie", () => {
  const rows = [row("a", 11, 3), row("b", 9, 5), row("c", 9, 5), row("d", 8, 5, 1), row("other", 14, 0, 0, "NFC West")];
  assert.deepEqual(divisionPlace("a", rows), { name: "AFC West", slug: "afc-west", place: "1st" });
  assert.equal(divisionPlace("b", rows)?.place, "Tied for 2nd");
  assert.equal(divisionPlace("d", rows)?.place, "4th");
  assert.equal(divisionPlace("missing", rows), null);
});

test("every team's stadium is where it plays its 2026 home games", () => {
  for (const stadium of stadiums) {
    const venues = games.filter((game) => game.homeTeamId === stadium.teamId && !game.neutralSite).map((game) => game.venue);
    const usual = venues.filter((venue) => venue === stadium.name).length;
    assert.ok(usual > venues.length / 2, `${stadium.teamId}: ${stadium.name}, but home games are at ${[...new Set(venues)]}`);
  }
  for (const [from, to] of Object.entries(movedStadiumPaths)) {
    assert.ok(!stadiums.some((stadium) => from.endsWith(stadium.slug)), from);
    assert.ok(stadiums.some((stadium) => to === `/stadiums/${stadium.slug}`), to);
  }
});
