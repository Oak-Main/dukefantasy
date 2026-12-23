import assert from "node:assert/strict";
import test from "node:test";
import { cpSync, existsSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { networkKey, publicationWindow, resolveBroadcast, retimeUnpublished, selectSlate } from "../scripts/weekly-slate.mjs";

import { materializeVerifiedSnapshot } from "../scripts/verified-snapshot.mjs";

const manifest = JSON.parse(readFileSync(new URL("../data/content-refresh/current.json", import.meta.url), "utf8"));
const editorial = JSON.parse(readFileSync(new URL("../data/content-refresh/current-editorial.json", import.meta.url), "utf8"));
const injuryDoc = JSON.parse(readFileSync(new URL("../data/injury-research/current.json", import.meta.url), "utf8"));
const snapshot = JSON.parse(
  readFileSync(new URL(`../data/content-refresh/${manifest.snapshot}`, import.meta.url), "utf8"),
);

// Every case below is written against the edition that is published now, so
// the gate can be exercised again next week without rewriting the tests.
const editionWeek = editorial.week;
const weekInPlay = snapshot.season.currentWeek;
const injuryWeek = injuryDoc.week;
const inactiveWeek = editorial.inactives[0].week;
const practiceWeek = editorial.practiceReports[0].week;
const observation = injuryDoc.watch[0].observed_at;
const afterCutoff = new Date(Date.parse(manifest.cutoffUtc) + 3_600_000).toISOString();
const beforeObservation = new Date(Date.parse(observation) - 60_000).toISOString();

function withCandidate(change) {
  const root = mkdtempSync(join(tmpdir(), "duke-weekly-negative-"));
  try {
    for (const path of ["data/content-refresh/current.json", `data/content-refresh/${manifest.snapshot}`, "data/content-refresh/current-editorial.json", "data/injury-research/current.json", "data/fantasy-desk/current.json"]) {
      mkdirSync(join(root, path, ".."), { recursive: true });
      copyFileSync(new URL(`../${path}`, import.meta.url), join(root, path));
    }
    mkdirSync(join(root, "lib"));
    writeFileSync(join(root, "lib/nfl-generated.ts"), "previous-good-output");
    const edit = (path, mutate) => { const value = JSON.parse(readFileSync(join(root, path), "utf8")); mutate(value); writeFileSync(join(root, path), JSON.stringify(value)); };
    change(edit);
    assert.throws(() => materializeVerifiedSnapshot(root));
    assert.equal(readFileSync(join(root, "lib/nfl-generated.ts"), "utf8"), "previous-good-output");
  } finally { rmSync(root, { recursive: true, force: true }); }
}

test("the materializer fails atomically for a missing source or a future report week", () => {
  withCandidate(edit => edit("data/injury-research/current.json", doc => { doc.watch[0].sources = []; }));
  withCandidate(edit => edit("data/injury-research/current.json", doc => { doc.week = weekInPlay + 1; }));
});

test("an injury module that lags the week in play keeps its own dated record", () => {
  const root = mkdtempSync(join(tmpdir(), "duke-weekly-lagging-"));
  try {
    for (const path of ["data/content-refresh/current.json", `data/content-refresh/${manifest.snapshot}`, "data/content-refresh/current-editorial.json", "data/injury-research/current.json", "data/fantasy-desk/current.json"]) {
      mkdirSync(join(root, path, ".."), { recursive: true });
      copyFileSync(new URL(`../${path}`, import.meta.url), join(root, path));
    }
    mkdirSync(join(root, "lib"));
    const snapshotDoc = JSON.parse(readFileSync(join(root, `data/content-refresh/${manifest.snapshot}`), "utf8"));
    const editorialDoc = JSON.parse(readFileSync(join(root, "data/content-refresh/current-editorial.json"), "utf8"));
    // Exercise a lagging report even if the real desk has since caught up.
    snapshotDoc.season.currentWeek = Math.max(snapshotDoc.season.currentWeek, injuryWeek + 1);
    editorialDoc.week = Math.max(editorialDoc.week, snapshotDoc.season.currentWeek);
    writeFileSync(join(root, `data/content-refresh/${manifest.snapshot}`), JSON.stringify(snapshotDoc));
    writeFileSync(join(root, "data/content-refresh/current-editorial.json"), JSON.stringify(editorialDoc));
    materializeVerifiedSnapshot(root);
    const written = readFileSync(join(root, "lib/nfl-generated.ts"), "utf8");
    assert.ok(written.includes(`"currentWeek":${snapshotDoc.season.currentWeek}`), "the week in play must not move");
    const payload = JSON.parse(written.split("export default ")[1].replace(/;\s*$/, ""));
    assert.equal(payload.injuryResearch.week, injuryWeek);
    assert.equal(payload.injuryResearch.as_of, injuryDoc.as_of);
    assert.equal(JSON.parse(readFileSync(join(root, "data/content-refresh/current-editorial.json"))).week, editorialDoc.week);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("an ACTIVE guess or impossible designation date cannot publish", () => {
  for (const patch of [{ published_status: "ACTIVE" }, { designation_date: "2026-02-30" }, { designation_week: injuryWeek - 1 }]) {
    withCandidate(edit => edit("data/injury-research/current.json", doc => Object.assign(doc.watch[0], patch)));
  }
});

test("last week's fantasy board cannot become a current edition", () => {
  withCandidate(edit => edit("data/fantasy-desk/current.json", doc => { doc.start_sit = { as_of: "2026-10-20", week: editionWeek - 1, positions: [], tough_calls: [] }; }));
});

test("partial or duplicate schedule inputs preserve the prior generated output", () => {
  withCandidate(edit => edit(`data/content-refresh/${manifest.snapshot}`, doc => { doc.schedule.pop(); }));
  withCandidate(edit => edit(`data/content-refresh/${manifest.snapshot}`, doc => { doc.schedule[1] = doc.schedule[0]; }));
});

test("incomplete or misidentified inactive lists cannot publish", () => {
  for (const patch of [{ complete: false }, { week: inactiveWeek + 1 }, { sources: [] }, { publishedAt: "2026-10-23T00:16:00Z", checkedAt: "2026-10-23T00:16:01Z" }]) {
    withCandidate(edit => edit("data/content-refresh/current-editorial.json", doc => Object.assign(doc.inactives[0], patch)));
  }
  withCandidate(edit => edit("data/content-refresh/current-editorial.json", doc => doc.inactives.push(doc.inactives[0])));
});

test("playoff claims require an official confirmation and completed triggering games", () => {
  const pending = snapshot.schedule.find(game => game.week === weekInPlay && game.status !== "final");
  const claim = {
    teamSlug: pending.awaySlug, week: pending.week, kind: "playoff_berth",
    heading: "Example postseason berth", detail: "Synthetic gate input",
    confirmedAt: manifest.cutoffUtc, triggerGameIds: [pending.id],
    officialSource: "https://www.nfl.com/standings/playoff-picture",
    sources: ["https://www.nfl.com/standings/playoff-picture", "https://www.espn.com/test-confirmation"],
  };
  withCandidate(edit => edit("data/content-refresh/current-editorial.json", doc => { doc.confirmedPlayoffClinches = [claim]; }));
  withCandidate(edit => edit("data/content-refresh/current-editorial.json", doc => {
    doc.confirmedPlayoffClinches = [{ ...claim, triggerGameIds: [snapshot.schedule.find(game => game.status === "final").id], sources: ["https://www.espn.com/test-confirmation"] }];
  }));
});

test("future, impossible, wrong-team or wrong-week practices fail atomically", () => {
  for (const patch of [{ date: "2099-01-01" }, { date: "2026-02-30" }, { week: practiceWeek + 1 }, { week: editionWeek + 1 }, { team_slug: "not-an-nfl-team" }, { checkedAt: "2099-01-01T00:00:00Z" }, { checkedAt: "2026-10-18T00:00:00Z" }, { checkedAt: "2026-02-30T00:00:00Z" }]) withCandidate(edit => edit("data/content-refresh/current-editorial.json", doc => Object.assign(doc.practiceReports[0], patch)));
  withCandidate(edit => edit("data/content-refresh/current.json", doc => { doc.cutoffUtc = "2000-01-01T00:00:00Z"; }));
});

test("transaction and observation timestamps cannot escape the recorded edition", () => {
  const tomorrow = new Date(Date.parse(`${manifest.sourceAsOf}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
  for (const date of ["2099-01-01", "2026-02-30", tomorrow]) withCandidate(edit => edit("data/content-refresh/current-editorial.json", doc => Object.assign(doc.transactions.moves[0], { date })));
  withCandidate(edit => edit("data/content-refresh/current.json", doc => { doc.cutoffUtc = "2099-01-01T00:00:00Z"; }));
  withCandidate(edit => edit("data/content-refresh/current.json", doc => { doc.cutoffUtc = "2026-02-30T00:00:00Z"; }));
  withCandidate(edit => edit("data/injury-research/current.json", doc => { doc.watch[0].observed_at = "2099-01-01T00:00:00Z"; }));
  withCandidate(edit => edit("data/content-refresh/current-editorial.json", doc => { doc.reserveStatuses.at(-1).checkedAt = afterCutoff; }));
});

test("timezone-less and impossible evidence timestamps fail consistently", () => {
  for (const timestamp of ["2026-10-28T20:00:00", "2026-02-30T20:00:00Z", "2026-10-28", "2026-10-28T24:00:00Z"]) {
    withCandidate(edit => edit("data/injury-research/current.json", doc => { doc.watch[0].observed_at = timestamp; }));
    withCandidate(edit => edit("data/content-refresh/current-editorial.json", doc => { doc.inactives[0].checkedAt = timestamp; }));
    withCandidate(edit => edit("data/content-refresh/current.json", doc => { doc.cutoffUtc = timestamp; }));
  }
});

test("inactive retrieval and injury metadata cannot exceed their advertised cutoffs", () => {
  withCandidate(edit => edit("data/content-refresh/current-editorial.json", doc => { doc.inactives[0].checkedAt = afterCutoff; }));
  withCandidate(edit => edit("data/content-refresh/current.json", doc => { doc.sourceCutoffs.targetedInjuryUtc = "2099-01-01T00:00:00Z"; }));
  withCandidate(edit => edit("data/content-refresh/current.json", doc => { doc.sourceCutoffs.targetedInjuryUtc = beforeObservation; }));
});

test("the published edition keeps 272 games and separates the week in play from the edition week", () => {
  assert.equal(snapshot.schedule.length, 272);
  assert.equal(new Set(snapshot.schedule.map((game) => game.id)).size, 272);
  assert.equal(snapshot.season.currentWeek, weekInPlay);
  assert.ok(editionWeek === weekInPlay || editionWeek === weekInPlay + 1);
  // Every week before the week in play must be complete.
  for (const game of snapshot.schedule) {
    if (game.week >= weekInPlay || game.status === "final") continue;
    assert.match(game.statusDetail, /postpone|cancel|delay|suspend/i, `${game.id}: week ${game.week} is not final`);
  }
});


test("Tuesday selects Week 10 only after all Week 9 games finish; a preview may stay one week ahead", () => {
  const source = JSON.parse(readFileSync(new URL("../data/content-refresh/2026-11-05/snapshot.json", import.meta.url)));
  const games = source.schedule;
  games.find(g => g.week === 9).status = "final";
  assert.deepEqual(selectSlate(games, 18, 10, null), { weekInPlay: 9, completedWeek: 8, editionWeek: 10 });
  for (const game of games.filter(g => g.week === 9)) game.status = "final";
  assert.deepEqual(selectSlate(games, 18, 10, null), { weekInPlay: 10, completedWeek: 9, editionWeek: 10 });
  const postponed = games.find(g => g.week === 9);
  Object.assign(postponed, { status: "scheduled", statusDetail: "Postponed" });
  games.find(g => g.week === 10).status = "in_progress";
  assert.deepEqual(selectSlate(games, 18, 10, null), { weekInPlay: 10, completedWeek: 8, editionWeek: 10 });
  assert.throws(() => selectSlate(games, 18, 10, 12));
  assert.throws(() => selectSlate(games, 18, 10, 9));
  assert.deepEqual(publicationWindow(null, new Date("2026-11-10T07:59:00Z")), { day: "2026-11-09", ended: false });
  assert.deepEqual(publicationWindow(null, new Date("2026-11-10T14:00:00Z")), { day: "2026-11-10", ended: false });
  assert.throws(() => publicationWindow("2026-11-10", new Date("2026-11-10T07:59:00Z")), /future edition/);
  assert.equal(publicationWindow(null, new Date("2027-02-16T07:59:59Z")).ended, false);
  assert.equal(publicationWindow(null, new Date("2027-02-16T08:00:00Z")).ended, true);
  assert.throws(() => publicationWindow("2026-02-30"));
});

test("the network ruling must match the game and the current league primary", () => {
  const rule = JSON.parse(readFileSync(new URL("../data/content-refresh/broadcast-reviews.json", import.meta.url)))["401873042"];
  const game = { broadcast: "FOX", networks: ["FOX", "ESPN2"], awaySlug: rule.away, homeSlug: rule.home, date: rule.date };
  assert.equal(resolveBroadcast(game, ["CBS", "ESPN2"], rule).broadcast, "CBS");
  const simulcastGame = { ...game, broadcast: "ESPN", networks: ["ESPN", "ABC", "Disney+"] };
  assert.deepEqual(resolveBroadcast(simulcastGame, ["ESPN", "ABC"], null).networks, ["ESPN", "ABC"]);
  const bills = JSON.parse(readFileSync(new URL("../data/content-refresh/broadcast-reviews.json", import.meta.url)))["401873051"];
  const buffalo = { ...simulcastGame, awaySlug: bills.away, homeSlug: bills.home, date: bills.date };
  assert.deepEqual(resolveBroadcast(buffalo, ["ESPN"], bills).networks, ["ESPN", "ABC"]);
  assert.deepEqual(resolveBroadcast({ ...buffalo, date: "2026-11-12" }, ["ESPN"], bills).networks, ["ESPN"]);
  assert.equal(resolveBroadcast(game, ["NBC", "ESPN2"], rule).broadcast, null);
  assert.equal(resolveBroadcast({ ...game, date: "2026-11-15" }, ["CBS"], rule).broadcast, null);
});

test("November 10 replay writes a verifiable draft, rejects conflicting finals, and preserves a dated injury module", () => {
  const root = mkdtempSync(join(tmpdir(), "duke-weekly-replay-"));
  const source = fileURLToPath(new URL("..", import.meta.url));
  const write = (path, value) => { mkdirSync(join(root, path, ".."), { recursive: true }); writeFileSync(join(root, path), JSON.stringify(value)); };
  const read = path => JSON.parse(readFileSync(join(root, path), "utf8"));
  const run = (script, args = [], env = {}) => spawnSync(process.execPath,
    ["--import", new URL("./fixtures/weekly-feeds.mjs", import.meta.url).href, "scripts/" + script, ...args],
    { cwd: root, env: { ...process.env, ...env }, encoding: "utf8", timeout: 20_000 });
  try {
    cpSync(join(source, "scripts"), join(root, "scripts"), { recursive: true });
    mkdirSync(join(root, "lib"));
    mkdirSync(join(root, "data/content-refresh/2026-11-05"), { recursive: true });
    for (const file of ["2026-11-05/snapshot.json", "2026-11-05/review.json", "broadcast-reviews.json", "broadcast-evidence.json"]) copyFileSync(join(source, "data/content-refresh", file), join(root, "data/content-refresh", file));
    write("data/content-refresh/current.json", { sourceAsOf: "2026-11-05", snapshot: "2026-11-05/snapshot.json", sourceCutoffs: { targetedInjuryUtc: "2026-10-28T20:34:19Z" } });
    write("data/content-refresh/current-editorial.json", { week: 10, moduleSources: { injuries: { sourceAsOf: "2026-10-20" } } });
    write("data/injury-research/current.json", { week: 8, as_of: "2026-10-20", watch: [], ledger: [] });
    write("data/fantasy-desk/current.json", { waiver:null, start_sit:null, rookie:null, trade:null });
    const invalid = run("refresh-weekly-edition.mjs", ["--week="], { FIXTURE_MISMATCH: "true" });
    assert.equal(invalid.status, 1); assert.match(invalid.stderr, /final score disagrees/);
    assert.equal(existsSync(join(root, "data/content-refresh/2026-11-10")), false);
    for (const [toggle, message] of [["FIXTURE_PARTIAL", /272 regular-season games/], ["FIXTURE_PHASE", /an active game/], ["FIXTURE_LIVE_NONFINAL", /an active game/], ["FIXTURE_SCORE_LINK", /final-score link disagrees/], ["FIXTURE_MISSING_LINK", /lacks a matching NFL final-score link/]]) {
      const broken = run("refresh-weekly-edition.mjs", ["--week="], { [toggle]: "true" });
      assert.equal(broken.status, 1); assert.match(broken.stderr, message);
      assert.equal(existsSync(join(root, "data/content-refresh/2026-11-10")), false);
    }
    const liveReview = run("refresh-weekly-edition.mjs", ["--week=", "--game-day-review", "--dry-run"], {
      FIXTURE_GAME_DAY_LIVE: "true", FIXTURE_CLOCK: "2026-11-10T02:00:00Z",
    });
    assert.equal(liveReview.status, 0, liveReview.stdout + liveReview.stderr);
    assert.match(liveReview.stdout, /Dry run/);
    assert.equal(existsSync(join(root, "data/content-refresh/2026-11-09")), false);
    const previousManifest = read("data/content-refresh/current.json");
    const previousEditorial = read("data/content-refresh/current-editorial.json");
    const activeEdition = run("refresh-weekly-edition.mjs", ["--week=", "--game-day-review"], {
      FIXTURE_GAME_DAY_LIVE: "true", FIXTURE_CLOCK: "2026-11-10T02:00:00Z",
    });
    assert.equal(activeEdition.status, 0, activeEdition.stdout + activeEdition.stderr);
    const activeSnapshot = read("data/content-refresh/2026-11-09/snapshot.json");
    const activeGame = activeSnapshot.schedule.find(game => game.id === "401873051");
    assert.equal(activeGame.status, "in_progress");
    assert.equal(activeGame.awayScore, null);
    assert.equal(activeGame.homeScore, null);
    assert.match(activeGame.statusDetail, /at 8:15 PM EST/);
    assert.equal(read("data/content-refresh/2026-11-09/review.json").gameDayReview, true);
    const activeGate = run("verify-weekly-edition.mjs", [], { FIXTURE_CLOCK: "2026-11-10T02:01:00Z" });
    assert.equal(activeGate.status, 0, activeGate.stdout + activeGate.stderr);
    const activePinned = run("verify-nfl-dataset.mjs", ["--evidence", "data/content-refresh/2026-11-09/espn-verification.json"], { FIXTURE_CLOCK: "2026-11-10T02:01:00Z" });
    assert.equal(activePinned.status, 0, activePinned.stdout + activePinned.stderr);
    write("data/content-refresh/current.json", previousManifest);
    write("data/content-refresh/current-editorial.json", previousEditorial);
    rmSync(join(root, "data/content-refresh/2026-11-09"), { recursive: true, force: true });
    const contradictory = run("refresh-weekly-edition.mjs", ["--week=", "--game-day-review", "--dry-run"], { FIXTURE_PHASE: "true" });
    assert.equal(contradictory.status, 1);
    assert.match(contradictory.stderr, /an active game/);
    const entry = read("data/content-refresh/current.json");
    const injuryInput = read("data/injury-research/current.json");
    write("data/injury-research/current.json", { ...injuryInput, week: 16 });
    const badModule = run("refresh-weekly-edition.mjs", ["--week="]);
    assert.equal(badModule.status, 1); assert.deepEqual(read("data/content-refresh/current.json"), entry);
    assert.equal(existsSync(join(root, "data/content-refresh/2026-11-10")), false);
    write("data/injury-research/current.json", injuryInput);
    // Thursday's one final must not mark the whole week complete. Run the
    // actual generator and follow with an explicitly reviewed same-day revision.
    const partial = run("refresh-weekly-edition.mjs", ["--week="], { FIXTURE_PARTIAL_FINALS: "true" });
    assert.equal(partial.status, 0, partial.stdout + partial.stderr);
    const partialSnapshot = read("data/content-refresh/2026-11-10/snapshot.json");
    assert.equal(partialSnapshot.season.currentWeek, 9);
    assert.equal(partialSnapshot.schedule.filter(g => g.week === 9 && g.status === "final").length, 1);
    assert.equal(read("data/content-refresh/2026-11-10/review.json").completedWeek, 8);
    assert.equal(read("data/injury-research/current.json").as_of, injuryInput.as_of);
    const initialPartialManifest = read("data/content-refresh/current.json");
    const earlyRetry = run("refresh-weekly-edition.mjs", [], { FIXTURE_CLOCK: "2026-11-10T15:00:00Z" });
    assert.equal(earlyRetry.status, 0);
    assert.match(earlyRetry.stdout, /already has an edition/);
    assert.deepEqual(read("data/content-refresh/current.json"), initialPartialManifest);
    const verifiedList = {
      gameId: "401873051", week: 9, teamSlug: "buffalo-bills", complete: true,
      publishedAt: "2026-11-10T00:00:00Z", checkedAt: "2026-11-10T00:05:00Z",
      players: [{ name: "Example Player", designation: "inactive" }],
      sources: ["https://www.buffalobills.com/news/test-inactive-list", "https://www.espn.com/test-inactive-list"],
    };
    write("reviewed-inactives.json", [verifiedList]);
    const inactiveReview = run("refresh-weekly-edition.mjs", ["--week=", "--revise-current", "--game-day-review", "--inactives-file=reviewed-inactives.json"], {
      FIXTURE_PARTIAL_FINALS: "true", FIXTURE_CLOCK: "2026-11-10T14:30:00Z",
    });
    assert.equal(inactiveReview.status, 0, inactiveReview.stdout + inactiveReview.stderr);
    assert.equal(read("data/content-refresh/2026-11-10/review.json").gameDayReview, true);
    assert.deepEqual(read("data/content-refresh/current-editorial.json").inactives, [verifiedList]);
    assert.equal(read("data/content-refresh/current-editorial.json").moduleSources.inactives.sourceAsOf, "2026-11-09");
    const partialManifest = read("data/content-refresh/current.json");
    assert.ok(Date.parse(partialManifest.cutoffUtc) > Date.parse(initialPartialManifest.cutoffUtc));
    const ok = run("refresh-weekly-edition.mjs", ["--week=", "--revise-current"], { FIXTURE_CLOCK: "2026-11-10T15:00:00Z" });
    assert.equal(ok.status, 0, ok.stdout + ok.stderr);
    const dir = "data/content-refresh/2026-11-10";
    const review = read(dir + "/review.json");
    assert.equal(review.week, 10); assert.equal(review.completedWeek, 9);
    assert.equal(review.baseline.snapshot, "2026-11-05/snapshot.json");
    assert.equal(review.revision.priorCutoffUtc, partialManifest.cutoffUtc);
    assert.equal(review.revision.finalIds.length, partialSnapshot.schedule.filter(g => g.status === "final").length);
    assert.equal(review.totals.finals, 136); assert.equal(review.totals.weekFinals, 15);
    assert.equal(review.gameEvidence["401873042"].primaryUSNetwork, "CBS");
    assert.equal(read("data/content-refresh/current.json").sourceCutoffs.completeInjuryReviewDate, "2026-10-20");
    assert.match(readFileSync(join(root, dir, "pr-body.md"), "utf8"), /Week 9 finals backfilled: 15/);
    for (const script of ["verify-weekly-edition.mjs", "verify-nfl-dataset.mjs"]) {
      const args = script === "verify-nfl-dataset.mjs" ? ["--evidence", dir + "/espn-verification.json"] : [];
      const gate = run(script, args, { FIXTURE_CLOCK: "2026-11-10T15:01:00Z" });
      assert.equal(gate.status, 0, gate.stdout + gate.stderr);
    }
    const regressed = run("verify-nfl-dataset.mjs", [], { FIXTURE_PARTIAL_FINALS: "true", FIXTURE_CLOCK: "2026-11-10T15:01:00Z" });
    assert.equal(regressed.status, 1);
    assert.match(regressed.stdout, /a baked final is no longer final/);
    const beforeRetry = readFileSync(join(root, dir, "snapshot.json"), "utf8");
    const retry = run("refresh-weekly-edition.mjs"); assert.equal(retry.status, 0); assert.match(retry.stdout, /already has an edition/);
    assert.equal(readFileSync(join(root, dir, "snapshot.json"), "utf8"), beforeRetry);
    const stop = run("refresh-weekly-edition.mjs", [], { FIXTURE_CLOCK: "2027-02-16T14:00:00Z" });
    assert.equal(stop.status, 0); assert.match(stop.stdout, /window closed/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("a later week's flexed kickoff takes ESPN's new timing; published records never change", () => {
  const compiled = {
    id: "401873069", date: "2026-11-22", week: 11, kickoffUtc: "2026-11-22T18:00Z", timeTbd: false,
    kickoffLabel: "Sun · 2026-11-22 · 1:00 PM ET", awaySlug: "jacksonville-jaguars", homeSlug: "new-york-giants",
    status: "scheduled", statusDetail: "Sun, November 22nd at 1:00 PM EST", awayScore: null, homeScore: null,
    broadcast: "CBS", venue: "MetLife Stadium",
  };
  const fresh = {
    ...compiled, kickoffUtc: "2026-11-22T21:25Z", kickoffLabel: "Sun · 2026-11-22 · 4:25 PM ET",
    statusDetail: "Sun, November 22nd at 4:25 PM EST", broadcast: "FOX", networks: ["FOX"], city: "East Rutherford",
  };
  const { record, retimed } = retimeUnpublished(compiled, fresh, 10);
  assert.equal(retimed, true);
  assert.equal(record.kickoffUtc, "2026-11-22T21:25Z");
  assert.equal(record.kickoffLabel, "Sun · 2026-11-22 · 4:25 PM ET");
  assert.equal(record.statusDetail, "Sun, November 22nd at 4:25 PM EST");
  assert.equal(record.broadcast, "FOX");
  assert.deepEqual(Object.keys(record), Object.keys(compiled), "the compiled record keeps its shape");
  assert.equal(record.venue, "MetLife Stadium");

  // A network move without a new kickoff counts too (Seahawks at Panthers, Week 17: FOX to CBS).
  const moved = retimeUnpublished({ ...compiled, broadcast: "CBS" }, { ...compiled, broadcast: "FOX" }, 10);
  assert.equal(moved.retimed, true);
  assert.equal(moved.record.broadcast, "FOX");
  assert.equal(moved.record.kickoffUtc, compiled.kickoffUtc);
  assert.equal(retimeUnpublished({ ...compiled, broadcast: "FOX" }, { ...compiled, broadcast: "Fox" }, 10).retimed, false);

  // Unchanged timing, the edition's own weeks, published records and non-scheduled games stay as they are.
  assert.equal(retimeUnpublished(compiled, { ...compiled }, 10).retimed, false);
  assert.equal(retimeUnpublished({ ...compiled, broadcast: "FOX" }, { ...compiled, broadcast: null }, 10).retimed, false);
  assert.equal(retimeUnpublished(compiled, fresh, 11).retimed, false);
  const published = { ...compiled, verification: "two_publishers", sources: ["https://www.nfl.com/", "https://www.espn.com/"] };
  assert.equal(retimeUnpublished(published, fresh, 10).record, published);
  assert.equal(retimeUnpublished(compiled, { ...fresh, status: "in_progress" }, 10).retimed, false);
  assert.throws(() => retimeUnpublished(compiled, { ...fresh, id: "1" }, 10));
});

test("a casing-only network difference is one network and publishes the league's spelling", () => {
  // 401873079 on 2026-11-24: ESPN "Netflix", NFL.com "NETFLIX" was withheld as a conflict.
  const game = { id: "401873079", date: "2026-11-25", awaySlug: "green-bay-packers", homeSlug: "los-angeles-rams", broadcast: "netflix", networks: ["netflix"] };
  for (const espn of ["netflix", "NETFLIX", "  Netflix ", "Ｎｅｔｆｌｉｘ"]) {
    const tv = resolveBroadcast({ ...game, broadcast: espn, networks: [espn] }, ["Netflix"], undefined);
    assert.deepEqual(tv, { broadcast: "Netflix", networks: ["Netflix"], conflict: null }, JSON.stringify(espn));
  }
  // The raw 2026-11-24 receipt values no longer conflict; the league's value is the one kept.
  assert.equal(resolveBroadcast({ ...game, broadcast: "Netflix" }, ["NETFLIX"], undefined).conflict, null);
  assert.equal(networkKey(" NFL \t Network "), networkKey("nfl network"));
  assert.deepEqual(resolveBroadcast({ ...game, broadcast: "nfl  network", networks: [] }, ["NFL Network"], undefined).networks, ["NFL Network"]);
});

test("different networks still block after normalization", () => {
  const game = { id: "401873079", date: "2026-11-25", awaySlug: "green-bay-packers", homeSlug: "los-angeles-rams", broadcast: "Netflix", networks: ["Netflix"] };
  for (const nfl of ["NBC", "Prime Video", "Netflix 2", "NFL Network"]) {
    assert.deepEqual(resolveBroadcast(game, [nfl], undefined), {
      broadcast: null, networks: [],
      conflict: { field: "primary_network", espn: "Netflix", nflCom: nfl, resolution: "withheld" },
    });
  }
  // One publisher silent is still a conflict, not agreement.
  assert.equal(resolveBroadcast(game, [], undefined).broadcast, null);
  assert.equal(resolveBroadcast({ ...game, broadcast: null }, ["Netflix"], undefined).conflict.resolution, "withheld");
  // A matching secondary does not establish the primary.
  assert.equal(resolveBroadcast({ ...game, broadcast: "NBC", networks: ["NBC", "Netflix"] }, ["Netflix", "NBC"], undefined).broadcast, null);
});

test("the current edition shows Netflix for Packers at Rams and NBC for Chiefs at Bills, kickoffs unchanged", () => {
  const json = path => JSON.parse(readFileSync(new URL(`../data/content-refresh/${path}`, import.meta.url)));
  const games = new Map(json(json("current.json").snapshot).schedule.map(game => [game.id, game]));
  const rams = games.get("401873079");
  assert.equal(rams.broadcast, "Netflix");
  assert.deepEqual(rams.networks, ["Netflix"]);
  assert.equal(rams.kickoffUtc, "2026-11-26T01:00Z");
  assert.equal(rams.kickoff_pt, "Wed, Nov 25, 5:00 PM PT");
  assert.equal(rams.source_conflicts, undefined);
  const bills = games.get("401873082");
  assert.deepEqual([bills.awaySlug, bills.homeSlug], ["kansas-city-chiefs", "buffalo-bills"]);
  assert.equal(bills.broadcast, "NBC");
  assert.deepEqual(bills.networks, ["NBC"]);
  assert.equal(bills.kickoffUtc, "2026-11-27T01:20Z");
  assert.equal(bills.kickoff_pt, "Thu, Nov 26, 5:20 PM PT");
  const monday = games.get("401873078");
  assert.deepEqual([monday.status, monday.awaySlug, monday.awayScore, monday.homeSlug, monday.homeScore],
    ["final", "cincinnati-bengals", 20, "washington-commanders", 22]);
});
