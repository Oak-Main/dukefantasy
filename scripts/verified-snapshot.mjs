import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { isCalendarDate, isEvidenceTimestamp, validateDesignationPhase, validatePublicationDates } from "./week7-publication-dates.mjs";
import { publisher } from "./week7-evidence.mjs";

/** A release build must reproduce reviewed data, never silently replace it with
 * a single-provider pull or give old editorial inputs a new source timestamp. */
// The existing edition mixes unverified scoreboard results, teams and logos.
export function requirePublishableEdition() {
  throw new Error("Item 103: mixed NFL edition unavailable. Keep the last snapshot as private evidence.");
}

export function materializeVerifiedSnapshot(root) {
  requirePublishableEdition();
  const read = (file) => JSON.parse(readFileSync(join(root, file), "utf8"));
  const manifest = read("data/content-refresh/current.json");
  if (!/^\d{4}-\d{2}-\d{2}\/snapshot\.json$/.test(manifest.snapshot)) throw new Error("Invalid snapshot path");
  const snapshot = read(`data/content-refresh/${manifest.snapshot}`);
  const injuryResearch = read("data/injury-research/current.json");
  const fantasyDesk = read("data/fantasy-desk/current.json");
  const editorial = read("data/content-refresh/current-editorial.json");
  validatePublicationDates({ injury: injuryResearch, editorial }, manifest);
  for (const row of [...injuryResearch.ledger, ...injuryResearch.watch, ...(editorial.reserveStatuses ?? []), ...(editorial.practiceReports ?? []), ...(editorial.transactions?.moves ?? []), ...(editorial.statLeaders ?? [])]) {
    if (!Array.isArray(row.sources) || new Set(row.sources.map(publisher)).size < 2) throw new Error("Published records require two HTTPS publisher families");
  }
  const cutoff = manifest.cutoffUtc == null ? null : Date.parse(manifest.cutoffUtc);
  if (cutoff != null && (!isEvidenceTimestamp(manifest.cutoffUtc) || cutoff > Date.now())) throw new Error("Release cutoff must be a real nonfuture timestamp");
  const checkedTimestamp = (value, day) => {
    if (!isEvidenceTimestamp(value) || Date.parse(value) > Date.now() || (cutoff != null && Date.parse(value) > cutoff)) throw new Error("Observation timestamp exceeds the release cutoff or is invalid");
    if (day && new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date(value)) < day) throw new Error("Observation timestamp precedes the reported date");
  };
  if (manifest.sourceCutoffs) {
    if ((!isEvidenceTimestamp(manifest.sourceCutoffs.coreDatasetUtc) || Date.parse(manifest.sourceCutoffs.coreDatasetUtc) > cutoff) || manifest.sourceCutoffs.completeInjuryReviewDate !== injuryResearch.as_of) throw new Error("Module cutoff identities disagree with the publication inputs");
    checkedTimestamp(manifest.sourceCutoffs.coreDatasetUtc, manifest.sourceAsOf);
    checkedTimestamp(manifest.sourceCutoffs.targetedInjuryUtc);
    for (const row of injuryResearch.watch) if (row.observed_at != null && Date.parse(row.observed_at) > Date.parse(manifest.sourceCutoffs.targetedInjuryUtc)) throw new Error("Injury observation exceeds its targeted cutoff");
  }
  const todayEastern = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
  const releaseDay = manifest.cutoffUtc
    ? new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date(manifest.cutoffUtc))
    : manifest.sourceAsOf;
  for (const row of editorial.transactions?.moves ?? []) {
    if (!isCalendarDate(row.date) || row.date > todayEastern || row.date > manifest.sourceAsOf || row.date > releaseDay) throw new Error("Transaction dates must be real, nonfuture and within the release cutoff");
  }
  for (const row of editorial.reserveStatuses ?? []) if (row.checkedAt != null) checkedTimestamp(row.checkedAt, row.asOf);
  for (const row of injuryResearch.watch) if (row.observed_at != null) checkedTimestamp(row.observed_at, row.designation_date);
  for (const row of editorial.practiceReports ?? []) {
    if (!isCalendarDate(row.date) || row.date > todayEastern || row.date > manifest.sourceAsOf || row.date > releaseDay || !Number.isInteger(row.week) || row.week < 1 || row.week > editorial.week) throw new Error("Practice observations require real nonfuture dates within the release cutoff and official report week");
    const game = snapshot.schedule.find(game => game.week === row.week && [game.awaySlug, game.homeSlug].includes(row.team_slug));
    const gameDay = game && new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date(game.kickoffUtc));
    const daysBeforeGame = gameDay && (Date.parse(gameDay) - Date.parse(row.date)) / 86_400_000;
    // Historical reports retain their own week. An official game report window
    // spans the six preceding calendar days through that team's Eastern game day.
    if (!game || daysBeforeGame < 0 || daysBeforeGame > 6) throw new Error("Practice observation references the wrong team, date or official game week");
    if (row.checkedAt != null) checkedTimestamp(row.checkedAt, row.date);
  }
  for (const row of injuryResearch.watch) {
    validateDesignationPhase(row);
    if (row.designation_phase === "in_game") {
      const game = snapshot.schedule.find(game => String(game.id) === row.game_id);
      if (!game || game.week !== injuryResearch.week || ![game.awaySlug, game.homeSlug].includes(row.team_slug)) throw new Error("In-game injury status references the wrong game, team or week");
    }
    if (row.published_status != null && (!["OUT", "DOUBTFUL", "QUESTIONABLE", "NO_DESIGNATION"].includes(row.published_status) || row.designation_week !== injuryResearch.week || !isCalendarDate(row.designation_date))) {
      throw new Error("Official injury designations require a valid status, matching report week and dated source");
    }
  }
  const inactiveReportKeys = new Set();
  for (const report of editorial.inactives ?? []) {
    const reportKey = JSON.stringify([report.gameId, report.teamSlug]);
    if (inactiveReportKeys.has(reportKey)) throw new Error("Duplicate team inactive report for a fixture");
    inactiveReportKeys.add(reportKey);
    const game = snapshot.schedule.find(game => String(game.id) === report.gameId);
    if (!game || game.week !== report.week || ![game.awaySlug, game.homeSlug].includes(report.teamSlug)) throw new Error("Inactive report references the wrong game, team or official week");
    if (!report.complete || !Array.isArray(report.players) || new Set(report.players.map(player => player.name)).size !== report.players.length || report.players.some(player => !player.name || !["inactive", "emergency_qb"].includes(player.designation))) throw new Error("Inactive lists must be complete, unique and distinguish emergency quarterbacks");
    if (!Array.isArray(report.sources) || new Set(report.sources.map(publisher)).size < 2) throw new Error("Inactive lists require two HTTPS publisher families");
    checkedTimestamp(report.publishedAt); checkedTimestamp(report.checkedAt);
    const published = Date.parse(report.publishedAt), checked = Date.parse(report.checkedAt);
    if (!Number.isFinite(published) || !Number.isFinite(checked) || published > checked || checked > Date.now() || published > Date.parse(game.kickoffUtc) || published < Date.parse(game.kickoffUtc) - 2 * 3_600_000) throw new Error("Inactive lists require actual pre-kickoff publication and retrieval times");
  }
  const clinchKeys = new Set();
  for (const claim of editorial.confirmedPlayoffClinches ?? []) {
    const key = JSON.stringify([claim.teamSlug, claim.kind]);
    const team = snapshot.teams.find(row => row.slug === claim.teamSlug);
    if (clinchKeys.has(key) || !team || !Number.isInteger(claim.week) ||
        !["division_title", "playoff_berth"].includes(claim.kind) ||
        typeof claim.heading !== "string" || !claim.heading.trim() ||
        typeof claim.detail !== "string" || !claim.detail.trim()) {
      throw new Error("Playoff clinches require a unique team, official week, kind and confirmation");
    }
    clinchKeys.add(key);
    if (!Array.isArray(claim.sources) || new Set(claim.sources.map(publisher)).size < 2 ||
        !claim.sources.some(url => /^https:\/\/(www\.|media\.)?nfl\.com\//.test(url)) ||
        !claim.sources.includes(claim.officialSource)) {
      throw new Error("Confirmed playoff clinches require an official source, league evidence and two publisher families");
    }
    checkedTimestamp(claim.confirmedAt);
    if (!Array.isArray(claim.triggerGameIds) || !claim.triggerGameIds.length ||
        new Set(claim.triggerGameIds).size !== claim.triggerGameIds.length ||
        claim.triggerGameIds.some(id => {
          const game = snapshot.schedule.find(row => row.id === id);
          return !game || game.week !== claim.week || game.status !== "final" ||
            Date.parse(game.kickoffUtc) > Date.parse(claim.confirmedAt);
        })) {
      throw new Error("A confirmed playoff clinch requires its actual completed triggering fixture or fixtures");
    }
  }
  if (snapshot.teams.length !== 32 || snapshot.schedule.length !== 272 || new Set(snapshot.schedule.map(g => g.id)).size !== 272) {
    throw new Error("Incomplete verified NFL snapshot; keeping the previous generated file");
  }
  const sources = editorial.moduleSources;
  // The edition week and the week in play are different things. A Tuesday job
  // publishes the upcoming slate, so the edition may lead the
  // week in play by one; anything else is a defect. A module may lag the
  // edition as long as it keeps its own dated record (the site publishes
  // module source dates separately), but a module dated to a future week is a
  // defect. Requiring every module to carry the edition week is what stopped
  // the weekly job: each edition needed a same-week module to exist first.
  const editionWeek = editorial.week;
  const coversWeek = editionWeek === snapshot.season.currentWeek || editionWeek === snapshot.season.currentWeek + 1;
  if (sources.schedule.sourceAsOf !== snapshot.sourceAsOf || sources.injuries.sourceAsOf !== injuryResearch.as_of || (injuryResearch.week != null && (!Number.isInteger(injuryResearch.week) || injuryResearch.week < 1 || injuryResearch.week > editionWeek)) || !coversWeek) {
    throw new Error("Verified snapshot and injury report date/week do not match");
  }
  for (const [key, board] of Object.entries(fantasyDesk)) {
    const expectedWeek = key === "rookie" ? (snapshot.schedule.filter(game => game.status !== "final").reduce((earliest, game) => Math.min(earliest, game.week), snapshot.season.weeks + 1) - 1) : editorial.week;
    const boardWeek = key === "waiver" ? board?.week_adding_for : board?.week;
    if (board && (boardWeek !== expectedWeek || !isCalendarDate(board.as_of) || board.as_of > manifest.sourceAsOf)) {
      throw new Error("Fantasy board belongs to another source date/week");
    }
  }
  for (const source of Object.values(sources)) {
    if (source.sourceAsOf && source.sourceAsOf > manifest.sourceAsOf) throw new Error("Module date is newer than the release date");
  }
  const publicationId = createHash("sha256").update(JSON.stringify({ snapshot, injuryResearch, fantasyDesk, editorial })).digest("hex");
  const payload = { ...snapshot, injuryResearch, fantasyDesk, publicationId };
  // One write, only after all reads and validation succeed. generatedAt remains
  // the source collection time, even when a release is built again tomorrow.
  writeFileSync(join(root, "lib/nfl-generated.ts"),
    `// GENERATED from the reviewed data/content-refresh snapshot.\n// Source collection time is preserved across builds.\n// biome-ignore lint: generated file\nexport default ${JSON.stringify(payload)};\n`);
  console.log(`Verified snapshot: ${manifest.sourceAsOf}, Week ${snapshot.season.currentWeek}, 272 games; source timestamps preserved.`);
}
