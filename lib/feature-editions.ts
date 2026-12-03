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
  fantasyDeskLabel: "Read the Duke Fantasy Fantasy Desk",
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

const featureEditions: Record<string, FeatureEdition> = {
  [chiefsAtRams.gameId]: chiefsAtRams,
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
