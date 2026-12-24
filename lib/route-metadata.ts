import { injuryReportWeek, lastCompletedWeek, moduleSources, refreshAsOf, refreshWeek, weekInPlay } from "./content-refresh.ts";

/* The injury route's copy follows the published module: a weekly report that
   covers the league cannot be titled for one game. */
const injuryTitle = "NFL Injury Report, Game-Day Inactives & Archive";
/* Depth players are published too, so the description says the report leads with
   starters and key players rather than that it covers only them. The ledger
   sentence is dropped when the module publishes no review date instead of
   rendering "reviewed not published". */
const injuryCoverage = injuryReportWeek
  ? `Week ${injuryReportWeek} injury reporting with starters and key players first, each carried by at least two publisher families, plus archived reporting.`
  : "Dated injury reporting with archived coverage.";
const injuryLedger = moduleSources.injuries.sourceAsOf ? ` The full ledger was reviewed ${moduleSources.injuries.sourceAsOf}.` : "";
const injuryDescription = `Current ESPN injury statuses by game, plus dated game-day inactives and in-game injury exits. ${injuryCoverage}${injuryLedger}`;

export const routeSearchCopy: Record<string, { title: string; description: string }> = {
  "/": { title: `NFL Week ${refreshWeek} Schedule, Results & Fantasy Watch`, description: `Plan NFL Week ${refreshWeek} with kickoff times, TV networks, results, standings and sourced fantasy guidance. Latest verified update ${refreshAsOf}; module source dates vary.` },
  "/scores": { title: lastCompletedWeek ? `NFL Scores: Week ${lastCompletedWeek} Finals & Week ${weekInPlay} Games` : `NFL Scores: Week ${weekInPlay} Games`, description: `The Week ${weekInPlay} scoreboard includes Eastern kickoff times and verified results as games finish.` },
  "/schedule": { title: `2026 NFL Schedule & Week ${refreshWeek} TV Networks`, description: `The Week ${refreshWeek} slate includes dates, byes, TV networks and Eastern kickoff times. Later fixtures are subject to flex scheduling.` },
  "/fantasy-desk": { title: `Week ${refreshWeek} Fantasy Desk: Byes & Lineup Planning`, description: `Plan NFL Week ${refreshWeek} around byes and kickoff windows. Check dated injury reporting and the publication status of waiver, start/sit, rookie and trade boards.` },
  "/injuries": { title: injuryTitle, description: injuryDescription },
  "/dfs": { title: "NFL Fantasy Projections & Published-Pick Ledger", description: "How Duke Fantasy publishes and grades pregame picks. Accuracy metrics appear only when real published projections can be evaluated." },
  "/data-sources": { title: "NFL Data Sources, Verification & Freshness", description: "Source dates, collection times, corroboration standards and coverage limits for Duke Fantasy's NFL schedule, results, injuries and fantasy research." },
  "/transactions": { title: "NFL Transactions: Dated October 14–28 Coverage", description: "35 corroborated NFL roster announcements with individual dates and sources. Targeted coverage; pending physicals and practice windows remain distinct." },
  "/transfer-portal": { title: "Verified NFL Roster & Transaction Wire", description: "Corroborated NFL roster moves with dates, teams and publisher sources. Research coverage and held claims are disclosed." },
  "/stats": { title: "2026 NFL Yardage Leaders Through Week 6", description: "The top five NFL passing, rushing and receiving yardage leaders, checked against NFL and ESPN as of October 20, 2026." },
  "/rankings": { title: "2026 NFL Season Yardage Leaders", description: "Published NFL passing, rushing and receiving yardage leaders through Week 6, with dated NFL and ESPN sources." },
};
