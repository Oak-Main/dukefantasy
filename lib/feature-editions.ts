import type { FeatureEdition, GameStatus } from "./types.ts";

/**
 * Published feature covers for single fixtures.
 *
 * This is sourced editorial copy with a stated verification time, not the
 * synthetic R0_FIXTURE pack, so it sits with the other editorial modules
 * (`fantasy-desk`, `injury-report`, `x-and-ys`) rather than in `lib/fixtures.ts`.
 * Nothing here is a projection, an odds line, an ownership figure or an implied
 * probability: every number is either a published team figure or a dated fact
 * from the sources listed in `evidence`.
 */
const chiefsAtRams: FeatureEdition = {
  gameId: "401873096",
  eyebrow: "Week 13 · Thursday Night Football",
  kickoffLine: "Thu, Dec 3, 2026 · 5:15\u00a0p.m. PT / 8:15\u00a0p.m. ET",
  venueLine: "SoFi Stadium · Inglewood, CA",
  deck: "Kansas City enters 8–3 after a 13–10 loss at Buffalo and is chasing the AFC West lead. Los Angeles enters 7–4 after beating Green Bay 26–13, its fifth straight win, and holds the NFC's seventh spot entering Week 13.",
  watchLabel: "Watch on Prime Video",
  watchNote: "Prime Video lists coverage from 4:00 p.m. PT / 7:00 p.m. ET; kickoff is 5:15 p.m. PT.",
  watchUrl: "https://www.primevideo.com/detail/0U8JCVSHPKMOFI74TFYWNF8396",

  statsLabel: "Through Week 12 · NFL Week 13 capsules",
  stats: [
    { value: "16.0", unit: "points allowed per game", team: "Kansas City", rank: "2nd in the NFL", side: "away" },
    { value: "18.2", unit: "points allowed per game", team: "Los Angeles", rank: "5th in the NFL", side: "home" },
    { value: "142.8", unit: "rushing yards per game", team: "Los Angeles", rank: "3rd in the NFL", side: "home" },
  ],

  notesLabel: "Matchup notes",
  notesTitle: "What each side is solving for",
  notes: [
    {
      side: "away",
      team: "Kansas City",
      question: "How much work Kenneth Walker III gets on his return",
      body: "Walker carried no game designation on the final practice report and is set to return after missing each of the last three weeks with a groin injury. Emmett Johnson has 587 scrimmage yards since Week 8, the fourth-highest tally in the NFL, so the split is a real question rather than a formality. The protection changes at the same time: right guard Trey Smith and tackle Jaylon Moore were ruled out on the December 2 report, and Josh Ezeudu is questionable at tackle. That matters against a Rams front that has not allowed a conversion on 30 defensive snaps against third-and-10 or longer this season, which leaves Kansas City needing to stay ahead of the sticks. A reshuffled line and a back who has not played since Week 9 change how much the offense can lean on the run to set up Patrick Mahomes.",
    },
    {
      side: "home",
      team: "Los Angeles",
      question: "Whether Blake Corum keeps the lead workload",
      body: "Corum logged 32 carries against Green Bay for a career-high 205 scrimmage yards (184 rushing) and a rushing touchdown, and the Rams are the only team in the league with multiple 600-yard rushers. Kyren Williams was limited with a toe injury all week and carried no game designation. Coleman Shelton was ruled out for a second straight game. Puka Nacua and Davante Adams are on injured reserve per the team's transactions log and will not play Thursday; Konata Mumpfield led the Rams in routes run and receiving yards last week.",
    },
  ],

  callsLabel: "Fantasy calls",
  callsScope: "12-team · one-QB · half-PPR redraft",
  calls: [
    {
      player: "Blake Corum",
      team: "Los Angeles",
      position: "RB",
      verdict: "Preferred Rams back",
      note: "Recent volume points to Corum as the preferred Los Angeles back: 32 carries for a career-high 205 scrimmage yards and a rushing touchdown against Green Bay. Treat it as a lean on usage rather than a certainty — Kyren Williams is active and the split can move.",
    },
    {
      player: "Kenneth Walker III",
      team: "Kansas City",
      position: "RB",
      verdict: "RB2 consideration if active",
      note: "Walker is expected to play after missing three games with a groin injury and carried no game designation. If he is active he is an RB2 consideration; if he is held out or eased in, Johnson makes the early split worth watching.",
    },
    {
      player: "Kyren Williams",
      team: "Los Angeles",
      position: "RB",
      verdict: "Matchup-dependent flex",
      note: "Williams was limited with a toe injury and carries no game designation. His role has shifted, so treat him as a matchup-dependent flex rather than a set starter.",
    },
    {
      player: "Matthew Stafford",
      team: "Los Angeles",
      position: "QB",
      verdict: "Risky one-QB start",
      note: "In the five games since the Rams lost Davante Adams, Stafford has averaged 12.1 fantasy points, including a season-worst 3.6 against Green Bay. Kansas City allows the third-fewest fantasy points per game to quarterbacks, behind Minnesota and Seattle, so he is a risky one-QB start. Superflex expectations are different: positional scarcity keeps him in the conversation.",
    },
    {
      player: "Konata Mumpfield",
      team: "Los Angeles",
      position: "WR",
      verdict: "Bench / deep-league option",
      note: "Mumpfield caught four of his five targets for a team-high 69 yards against Green Bay and led the Rams with 17 routes run. With Davante Adams expected back soon, he is a bench option in 12-team leagues and a consideration in deeper formats.",
    },
  ],
  fantasyDeskLabel: "Read the Fantasy Desk",
  fantasyDeskUrl: "https://dukefantasy.com/fantasy-desk",

  drivesTitle: "First two drives",
  drives: [
    {
      title: "Who gets Kansas City's opening backfield work",
      body: "Walker is expected back, so the first series will show whether the touches run through him or through Johnson.",
    },
    {
      title: "How Los Angeles divides early carries",
      body: "Corum had 32 carries last week; the first two series will show whether that is still the plan or whether Williams is rotated back in.",
    },
    {
      title: "Which Rams receiver gets an early look",
      body: "Mumpfield led the Rams in routes run and receiving yards last week — watch whether that continues in the first two series.",
    },
  ],
  drivesTip:
    "Lineup tip: where league rules allow, start a Thursday player in their position slot to leave the FLEX open for Sunday.",

  history:
    "Past results: the Rams won 54–51 at the Los Angeles Memorial Coliseum in 2018; Kansas City won the teams' previous regular-season meeting, 26–10 in 2022.",

  evidenceLabel: "Sources and verification",
  evidence: [
    {
      label: "Official injury reports",
      detail:
        "Chiefs.com (published Dec 2, 2026, 12:07 p.m.) and therams.com (published Dec 2, 2026, 11:51 a.m.). The Rams held a walkthrough Tuesday and did not practice Wednesday, so participation for those days is an estimation.",
    },
    {
      label: "Official transactions",
      detail:
        "therams.com transactions log: WR Puka Nacua placed on injured reserve Nov 12; NT Poona Ford and WR Davante Adams placed on injured reserve Oct 20.",
    },
    {
      label: "Game-day inactives",
      detail:
        "Pending — the official list had not been published at the latest verified check. It is released on game day, and this page does not list inactives until it is.",
    },
  ],
  verifiedAt: "12:34 p.m. PT, Dec 3, 2026",

  art: {
    landscapeBase: "/images/chiefs-rams-hero",
    landscapeWidths: [1600, 2400, 3200],
    landscapeWidth: 3200,
    landscapeHeight: 1800,
    portraitBase: "/images/chiefs-rams-hero-portrait",
    portraitWidths: [800, 1200, 1600],
    portraitWidth: 1600,
    portraitHeight: 2000,
    alt: "Illustration of an empty night football field in Inglewood: a sweeping canopy overhead, a warm crimson and gold entrance on the left and cool royal-blue light on the right.",
    caption: "Duke Fantasy illustration.",
    shareImage: "/og/chiefs-rams-401873096.jpg",
  },
};

const fortyNinersAtGiants: FeatureEdition = {
  gameId: "401873095",
  eyebrow: "Week 13 · Sunday on FOX",
  kickoffLine: "Sun, Dec 6, 2026 · 10:00\u00a0a.m. PT / 1:00\u00a0p.m. ET",
  venueLine: "MetLife Stadium · East Rutherford, NJ",
  deck: "San Francisco enters 10–1 and leads the NFC West after beating Seattle 20–17. New York enters 7–3–1 and leads the NFC East after winning 34–30 at Indianapolis. Both clubs arrive as division leaders, and the availability picture settled late: Brock Purdy was removed from the injury report on Saturday and is set to start, while Cam Skattebo is out for New York.",
  watchLabel: "Watch on FOX",
  watchNote: "FOX carries the game at 1:00 p.m. ET; both teams' how-to-watch pages list NFL+ for phones and tablets.",
  watchUrl: "https://www.fox.com/sports/football/nfl/watch-49ers-vs-giants-dec-06-2026",

  statsLabel: "Through Week 12 · NFL Week 13 capsules",
  stats: [
    { value: "20.3", unit: "points allowed per game", team: "San Francisco", rank: "8th in the NFL", side: "away" },
    { value: "22.2", unit: "points allowed per game", team: "New York", rank: "13th in the NFL", side: "home" },
    { value: "83.9", unit: "rushing yards allowed per game", team: "San Francisco", rank: "2nd in the NFL", side: "away" },
  ],

  notesLabel: "Matchup notes",
  notesTitle: "What each side is solving for",
  notes: [
    {
      side: "away",
      team: "San Francisco",
      question: "How the passing game replaces Deebo Samuel Sr.",
      body: "Samuel is out with a shoulder injury after 109 scrimmage yards against Seattle, and Mike Evans is questionable with an Achilles injury after a limited Friday. Brock Purdy was removed from the injury report on Saturday and is set to start. Guard Dominick Puni is questionable with a knee injury and did not participate in practice, so the interior protection is not settled either. That leaves Christian McCaffrey (47 catches, 470 yards, four touchdowns) and George Kittle (49 of 73 targets, 646 yards, eight touchdowns) carrying the receiving work against a Giants pass defense that allows 193.8 yards per game, fifth in the NFL. McCaffrey also brings 623 rushing yards and 11 rushing touchdowns on 140 carries.",
    },
    {
      side: "home",
      team: "New York",
      question: "Who carries the backfield with Cam Skattebo out",
      body: "Skattebo is out with a calf injury after 143 carries for 583 yards and four rushing touchdowns, and Tyrone Tracy Jr. is doubtful with a hamstring injury after being designated for return from injured reserve. Phil Mafah was elevated from the practice squad on Saturday. Malik Nabers is questionable with a heel injury after missing practice all week; he has 69 catches for 824 yards and three touchdowns. J.J. McCarthy starts at quarterback, 4–1 in that role, and New York leads the NFL with 32 plays of 20 or more yards since he took over.",
    },
  ],

  callsLabel: "Fantasy calls",
  callsScope: "12-team · one-QB · half-PPR redraft",
  calls: [
    {
      player: "Christian McCaffrey",
      team: "San Francisco",
      position: "RB",
      verdict: "Start",
      note: "McCaffrey has 1,093 scrimmage yards and 15 touchdowns, with a scrimmage touchdown in 10 games this season, and he added 81 scrimmage yards and a touchdown catch against Seattle. New York allows 123.5 rushing yards per game, tied 22nd in the NFL, so the volume and the matchup both point the same way.",
    },
    {
      player: "George Kittle",
      team: "San Francisco",
      position: "TE",
      verdict: "Start",
      note: "Kittle leads San Francisco with 49 of 73 targets, 646 yards and eight touchdowns, and he caught a 55-yard touchdown in Week 12. With Deebo Samuel Sr. out, the target share is concentrated; treat the matchup against a fifth-ranked pass defense as a fair test rather than a reason to sit him.",
    },
    {
      player: "J.J. McCarthy",
      team: "New York",
      position: "QB",
      verdict: "Risky one-QB start",
      note: "McCarthy is 4–1 as New York's starter with 1,356 yards, four touchdowns and three interceptions, and he leads the NFL at 10.9 air yards per attempt. San Francisco allows 221.0 passing yards per game, 14th in the NFL, so the matchup is neutral rather than inviting. Superflex expectations are different: positional scarcity keeps him in the conversation.",
    },
    {
      player: "Malik Nabers",
      team: "New York",
      position: "WR",
      verdict: "Start only if active",
      note: "Nabers is questionable with a heel injury and did not practice all week. He has 69 catches for 824 yards and three touchdowns and is the first read when he plays, so the decision belongs to the official inactives list rather than to this page.",
    },
    {
      player: "Malachi Fields",
      team: "New York",
      position: "WR",
      verdict: "Matchup-dependent flex",
      note: "Fields caught four of eight targets for 140 yards and a touchdown against Indianapolis and has 16 catches for 350 yards over his last five games, with an NFL-best 18.4 yards per reception. His role grows if Nabers is inactive; otherwise treat him as a matchup-dependent flex.",
    },
    {
      player: "Phil Mafah",
      team: "New York",
      position: "RB",
      verdict: "Deep-league option only",
      note: "Mafah was elevated from the practice squad on Saturday with Skattebo out and Tracy doubtful. His published work so far is 16 special-teams snaps across two earlier games, so there is no evidence of a lead role; treat him as a deep-league option only.",
    },
  ],
  fantasyDeskLabel: "Read the Fantasy Desk",
  fantasyDeskUrl: "https://dukefantasy.com/fantasy-desk",

  drivesTitle: "First two drives",
  drives: [
    {
      title: "How New York divides the early carries",
      body: "Skattebo is out and Tracy is doubtful, so the first series will show how the backfield work is split.",
    },
    {
      title: "How San Francisco divides the early targets",
      body: "With Samuel out, the first two series will show how the targets divide between McCaffrey and Kittle.",
    },
    {
      title: "Whether Nabers is on the field",
      body: "Nabers is questionable with a heel injury and did not practice all week; the first series will show whether he plays.",
    },
  ],
  drivesTip:
    "Lineup tip: where league rules allow, start your early-window players in their position slots so the FLEX stays open for the late window.",

  history:
    "Past results: San Francisco won the teams' most recent meeting 34–24 at MetLife Stadium on Nov 2, 2025, and leads the series 19–17 across 36 regular-season meetings.",

  evidenceLabel: "Sources and verification",
  evidence: [
    {
      label: "Official injury reports",
      detail:
        "49ers.com and giants.com final weekly reports, published Dec 4, 2026, plus the NFL's Saturday update removing Brock Purdy from the injury report. Both were rechecked against the NFL's official Week 13 league injury report at the latest verified check. A Sunday-morning report had not been published at that time.",
    },
    {
      label: "Official transactions",
      detail:
        "Giants' transactions log: RB Tyrone Tracy Jr. designated for return from injured reserve on Dec 2; RB Phil Mafah elevated from the practice squad on Dec 5. The 49ers' log showed no December entries at the latest verified check; its most recent move was Nov 30.",
    },
    {
      label: "Game-day inactives",
      detail:
        "Pending — the official list had not been published at the latest verified check. It is released about 90 minutes before kickoff, and this page does not list inactives until it is.",
    },
  ],
  verifiedAt: "6:36 a.m. PT, Dec 6, 2026",

  art: {
    landscapeBase: "/images/49ers-giants-hero",
    landscapeWidths: [1600, 2400, 3200],
    landscapeWidth: 3200,
    landscapeHeight: 1800,
    portraitBase: "/images/49ers-giants-hero-portrait",
    portraitWidths: [800, 1200, 1600],
    portraitWidth: 1600,
    portraitHeight: 2000,
    // Rows 400-2009 of the 5472x3072 master (3.40:1): the right light tower, the
    // video board, the stands and a band of field. Homepage cover only.
    panoramaBase: "/images/49ers-giants-hero-pano",
    panoramaWidths: [1600, 2400, 3200],
    panoramaWidth: 3200,
    panoramaHeight: 941,
    alt: "Illustration of an empty open-air football stadium in the New Jersey Meadowlands on a cold December afternoon: a dramatic broken winter sky and low sun, lit steel light towers and a blank video board, a warm scarlet and gold tunnel entrance on the left and cool blue and crimson light on the right.",
    caption: "Duke Fantasy illustration.",
    shareImage: "/og/49ers-giants-401873095.jpg",
    accents: { away: ["#aa0000", "#b3995d"], home: ["#3156a4", "#a71930"] },
  },
};

const featureEditions: Record<string, FeatureEdition> = {
  [chiefsAtRams.gameId]: chiefsAtRams,
  [fortyNinersAtGiants.gameId]: fortyNinersAtGiants,
};

/** The published feature cover for a fixture, or null when the page is the standard game page. */
export function getFeatureEdition(gameId: string): FeatureEdition | null {
  return featureEditions[gameId] ?? null;
}

/* ------------------------------------------------------------ page state */

export type FeaturePhase = "pre" | "live" | "final";

/** Which of the three public states the page is showing. */
export function featurePhase(status: GameStatus): FeaturePhase {
  if (status === "final") return "final";
  if (status === "live") return "live";
  return "pre";
}

/** Lineup advice before kickoff; the score section once the game is on. */
export function featurePrimaryAction(phase: FeaturePhase): { href: string; label: string } {
  if (phase === "pre") return { href: "#fantasy-calls", label: "Set your lineup" };
  if (phase === "live") return { href: "#game-status", label: "Follow the live score" };
  return { href: "#game-result", label: "See the final score" };
}

/** Fantasy copy is advice before kickoff and is dated as analysis afterwards. */
export function featureCallsLabel(phase: FeaturePhase, label: string): string {
  return phase === "pre" ? label : `${label} · pregame analysis`;
}

export interface FeatureFeedInput {
  /** When the feed was last read; null until a poll succeeds. */
  asOf: number | null;
  /** The feed's state for this game at that read, or undefined when it carried none. */
  eventState: string | undefined;
  /** Whether the live overlay is currently patching this game. */
  patched: boolean;
}

/**
 * One honest sentence about what the live feed did or did not say, or null
 * when the feed is speaking for the page and the hero already shows it.
 *
 * It never infers an outcome from the clock: an unread feed, a read that did
 * not carry this game, and a read whose in-progress patch has since expired
 * are each reported as such, and the published status stays on screen.
 */
export function featureFeedNote(input: FeatureFeedInput, read: string): string | null {
  if (input.asOf == null) {
    return "Live feed not read yet — showing the published schedule and status.";
  }
  if (input.eventState === undefined) {
    return `Live feed read ${read} did not include this game — showing the published status.`;
  }
  if (
    input.eventState === "scheduled" ||
    input.eventState === "postponed" ||
    input.eventState === "canceled"
  ) {
    return `Live feed read ${read} · no kickoff yet.`;
  }
  if (!input.patched) {
    return `Live feed read ${read} has not confirmed this game's score — showing the published status.`;
  }
  return null;
}
