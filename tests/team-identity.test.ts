import assert from "node:assert/strict";
import test from "node:test";
import { teams } from "../lib/cfb-dataset.ts";
import { clubSiteUrl } from "../lib/team-identity.ts";

test("all 32 short names are different", () => {
  assert.equal(teams.length, 32);
  assert.equal(new Set(teams.map((team) => team.shortName)).size, 32);
});

test("every team links to its own club website, never a data feed", () => {
  const sites = teams.map((team) => clubSiteUrl(team.slug));
  for (const site of sites) assert.match(site ?? "", /^https:\/\/www\.[a-z0-9]+\.com\/$/);
  assert.equal(new Set(sites).size, 32);
  assert.ok(!sites.some((site) => site?.includes("espn")));
});
