import assert from "node:assert/strict";
import test from "node:test";
import {
  featureCallsLabel,
  featureFeedNote,
  featurePhase,
  featurePrimaryAction,
  getFeatureEdition,
} from "../lib/feature-editions.ts";

const READ = "11:42 AM PT";

test("the three public game states each get their own primary action", () => {
  assert.equal(featurePhase("scheduled"), "pre");
  assert.equal(featurePhase("live"), "live");
  assert.equal(featurePhase("final"), "final");
  assert.deepEqual(featurePrimaryAction("pre"), {
    href: "#fantasy-calls",
    label: "Set your lineup",
  });
  assert.deepEqual(featurePrimaryAction("live"), {
    href: "#game-status",
    label: "Follow the live score",
  });
  assert.deepEqual(featurePrimaryAction("final"), {
    href: "#game-result",
    label: "See the final score",
  });
});

test("a game that is not on keeps the pre-kickoff action", () => {
  for (const status of ["delayed", "postponed", "canceled"] as const) {
    assert.equal(featurePhase(status), "pre");
  }
});

test("fantasy copy is dated as pregame analysis once the game is on", () => {
  assert.equal(featureCallsLabel("pre", "Fantasy calls"), "Fantasy calls");
  assert.equal(featureCallsLabel("live", "Fantasy calls"), "Fantasy calls · pregame analysis");
  assert.equal(featureCallsLabel("final", "Fantasy calls"), "Fantasy calls · pregame analysis");
});

test("the feed note never infers an outcome from the clock", () => {
  assert.equal(
    featureFeedNote({ asOf: null, eventState: undefined, patched: false }, READ),
    "Live feed not read yet — showing the published schedule and status.",
  );
  assert.equal(
    featureFeedNote({ asOf: 1, eventState: undefined, patched: false }, READ),
    `Live feed read ${READ} did not include this game — showing the published status.`,
  );
  assert.equal(
    featureFeedNote({ asOf: 1, eventState: "scheduled", patched: false }, READ),
    `Live feed read ${READ} · no kickoff yet.`,
  );
  // The feed last reported the game in progress, but the patch has since
  // expired: say so instead of letting the published status look confirmed.
  assert.equal(
    featureFeedNote({ asOf: 1, eventState: "live", patched: false }, READ),
    `Live feed read ${READ} has not confirmed this game's score — showing the published status.`,
  );
  // The overlay is speaking for the page; the hero already shows it.
  assert.equal(featureFeedNote({ asOf: 1, eventState: "live", patched: true }, READ), null);
  assert.equal(featureFeedNote({ asOf: 1, eventState: "final", patched: true }, READ), null);
});

test("only the published fixtures carry an edition", () => {
  assert.ok(getFeatureEdition("401873096"), "the Week 13 Thursday fixture has an edition");
  assert.ok(getFeatureEdition("401873095"), "the Week 13 Sunday fixture has an edition");
  assert.ok(getFeatureEdition("401873108"), "the Week 13 Monday fixture has an edition");
  assert.equal(getFeatureEdition("401873009"), null);
  assert.equal(getFeatureEdition("not-a-game"), null);
});

test("the editions carry no projection, odds, ownership or implied probability", () => {
  for (const gameId of ["401873096", "401873095", "401873108"]) {
    const edition = getFeatureEdition(gameId);
    assert.ok(edition);
    const text = JSON.stringify(edition);
    for (const banned of [/\bodds\b/i, /rost(?:ered|ership)/i, /win probability/i, /projected/i, /implied/i]) {
      assert.doesNotMatch(text, banned, `${gameId} must not publish ${banned}`);
    }
  }
});

test("an edition states its own verification time and its own side accents", () => {
  const sunday = getFeatureEdition("401873095");
  assert.ok(sunday);
  assert.match(sunday.verifiedAt, /PT, Dec 6, 2026$/);
  assert.deepEqual(sunday.art?.accents, {
    away: ["#aa0000", "#b3995d"],
    home: ["#3156a4", "#a71930"],
  });
  // The Thursday edition supplies no accents, so its cover keeps the defaults.
  assert.equal(getFeatureEdition("401873096")?.art?.accents, undefined);
});

test("an art-free edition carries its accents at the edition level", () => {
  const monday = getFeatureEdition("401873108");
  assert.ok(monday);
  // No illustration means the mirror cover, which reads the edition accents.
  assert.equal(monday.art, undefined);
  assert.deepEqual(monday.accents, {
    away: ["#041E42", "#869397"],
    home: ["#002244", "#69BE28"],
  });
  assert.match(monday.verifiedAt, /PT, Dec 7, 2026$/);
  // No calls and no watch list means no start/sit board, no fantasy-desk link
  // and no watch-list heading to render.
  assert.equal(monday.calls, undefined);
  assert.equal(monday.callsScope, undefined);
  assert.equal(monday.drives, undefined);
  assert.equal(monday.fantasyDeskUrl, undefined);
});
