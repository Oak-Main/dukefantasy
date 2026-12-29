/**
 * Synchronized CITABLE AEO editorial content and JSON-LD builders for dukefantasy.com.
 *
 * Single source of truth ensuring visible DOM copy and application/ld+json
 * structured data stay byte-for-byte aligned across compiled public routes.
 * Preserves NFL/NFLPA non-affiliation, Clean Mode defaults, non-gambling-guarantee
 * disclosures, and strict fail-closed honesty when current boards are unpublished.
 */

import { brand, environment } from "./config.ts";
import { refreshWeek, resultsAsOf } from "./content-refresh.ts";

export const AEO_LAST_UPDATED = "2026-12-22";
export const AEO_PUBLISHER_NAME = "Oak and Main Developers LLC";
export const AEO_ORIGIN = environment.siteUrl.replace(/\/$/, "");

export interface AeoKeyFact {
  label: string;
  text: string;
  sourceLabel: string;
  sourceUrl: string;
}

export interface AeoTable {
  caption: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
}

export interface AeoSection {
  id: string;
  heading: string;
  lead: string;
  bullets?: readonly string[];
  table?: AeoTable;
  links?: readonly { label: string; href: string }[];
}

export interface AeoFaqItem {
  question: string;
  answer: string;
}

export interface AeoPageGuide {
  route: string;
  articleId: string;
  eyebrow: string;
  heading: string;
  lastUpdated: string;
  changelog: string;
  bluf: string;
  keyFacts: readonly AeoKeyFact[];
  sections: readonly AeoSection[];
  faqs: readonly AeoFaqItem[];
}

export const PRIMARY_NFL_SOURCES = {
  nflSchedules: `https://www.nfl.com/schedules/2026/by-week/week-${refreshWeek}`,
  nflInjuries: "https://www.nfl.com/injuries/",
  nflStandings: "https://www.nfl.com/standings/",
  nflTransactions: "https://www.nfl.com/transactions/",
  nflStats: "https://www.nfl.com/stats/player-stats/",
  espnScoreboard: "https://www.espn.com/nfl/scoreboard",
} as const;

export const NFL_SCORING_FORMATS_TABLE: AeoTable = {
  caption: "NFL Fantasy Football Scoring Formats Compared Across Receptions, Passing Touchdowns, and Lineup Strategy",
  columns: [
    "Scoring Format",
    "Reception Bonus",
    "Passing TD Weight",
    "Positional Value Shift",
    "Weekly Start/Sit Impact",
  ],
  rows: [
    [
      "Full PPR (1.0 pt/reception)",
      "1.0 point per catch",
      "Standard 4 pts (league dependent)",
      "Elevates high-target slot WRs, pass-catching RBs, and high-volume TEs",
      "Favors safe target floors and high-snap route runners in flex spots",
    ],
    [
      "Half-PPR (0.5 pt/reception)",
      "0.5 points per catch",
      "Standard 4 pts (Duke Fantasy desk baseline)",
      "Balances rushing yardage, red-zone touchdowns, and receiving volume",
      "Rewards dual-threat RBs and efficient perimeter WRs equally",
    ],
    [
      "Standard / Non-PPR (0 pt/reception)",
      "0 points per catch",
      "Standard 4 pts (league dependent)",
      "Maximizes early-down workhorse RBs and red-zone touchdown scorers",
      "Deprioritizes low-yardage checkdown backs in favor of touchdown equity",
    ],
    [
      "4-Pt vs 6-Pt Passing TD",
      "Unchanged by QB scoring setting",
      "4 pts vs 6 pts per passing touchdown",
      "6-pt passing TDs narrow the gap between pocket passers and rushing QBs",
      "Boosts high-volume pocket QBs in high-total dome or favorable matchups",
    ],
    [
      "TE-Premium (1.5 pt/reception)",
      "1.5 pts for TE catches (1.0 WR/RB)",
      "Standard 4 pts (league dependent)",
      "Turns elite target-earning tight ends into top-15 overall flex anchors",
      "Frequently justifies starting two tight ends in flex-eligible lineups",
    ],
  ],
};

export const HOME_AEO_GUIDE: AeoPageGuide = {
  route: "/",
  articleId: "duke-fantasy-home",
  eyebrow: "INDEPENDENT 2026 NFL REFERENCE · SOURCE-DATED",
  heading: "Duke Fantasy 2026 NFL Reference & Fantasy Scoring Guide",
  lastUpdated: "2026-12-29",
  changelog:
    "Added the verified Week 16 finale and linked the current schedule, injury archives, and scoring-format guide.",
  bluf:
    "Duke Fantasy (dukefantasy.com) is an independent NFL schedule, scoreboard, injury-archive, and fantasy reference utility operated by Oak and Main Developers LLC covering all 32 NFL teams across the 272-game 2026 regular season. Duke Fantasy is not affiliated with or endorsed by the NFL, the NFLPA, any NFL franchise, or any sportsbook. Every scoreboard, standings table, injury ledger, and fantasy desk module carries its own verification date, runs in Clean Mode by default, and never fabricates live scores, injury clearances, or guaranteed projections.",
  keyFacts: [
    {
      label: "272-Game 2026 NFL Schedule Coverage",
      text: "Duke Fantasy tracks all 32 NFL franchises across 18 regular-season weeks with Eastern kickoff labels, bye weeks, and corroborated final scores.",
      sourceLabel: "Official NFL 2026 Schedule",
      sourceUrl: PRIMARY_NFL_SOURCES.nflSchedules,
    },
    {
      label: "Official 90-Minute Pregame Inactives Standard",
      text: "NFL clubs publish official game-day inactive lists 90 minutes before kickoff, and Duke Fantasy never infers active status from missing team reports.",
      sourceLabel: "Official NFL Injury Reports",
      sourceUrl: PRIMARY_NFL_SOURCES.nflInjuries,
    },
    {
      label: "Cross-Checked Scores & Standings",
      text: "Completed regular-season results and division records are cross-checked between official NFL publications and ESPN scoreboard feeds with explicit module dates.",
      sourceLabel: "ESPN NFL Scoreboard",
      sourceUrl: PRIMARY_NFL_SOURCES.espnScoreboard,
    },
    {
      label: "Independent Publisher & Non-Gambling Boundary",
      text: "Operated by Oak and Main Developers LLC with zero NFL or NFLPA affiliation; Clean Mode stays on by default and no wagers or guaranteed outcomes are offered.",
      sourceLabel: "Official NFL Standings",
      sourceUrl: PRIMARY_NFL_SOURCES.nflStandings,
    },
  ],
  sections: [
    {
      id: "nfl-week-16-final-results",
      heading: "2026 NFL Week 16 final results",
      lead:
        "On December 28, 2026, Detroit defeated the New York Giants 17–10, completing all 16 games in Week 16. The Lions and Chicago Bears both finished the week at 12–3. The Giants finished at 8–6–1, one game ahead of Washington at 7–7–1. Both division races remained open heading into Week 17. The dated score and injury archives preserve the Week 16 results and team inactive reports.",
      links: [
        { label: "Official Detroit postgame recap", href: "https://www.detroitlions.com/news/recap-lions-vs-giants-gibbs-williams-stbrown-goff" },
        { label: "Week 16 score archive", href: "/scores?week=16" },
        { label: "Week 16 injury and inactive archive", href: "/injuries/week-16" },
      ],
    },
    {
      id: "nfl-fantasy-scoring-formats-compared",
      heading: "NFL Fantasy Scoring Formats Compared",
      lead:
        "NFL fantasy football scoring rules change weekly lineup decisions by shifting how much value receptions, rushing yards, and passing touchdowns carry relative to total scrimmage output. Full PPR awards 1.0 point per reception to elevate high-target pass catchers, Half-PPR awards 0.5 points per reception to balance yardage with catch volume, and Standard Non-PPR awards 0 points per reception to emphasize rushing workload and touchdowns. Passing touchdown weight (4-point versus 6-point) and TE-Premium bonuses (1.5 points per tight end catch) further reshape quarterback and flex hierarchies across redraft leagues.",
      table: NFL_SCORING_FORMATS_TABLE,
      links: [
        { label: "Review the current Fantasy Desk coverage & status", href: "/fantasy-desk" },
        { label: "Inspect the DFS published-pick accountability ledger", href: "/dfs" },
      ],
    },
    {
      id: "when-to-use-duke-fantasy",
      heading: "When to Use Duke Fantasy vs. Official NFL & League Host Sources",
      lead:
        "Use DukeFantasy.com if you want a fast, source-dated NFL command center covering all 32 teams, weekly Eastern kickoff schedules, corroborated finals, archived injury ledgers, and Half-PPR fantasy reference boards in Clean Mode without wagering offers or fabricated projections. Confirm official inactive lists 90 minutes before kickoff directly via NFL.com and your fantasy league host scoring rules before locking weekly lineups if you are making last-minute start/sit changes, managing custom decimal or bonus scoring settings, or verifying breaking practice designations and flex-schedule kickoff adjustments.",
      bullets: [
        "Non-affiliation: Duke Fantasy is published independently by Oak and Main Developers LLC and has no affiliation with or endorsement from the NFL, the NFLPA, any NFL club, or any sportsbook.",
        "No gambling guarantees: Optional analysis mode requires an adult attestation, offers no wagering or operator referrals, and never guarantees fantasy or game outcomes.",
        "Fail-closed honesty: When weekly decision boards or DFS numeric projections are unpublished, Duke Fantasy displays an explicit unpublished notice rather than inventing estimates.",
      ],
    },
    {
      id: "nfl-dataset-verification-and-coverage",
      heading: "How Duke Fantasy Verifies 2026 NFL Schedules, Injuries, and Fantasy Modules",
      lead:
        "Duke Fantasy separates core schedule verification from editorial injury, transaction, and fantasy research so that rebuilding the application never falsely renews an older module date. Core 2026 regular-season schedules and completed game results are validated against a strict 272-game, 17-games-per-team integrity gate using Eastern calendar days, while dated practice logs and game-day inactive lists require corroboration across independent publisher families. Readers can audit every module's exact source date, collection cutoff, and known coverage boundary before relying on a board.",
      links: [
        { label: "Audit all module dates and data sources", href: "/data-sources" },
        { label: "Read model governance and methodology", href: "/methodology" },
        { label: "Read about Duke Fantasy independence", href: "/about" },
      ],
    },
  ],
  faqs: [
    {
      question: "How do Full PPR, Half-PPR, Standard Non-PPR, 4-pt vs 6-pt passing TD, and TE-Premium fantasy scoring formats differ?",
      answer:
        "NFL fantasy football scoring rules change weekly lineup decisions by shifting how much value receptions, rushing yards, and passing touchdowns carry relative to total scrimmage output. Full PPR awards 1.0 point per reception to elevate high-target pass catchers, Half-PPR awards 0.5 points per reception to balance yardage with catch volume, and Standard Non-PPR awards 0 points per reception to emphasize rushing workload and touchdowns. Passing touchdown weight (4-point versus 6-point) and TE-Premium bonuses (1.5 points per tight end catch) further reshape quarterback and flex hierarchies across redraft leagues.",
    },
    {
      question: "When should I use DukeFantasy.com and when should I confirm official NFL.com and league host sources?",
      answer:
        "Use DukeFantasy.com if you want a fast, source-dated NFL command center covering all 32 teams, weekly Eastern kickoff schedules, corroborated finals, archived injury ledgers, and Half-PPR fantasy reference boards in Clean Mode without wagering offers or fabricated projections. Confirm official inactive lists 90 minutes before kickoff directly via NFL.com and your fantasy league host scoring rules before locking weekly lineups if you are making last-minute start/sit changes, managing custom decimal or bonus scoring settings, or verifying breaking practice designations and flex-schedule kickoff adjustments.",
    },
    {
      question: "Is Duke Fantasy affiliated with the NFL or NFLPA, and how does it verify 2026 NFL data?",
      answer:
        "Duke Fantasy (dukefantasy.com) is an independent NFL schedule, scoreboard, injury-archive, and fantasy reference utility operated by Oak and Main Developers LLC covering all 32 NFL teams across the 272-game 2026 regular season. Duke Fantasy is not affiliated with or endorsed by the NFL, the NFLPA, any NFL franchise, or any sportsbook. Every scoreboard, standings table, injury ledger, and fantasy desk module carries its own verification date, runs in Clean Mode by default, and never fabricates live scores, injury clearances, or guaranteed projections.",
    },
  ],
};

export const FANTASY_DESK_AEO_GUIDE: AeoPageGuide = {
  route: "/fantasy-desk",
  articleId: "duke-fantasy-desk",
  eyebrow: "HALF-PPR REDRAFT GOVERNANCE · SOURCE-DATED",
  heading: "Duke Fantasy Desk Scoring Baseline & Publication Standards",
  lastUpdated: "2026-12-29",
  changelog:
    "Added the Week 17 viewing and lineup planning guide and retained dated unpublished notices for the weekly research boards.",
  bluf:
    "Duke Fantasy (dukefantasy.com) structures its Fantasy Desk around a 12-team, one-quarterback Half-PPR (0.5 points per reception) redraft baseline with explicit publication dates for waiver wire, start/sit tiers, rookie usage, and rest-of-season trade rails. Published independently by Oak and Main Developers LLC without NFL or NFLPA affiliation, the desk separates qualitative lineup decisions from numeric projections and leaves any unverified weekly rail explicitly unpublished rather than fabricating ownership or snap-share figures.",
  keyFacts: [
    {
      label: "Declared Half-PPR Redraft Baseline",
      text: "Fantasy Desk guidance assumes a 12-team, one-QB Half-PPR scoring league (0.5 pts/reception, 4-pt passing TD) so readers can adjust cleanly for Full PPR or Non-PPR hosts.",
      sourceLabel: "Official NFL Player Statistics",
      sourceUrl: PRIMARY_NFL_SOURCES.nflStats,
    },
    {
      label: "Two-Source Factual Corroboration Rule",
      text: "Every factual waiver, usage, or availability note requires corroboration across two publisher families before a weekly rail moves from unpublished to live.",
      sourceLabel: "Official NFL Transactions",
      sourceUrl: PRIMARY_NFL_SOURCES.nflTransactions,
    },
    {
      label: "Mandatory 90-Minute Inactive Verification",
      text: "Start/sit tiers are planning tools, not final active confirmations; official club inactive lists release 90 minutes prior to each NFL kickoff window.",
      sourceLabel: "Official NFL Injury Reports",
      sourceUrl: PRIMARY_NFL_SOURCES.nflInjuries,
    },
    {
      label: "Decisions Kept Distinct From Projections",
      text: "The Fantasy Desk publishes qualitative tiers without fabricated point forecasts, while any pregame numeric picks belong strictly on the append-only DFS ledger.",
      sourceLabel: "Official NFL 2026 Schedule",
      sourceUrl: PRIMARY_NFL_SOURCES.nflSchedules,
    },
  ],
  sections: [
    ...(refreshWeek === 17 ? [{
      id: "week-17-viewing-and-roster-locks",
      heading: "2026 NFL Week 17 viewing and lineup planning",
      lead:
        "The finalized Week 17 schedule opens Thursday, December 31, with Baltimore at Cincinnati at 5:15 p.m. PT on Prime Video. Saturday, January 2 features Washington at Jacksonville at 1:30 p.m. PT on NBC and Kansas City at the Chargers at 5 p.m. PT on Peacock. Denver visits New England Sunday at 5:20 p.m. PT on NBC. The first kickoff is the earliest game lock to check; roster and contest deadlines depend on the fantasy platform.",
      links: [
        { label: "NFL finalized Week 17 schedule", href: "https://www.nfl.com/news/week-17-schedule-change" },
        { label: "Current injury updates", href: "/injuries" },
        { label: "Week 16 final inactives", href: "/injuries/week-16" },
      ],
    }] : []),
    {
      id: "fantasy-desk-scoring-and-cadence",
      heading: "How Scoring Formats Affect Fantasy Desk Lineup Tiers",
      lead:
        "Because Duke Fantasy evaluates weekly waiver, start/sit, rookie usage, and trade boards using a 12-team Half-PPR baseline, fantasy managers in Full PPR, Standard Non-PPR, 6-point passing touchdown, or TE-Premium leagues should translate tier borders to match their league host settings. High-target slot receivers and receiving backs gain relative priority in Full PPR, early-down goal-line runners gain priority in Standard scoring, and elite volume tight ends move up multiple draft and trade tiers in TE-Premium formats.",
      table: NFL_SCORING_FORMATS_TABLE,
    },
    {
      id: "when-to-use-fantasy-desk",
      heading: "When to Use the Fantasy Desk vs. Direct Host & NFL.com Feeds",
      lead:
        "Use DukeFantasy.com if you want transparent Half-PPR weekly planning context, bye-week visibility, and honest publication-status indicators that never disguise archived research as current-week advice. Confirm official inactive lists 90 minutes before kickoff directly via NFL.com and your fantasy league host scoring rules before locking weekly lineups if a player carries a questionable designation, your league uses non-standard PPR or quarterback scoring multipliers, or a current-week decision board is marked unpublished.",
      links: [
        { label: "Check dated NFL injury reports and archives", href: "/injuries" },
        { label: "Inspect the DFS published-pick ledger", href: "/dfs" },
      ],
    },
  ],
  faqs: [
    {
      question: "What scoring format does the Duke Fantasy Desk use and how should I adjust for my league?",
      answer:
        "Because Duke Fantasy evaluates weekly waiver, start/sit, rookie usage, and trade boards using a 12-team Half-PPR baseline, fantasy managers in Full PPR, Standard Non-PPR, 6-point passing touchdown, or TE-Premium leagues should translate tier borders to match their league host settings. High-target slot receivers and receiving backs gain relative priority in Full PPR, early-down goal-line runners gain priority in Standard scoring, and elite volume tight ends move up multiple draft and trade tiers in TE-Premium formats.",
    },
    {
      question: "Why do Fantasy Desk boards sometimes show as unpublished?",
      answer:
        "Duke Fantasy (dukefantasy.com) structures its Fantasy Desk around a 12-team, one-quarterback Half-PPR (0.5 points per reception) redraft baseline with explicit publication dates for waiver wire, start/sit tiers, rookie usage, and rest-of-season trade rails. Published independently by Oak and Main Developers LLC without NFL or NFLPA affiliation, the desk separates qualitative lineup decisions from numeric projections and leaves any unverified weekly rail explicitly unpublished rather than fabricating ownership or snap-share figures.",
    },
  ],
};

export const DFS_AEO_GUIDE: AeoPageGuide = {
  route: "/dfs",
  articleId: "duke-fantasy-dfs-ledger",
  eyebrow: "ACCOUNTABLE PICK LEDGER · NO GUARANTEED OUTCOMES",
  heading: "Duke Fantasy DFS Projections & Published-Pick Ledger Standards",
  lastUpdated: AEO_LAST_UPDATED,
  changelog:
    "Confirmed fail-closed unpublished projection state and documented append-only grading rules with zero fabricated historical accuracy.",
  bluf:
    "Duke Fantasy (dukefantasy.com) maintains an append-only DFS published-pick and accuracy ledger published by Oak and Main Developers LLC so readers can audit pregame recommendations against realized NFL outcomes. Duke Fantasy is independent of the NFL, NFLPA, and all DFS or sportsbook operators, never accepts wagers, and never guarantees contest outcomes. Until verified inputs and a signed scoring contract populate live pregame slates, weekly projections and historical hit rates stay explicitly unpublished at zero rather than backfilled.",
  keyFacts: [
    {
      label: "Pregame Lock & Append-Only Ledger",
      text: "Every published pick locks before kickoff and cannot be silently edited after games start; material errors are documented via written corrections.",
      sourceLabel: "Official NFL 2026 Schedule",
      sourceUrl: PRIMARY_NFL_SOURCES.nflSchedules,
    },
    {
      label: "No Backfilled Accuracy Claims",
      text: "Season hit rate, mean absolute error (MAE), and directional bias remain explicitly unpublished until real pregame picks are graded against completed NFL finals.",
      sourceLabel: "ESPN NFL Scoreboard",
      sourceUrl: PRIMARY_NFL_SOURCES.espnScoreboard,
    },
    {
      label: "Zero Wagering or Operator Guarantee",
      text: "DFS analysis is strictly informational for adults 21 and over in optional Analysis Mode; Duke Fantasy does not accept wagers or guarantee contest results.",
      sourceLabel: "Official NFL Injury Reports",
      sourceUrl: PRIMARY_NFL_SOURCES.nflInjuries,
    },
    {
      label: "Scoring Rules Match Official Box Scores",
      text: "When pregame picks publish, grading reconciles directly against corroborated official NFL player statistics across Full PPR, Half-PPR, or contest-specified scoring rules.",
      sourceLabel: "Official NFL Player Statistics",
      sourceUrl: PRIMARY_NFL_SOURCES.nflStats,
    },
  ],
  sections: [
    {
      id: "dfs-scoring-ledger-accountability",
      heading: "How Duke Fantasy Grades Published Picks and Measures Forecast Error",
      lead:
        "Duke Fantasy evaluates published DFS projections using four transparent metrics so readers can inspect both ranking accuracy and raw fantasy-point calibration. Every top-10 positional recommendation is logged before kickoff, scored against completed regular-season player statistics, and audited for mean absolute error and directional bias without retroactively dropping misses. Publishing zero graded rows when no pregame picks exist protects readers from misleading backtests or unverified marketing win rates.",
      table: {
        caption: "Duke Fantasy DFS Ledger Accountability Metrics and Verification Rules",
        columns: ["Ledger Metric", "Measurement Scope", "Verification Standard", "Current Release State"],
        rows: [
          [
            "Published Picks",
            "Pregame recommendations locked prior to kickoff",
            "Append-only record; no post-kickoff silent edits",
            "Unpublished (0 picks)",
          ],
          [
            "Top-10 Hit Rate",
            "Share of published top-10 positional picks finishing top-10",
            "Graded solely against completed official NFL box scores",
            "Not published",
          ],
          [
            "Mean Absolute Error (MAE)",
            "Average absolute fantasy-point error per graded player",
            "Evaluates raw point calibration beyond rank order",
            "Not published",
          ],
          [
            "Directional Bias",
            "Persistent over-projection or under-projection lean",
            "Flags systematic scoring drift across weeks",
            "Not published",
          ],
        ],
      },
      links: [
        { label: "Read responsible gaming controls and 1-800-GAMBLER resources", href: "/responsible-gaming" },
        { label: "Review Duke Fantasy methodology", href: "/methodology" },
      ],
    },
    {
      id: "when-to-use-dfs-ledger",
      heading: "When to Use the DFS Ledger vs. Official Contest Rules",
      lead:
        "Use DukeFantasy.com if you want transparent disclosure of whether numeric DFS projections are published, an auditable grading standard, and Clean Mode defaults free of operator pressure. Confirm official inactive lists 90 minutes before kickoff directly via NFL.com and your fantasy league host scoring rules before locking weekly lineups if you are entering paid DFS contests, checking platform-specific PPR or bonus-yardage rules, or verifying legal eligibility in your jurisdiction.",
    },
  ],
  faqs: [
    {
      question: "How does Duke Fantasy grade DFS projections and why are current accuracy metrics unpublished?",
      answer:
        "Duke Fantasy evaluates published DFS projections using four transparent metrics so readers can inspect both ranking accuracy and raw fantasy-point calibration. Every top-10 positional recommendation is logged before kickoff, scored against completed regular-season player statistics, and audited for mean absolute error and directional bias without retroactively dropping misses. Publishing zero graded rows when no pregame picks exist protects readers from misleading backtests or unverified marketing win rates.",
    },
    {
      question: "Does Duke Fantasy accept wagers or guarantee DFS contest outcomes?",
      answer:
        "Duke Fantasy (dukefantasy.com) maintains an append-only DFS published-pick and accuracy ledger published by Oak and Main Developers LLC so readers can audit pregame recommendations against realized NFL outcomes. Duke Fantasy is independent of the NFL, NFLPA, and all DFS or sportsbook operators, never accepts wagers, and never guarantees contest outcomes. Until verified inputs and a signed scoring contract populate live pregame slates, weekly projections and historical hit rates stay explicitly unpublished at zero rather than backfilled.",
    },
  ],
};

export const METHODOLOGY_AEO_GUIDE: AeoPageGuide = {
  route: "/methodology",
  articleId: "duke-fantasy-methodology",
  eyebrow: "MODEL GOVERNANCE · FAIL-CLOSED STANDARDS",
  heading: "Duke Fantasy Methodology & Model Governance",
  lastUpdated: AEO_LAST_UPDATED,
  changelog:
    "Documents per-module source dating, two-publisher corroboration, and strict withholding of uncalibrated projections or inferred availability.",
  bluf:
    "Duke Fantasy (dukefantasy.com) governs every NFL schedule, injury ledger, transaction wire, and fantasy board under a fail-closed provenance policy operated by Oak and Main Developers LLC. Every consequential data view exposes its exact source date, verification status, and model boundary so demonstration transforms are never confused with live fact. Duke Fantasy is independent of the NFL and NFLPA and withholds unverified numeric projections, inferred injury activations, and uncalibrated accuracy claims.",
  keyFacts: [
    {
      label: "Per-Module Source Dating",
      text: "Deploying a fresh weekly NFL schedule never renews untouched injury, transaction, yardage-leader, or fantasy research dates.",
      sourceLabel: "Official NFL 2026 Schedule",
      sourceUrl: PRIMARY_NFL_SOURCES.nflSchedules,
    },
    {
      label: "Two-Publisher Corroboration Gate",
      text: "Published injury updates, game-day inactive lists, and roster transactions require verification across independent publisher families before appearing as corroborated.",
      sourceLabel: "Official NFL Injury Reports",
      sourceUrl: PRIMARY_NFL_SOURCES.nflInjuries,
    },
    {
      label: "Eastern Calendar Integrity",
      text: "All 272 regular-season NFL games normalize kickoff dates and labels in America/New_York time so West Coast and UTC renderers never shift Sunday games off-day.",
      sourceLabel: "ESPN NFL Scoreboard",
      sourceUrl: PRIMARY_NFL_SOURCES.espnScoreboard,
    },
    {
      label: "Append-Only Written Corrections",
      text: "Material discrepancies are resolved through documented updates rather than silently altering historical predictions, archives, or source lineage.",
      sourceLabel: "Official NFL Standings",
      sourceUrl: PRIMARY_NFL_SOURCES.nflStandings,
    },
  ],
  sections: [
    {
      id: "source-dating-and-fail-closed-governance",
      heading: "Source Dating, Two-Publisher Verification, and Withheld Models",
      lead:
        "Duke Fantasy enforces strict separation between corroborated facts, dated archives, and unverified model concepts across all public NFL pages. Schedule snapshots must pass a complete 272-game and 32-team validation gate before release, whereas weekly injury watches distinguish official game-day inactives, in-game exits, practice participation, and estimated walkthroughs without inventing forward availability grades. Whenever a provider feed or weekly research pass is absent, the platform fails closed with an explicit coverage notice.",
      links: [
        { label: "Inspect all module source dates and cutoffs", href: "/data-sources" },
        { label: "Report a data discrepancy via corrections", href: "/corrections" },
      ],
    },
    {
      id: "when-to-use-methodology",
      heading: "When to Rely on Duke Fantasy Governance vs. Official League Releases",
      lead:
        "Use DukeFantasy.com if you want transparent provenance labels, clear separation between corroborated NFL results and experimental demonstrations, and verifiable source links attached directly beside claims. Confirm official inactive lists 90 minutes before kickoff directly via NFL.com and your fantasy league host scoring rules before locking weekly lineups if you need authoritative club injury rulings, real-time play-by-play stat corrections, or league-specific scoring tiebreakers.",
    },
  ],
  faqs: [
    {
      question: "How does Duke Fantasy verify NFL data and avoid stale or fabricated fantasy claims?",
      answer:
        "Duke Fantasy enforces strict separation between corroborated facts, dated archives, and unverified model concepts across all public NFL pages. Schedule snapshots must pass a complete 272-game and 32-team validation gate before release, whereas weekly injury watches distinguish official game-day inactives, in-game exits, practice participation, and estimated walkthroughs without inventing forward availability grades. Whenever a provider feed or weekly research pass is absent, the platform fails closed with an explicit coverage notice.",
    },
  ],
};

export const DATA_SOURCES_AEO_GUIDE: AeoPageGuide = {
  route: "/data-sources",
  articleId: "duke-fantasy-data-sources",
  eyebrow: "PROVENANCE MANIFEST · MODULE FRESHNESS",
  heading: "Duke Fantasy NFL Data Sources, Corroboration & Coverage Boundaries",
  lastUpdated: AEO_LAST_UPDATED,
  changelog:
    `Schedule, finals and standings follow the ${resultsAsOf} edition. The injury ledger, inactives, fantasy desk, transactions and yardage leaders keep their own dates.`,
  bluf:
    "Duke Fantasy (dukefantasy.com) publishes a transparent provenance manifest attributing every 2026 NFL schedule, standings calculation, injury observation, transaction record, and statistical leader list to its originating publisher and exact verification date. Operated independently by Oak and Main Developers LLC with zero NFL or NFLPA affiliation, the site preserves independent source cutoffs for all six content modules and explicitly lists known coverage limits instead of silently blending stale snapshots with live scores.",
  keyFacts: [
    {
      label: "Dual-Checked 2026 NFL Schedule & Finals",
      text: "Regular-season schedules, kickoff times, TV assignments, and completed final scores are verified against NFL.com schedules and ESPN NFL scoreboard endpoints.",
      sourceLabel: "Official NFL 2026 Schedule",
      sourceUrl: PRIMARY_NFL_SOURCES.nflSchedules,
    },
    {
      label: "Distinct Injury Review vs. Targeted Observations",
      text: "The comprehensive injury ledger preserves its own review date separately from newer dated club inactive lists and practice observations.",
      sourceLabel: "Official NFL Injury Reports",
      sourceUrl: PRIMARY_NFL_SOURCES.nflInjuries,
    },
    {
      label: "Corroborated Roster Transactions Wire",
      text: "Published roster moves retain each individual transaction date and publisher source, distinguishing pending physicals and 21-day practice windows from activations.",
      sourceLabel: "Official NFL Transactions",
      sourceUrl: PRIMARY_NFL_SOURCES.nflTransactions,
    },
    {
      label: "Historical Yardage Leaders Disclosed Clearly",
      text: "Season passing, rushing, and receiving yardage leaders retain their corroborated NFL and ESPN source dates and are never relabeled as current-week projections.",
      sourceLabel: "Official NFL Player Statistics",
      sourceUrl: PRIMARY_NFL_SOURCES.nflStats,
    },
  ],
  sections: [
    {
      id: "nfl-module-freshness-and-corroboration",
      heading: "Six NFL Content Modules and Their Verification Standards",
      lead:
        "Duke Fantasy tracks freshness independently across six NFL data modules so readers can verify exactly when schedules, standings, injury reports, inactive lists, transactions, and yardage leaders were reviewed. Rebuilding or deploying the Cloudflare Worker never resets an older research timestamp, and single-source observations remain withheld until corroborated across independent publisher families. Where upstream feeds share syndication, Duke Fantasy discloses that limitation directly on the provenance ledger.",
      table: {
        caption: "Duke Fantasy 2026 NFL Data Modules, Primary Sources, and Coverage Rules",
        columns: ["Content Module", "Primary Publisher Sources", "Verification Standard", "Coverage Boundary"],
        rows: [
          [
            "Schedule, Results & Standings",
            "NFL.com Schedules & ESPN NFL Scoreboard",
            "272-game completeness gate + dual-checked finals",
            "Later weeks remain subject to NFL flex scheduling",
          ],
          [
            "Injury Research Ledger",
            "Official NFL club reports, NFL.com, ESPN, CBS",
            "Two-publisher corroboration per dated entry",
            "Full ledger date stays distinct from targeted updates",
          ],
          [
            "Game-Day Inactives",
            "Official club inactive releases & NFL.com",
            "Complete team lists published with timestamps",
            "Missing club lists never imply active status",
          ],
          [
            "Fantasy Decision Boards",
            "Sourced 12-team Half-PPR editorial research",
            "Cadence-checked weekly rails; zero fabricated picks",
            "Unverified weekly boards remain explicitly unpublished",
          ],
          [
            "Transaction Wire",
            "NFL.com Transactions & official club announcements",
            "Dated moves keeping pending/window states distinct",
            "Targeted historical window, not exhaustive live wire",
          ],
          [
            "Season Yardage Leaders",
            "NFL.com Player Stats & ESPN NFL Stats",
            "Dual-publisher agreement on corroborated totals",
            "Dated season totals, not weekly fantasy projections",
          ],
        ],
      },
    },
    {
      id: "when-to-verify-primary-nfl-sources",
      heading: "When to Verify Directly Against NFL.com and Club Announcements",
      lead:
        "Use DukeFantasy.com if you want a single provenance ledger showing exact source dates, cutoffs, and known coverage limits across every NFL module before trusting a board. Confirm official inactive lists 90 minutes before kickoff directly via NFL.com and your fantasy league host scoring rules before locking weekly lineups if a module shows an archived review date, a game faces late weather or flex-schedule changes, or a player is returning from injured reserve.",
      links: [
        { label: "Review methodology and governance rules", href: "/methodology" },
        { label: "Submit a sourced correction", href: "/corrections" },
      ],
    },
  ],
  faqs: [
    {
      question: "Where does Duke Fantasy get its 2026 NFL schedules, scores, injuries, and transaction data?",
      answer:
        "Duke Fantasy tracks freshness independently across six NFL data modules so readers can verify exactly when schedules, standings, injury reports, inactive lists, transactions, and yardage leaders were reviewed. Rebuilding or deploying the Cloudflare Worker never resets an older research timestamp, and single-source observations remain withheld until corroborated across independent publisher families. Where upstream feeds share syndication, Duke Fantasy discloses that limitation directly on the provenance ledger.",
    },
  ],
};

export const ABOUT_AEO_GUIDE: AeoPageGuide = {
  route: "/about",
  articleId: "duke-fantasy-about",
  eyebrow: "PUBLISHER INDEPENDENCE · OAK AND MAIN DEVELOPERS LLC",
  heading: "About Duke Fantasy — Independent NFL Reference & Scoring Utility",
  lastUpdated: AEO_LAST_UPDATED,
  changelog:
    "Confirms Oak and Main Developers LLC ownership, strict NFL/NFLPA non-affiliation, Clean Mode default, and the analytics tools named on the privacy page.",
  bluf:
    "Duke Fantasy (dukefantasy.com) is an independent NFL schedule, scoreboard, injury-archive, and fantasy scoring reference site published by Oak and Main Developers LLC (San Diego, California). Built for fast Sunday utility rather than engagement clutter, Duke Fantasy runs in Clean Mode by default, discloses every module source date, avoids paywall bypasses or guaranteed picks, and maintains zero affiliation with or endorsement from the NFL, the NFLPA, any NFL franchise, or any sportsbook.",
  keyFacts: [
    {
      label: "Publisher Identity",
      text: "Operated by Oak and Main Developers LLC, 1223 Cleveland Ave, Suite 200, San Diego, CA 92103, USA, with published editorial and privacy contacts.",
      sourceLabel: "Official NFL 2026 Schedule",
      sourceUrl: PRIMARY_NFL_SOURCES.nflSchedules,
    },
    {
      label: "Strict NFL & NFLPA Non-Affiliation",
      text: "Duke Fantasy is completely independent and is not affiliated with, sponsored by, or endorsed by the National Football League, the NFLPA, any club, or any sportsbook.",
      sourceLabel: "Official NFL Standings",
      sourceUrl: PRIMARY_NFL_SOURCES.nflStandings,
    },
    {
      label: "Clean Mode & No Wagering Offers",
      text: "Clean Mode hides optional market and DFS context by default, and Duke Fantasy never accepts wagers, sells guaranteed picks, or disguises referrals as editorial picks.",
      sourceLabel: "Official NFL Injury Reports",
      sourceUrl: PRIMARY_NFL_SOURCES.nflInjuries,
    },
    {
      label: "Accounts, Analytics & Local Preferences",
      text: "There are no user accounts, and favorite-team selections stay in the visitor's browser storage. Google Analytics 4 and Cloudflare Web Analytics count page views, as the privacy page explains.",
      sourceLabel: "ESPN NFL Scoreboard",
      sourceUrl: PRIMARY_NFL_SOURCES.espnScoreboard,
    },
  ],
  sections: [
    {
      id: "nfl-non-affiliation-and-editorial-firewall",
      heading: "Editorial Independence, Non-Affiliation, and Commercial Firewall",
      lead:
        "Duke Fantasy maintains an explicit editorial firewall under Oak and Main Developers LLC so that commercial travel or ticket referrals never influence standings, scoring explanations, injury verification status, or corrections. All NFL team names, marks, and schedules belong to their respective owners and are cited solely for factual sports reference without claiming endorsement from the NFL, the NFLPA, or any sportsbook operator. Readers can inspect every source link, privacy notice, and correction workflow openly without creating an account.",
    },
    {
      id: "when-to-use-duke-fantasy-about",
      heading: "When to Use Duke Fantasy vs. Official NFL and Fantasy Host Platforms",
      lead:
        "Use DukeFantasy.com if you want an independent, source-aware NFL utility that stays calm on game day, defaults to Clean Mode, and clearly distinguishes verified facts from unpublished modules. Confirm official inactive lists 90 minutes before kickoff directly via NFL.com and your fantasy league host scoring rules before locking weekly lineups if you need authoritative league communications, official club ticketing policies, or custom host roster-lock deadlines.",
      links: [
        { label: "Inspect NFL data sources and freshness", href: "/data-sources" },
        { label: "Review methodology and governance", href: "/methodology" },
        { label: "Read privacy policy and contact details", href: "/privacy" },
      ],
    },
  ],
  faqs: [
    {
      question: "Who operates Duke Fantasy and is it affiliated with the NFL or NFLPA?",
      answer:
        "Duke Fantasy (dukefantasy.com) is an independent NFL schedule, scoreboard, injury-archive, and fantasy scoring reference site published by Oak and Main Developers LLC (San Diego, California). Built for fast Sunday utility rather than engagement clutter, Duke Fantasy runs in Clean Mode by default, discloses every module source date, avoids paywall bypasses or guaranteed picks, and maintains zero affiliation with or endorsement from the NFL, the NFLPA, any NFL franchise, or any sportsbook.",
    },
  ],
};

export const AEO_GUIDES_BY_ROOT: Record<string, AeoPageGuide> = {
  "fantasy-desk": FANTASY_DESK_AEO_GUIDE,
  dfs: DFS_AEO_GUIDE,
  methodology: METHODOLOGY_AEO_GUIDE,
  "data-sources": DATA_SOURCES_AEO_GUIDE,
  about: ABOUT_AEO_GUIDE,
};

export function buildGlobalStructuredData(origin: string) {
  const cleanOrigin = origin.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${cleanOrigin}/#organization`,
        name: AEO_PUBLISHER_NAME,
        alternateName: brand.name,
        url: cleanOrigin,
        email: "hello@dukefantasy.com",
      },
      {
        "@type": "WebSite",
        "@id": `${cleanOrigin}/#website`,
        name: brand.name,
        description: brand.description,
        url: cleanOrigin,
        publisher: { "@id": `${cleanOrigin}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${cleanOrigin}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "WebApplication",
        "@id": `${cleanOrigin}/#webapp`,
        name: brand.name,
        url: cleanOrigin,
        description: HOME_AEO_GUIDE.bluf,
        applicationCategory: "SportsApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        dateModified: HOME_AEO_GUIDE.lastUpdated,
        publisher: { "@id": `${cleanOrigin}/#organization` },
      },
    ],
  };
}

export function buildFaqStructuredData(guide: AeoPageGuide, origin: string = AEO_ORIGIN) {
  const cleanOrigin = origin.replace(/\/$/, "");
  const pageUrl = guide.route === "/" ? `${cleanOrigin}/` : `${cleanOrigin}${guide.route}`;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    url: pageUrl,
    name: guide.heading,
    dateModified: guide.lastUpdated,
    publisher: {
      "@type": "Organization",
      name: AEO_PUBLISHER_NAME,
      url: cleanOrigin,
    },
    mainEntity: guide.faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
