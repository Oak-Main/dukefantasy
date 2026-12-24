import assert from "node:assert/strict";
import test from "node:test";
import { teamInjuries } from "../lib/injury-list.ts";
import { mapEspnInjuries } from "../lib/live-injuries.ts";
import nfl from "../lib/nfl-generated.ts";

const row = (displayName: string, status: string, abbreviation = "WR", extra = {}) => ({
  status, date: "2026-12-24T03:15Z", athlete: { displayName, position: { abbreviation } }, ...extra,
});

test("every ESPN team id maps to a site team", () => {
  const doc = { injuries: nfl.teams.map((team) => ({ id: team.id, injuries: [row(`${team.name} player`, "Out")] })) };
  const { entries } = mapEspnInjuries(doc, new Date("2026-12-24T12:00:00Z"));
  assert.equal(entries.length, 32);
  assert.deepEqual(entries.map((entry) => entry.teamSlug), nfl.teams.map((team) => team.slug));
});

test("unknown statuses keep ESPN's words and are never shown as Questionable", () => {
  const { entries } = mapEspnInjuries({ injuries: [{ id: "21", injuries: [
    row("A", "Physically Unable to Perform"), row("B", "Active"), row("C", "Injured Reserve", "RB", { details: { type: "Neck" } }), row("D", ""),
  ] }] }, new Date());
  assert.deepEqual(entries.map(({ player, status, statusLabel }) => [player, status, statusLabel]), [
    ["A", "OTHER", "Physically Unable to Perform"], ["C", "IR", "Injured Reserve"],
  ]);
  assert.equal(entries[1].injury, "Neck");
  assert.equal(entries[1].asOf, "2026-12-23", "ESPN's UTC time is dated by its Eastern day");
});

test("a broken reply is an error, not an empty injury list", () => {
  for (const doc of [null, {}, { injuries: [] }, { injuries: "none" }]) assert.throws(() => mapEspnInjuries(doc, new Date()));
});

test("the fantasy view keeps lineup positions and puts game-week statuses before injured reserve", () => {
  const { entries } = mapEspnInjuries({ injuries: [{ id: "21", injuries: [
    row("Reserve", "Injured Reserve", "RB"), row("Tackle", "Out", "OT"), row("Maybe", "Questionable", "TE"), row("Out", "Out", "WR"),
  ] }, { id: "34", injuries: [row("Texan", "Out")] }] }, new Date());
  assert.deepEqual(teamInjuries(entries, "philadelphia-eagles", true).map((entry) => entry.player), ["Out", "Maybe", "Reserve"]);
  assert.equal(teamInjuries(entries, "philadelphia-eagles").length, 4);
});
