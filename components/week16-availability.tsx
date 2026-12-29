export const week16AvailabilityDate = "2026-12-26";

const saturdayUpdate = {
  label: "NFL’s Dec. 26 updates",
  url: "https://www.nfl.com/news/nfl-news-roundup-latest-league-updates-from-saturday-dec-26",
};

interface Week16Notice {
  gameId: string;
  matchup: string;
  date: string;
  dateLabel: string;
  kind: string;
  items: string[];
  note?: string;
  sources: { label: string; url: string }[];
}

const notices: Week16Notice[] = [
  {
    gameId: "401873155",
    matchup: "Giants at Lions",
    date: "2026-12-28",
    dateLabel: "Dec. 28, 2026",
    kind: "official game-day and postgame participation",
    items: [
      "Amon-Ra St. Brown was active and played for Detroit. Isiah Pacheco was inactive.",
      "J.J. McCarthy started for New York. He left late with an injury to his throwing hand, and Jameis Winston finished the game at quarterback.",
    ],
    note: "John Harbaugh confirmed the hand injury after the game. Week 17 availability was pending at the time of the postgame report.",
    sources: [
      { label: "Lions inactives", url: "https://www.detroitlions.com/news/inactives-lions-vs-giants-stbrown-teslaa-vaki" },
      { label: "Lions postgame recap", url: "https://www.detroitlions.com/news/recap-lions-vs-giants-gibbs-williams-stbrown-goff" },
      { label: "Giants inactives", url: "https://www.giants.com/news/monday-night-football-injury-report-detroit-lions-amon-ra-st-brown-status-deonte-banks-paulson-adebo" },
      { label: "NFL postgame injury report", url: "https://amp.nfl.com/news/giants-qb-j-j-mccarthy-exits-late-in-monday-night-loss-to-lions-with-unspecified-hand-injury" },
    ],
  },
  {
    gameId: "401873144",
    matchup: "Panthers at Steelers",
    date: "2026-12-27",
    dateLabel: "Dec. 27, 2026",
    kind: "game-day inactives and postgame quarterback announcement",
    items: [
      "Will Howard started Week 16; Drew Allar replaced him during the game. Pittsburgh plans to start Allar in Week 17 against Tennessee.",
      "Mason Rudolph and Pat Freiermuth were inactive. Cooper Rush was listed as the emergency third quarterback.",
    ],
    sources: [
      { label: "Steelers game-day report", url: "https://www.steelers.com/news/steelers-inactives-for-week-16-vs-carolina" },
      { label: "NFL Sunday inactives", url: "https://amp.nfl.com/news/nfl-week-16-inactives-players-ruled-out-sunday-2026-season" },
      { label: "Steelers postgame report", url: "https://www.steelers.com/news/batko-s-quick-6-steelers-vs-panthers" },
      { label: "NFL quarterback report", url: "https://amp.nfl.com/news/steelers-to-start-qb-drew-allar-in-week-17-vs-titans" },
    ],
  },
  {
    gameId: "401873154",
    matchup: "Jaguars at Cowboys",
    date: "2026-12-27",
    dateLabel: "Dec. 27, 2026",
    kind: "verified game participation",
    items: ["Trevor Lawrence returned and played against Dallas after clearing concussion protocol. His Week 16 participation is confirmed by the postgame report and box score."],
    sources: [
      { label: "Jaguars game report", url: "https://www.jaguars.com/news/game-report-2026-week-16-jaguars-30-cowboys-24" },
      { label: "ESPN box score", url: "https://site.api.espn.com/apis/site/v2/sports/football/nfl/summary?event=401873154" },
    ],
  },

  {
    gameId: "401873140",
    matchup: "Texans at Eagles",
    date: "2026-12-24",
    dateLabel: "Dec. 24, 2026",
    kind: "official game-day inactives",
    items: [
      "Houston inactives · Jaden Crumedy, Tank Dell, Ed Ingram, Marlin Klein, Wyatt Teller, Tommy Togiai and Henry To’oTo’o.",
      "Philadelphia inactives · Grant Calcaterra, Ajani Cornelius, Darius Cooper, Jonathan Jones, Will Shipley and Riq Woolen.",
      "Philadelphia listed Jalen Carter, Dallas Goedert and Kelee Ringo as active. Saquon Barkley, Joe Milton and Byron Young were on injured reserve, separate from the inactive list.",
    ],
    sources: [
      { label: "Texans inactives", url: "https://www.houstontexans.com/news/inactives-week-16-at-philadelphia-eagles" },
      { label: "Eagles game-day report", url: "https://www.philadelphiaeagles.com/news/texans-vs-eagles-inactives-nfl-week-16-thursday-night-football-christmas-eve-saquon-barkley-nolan-smith-joe-milton" },
    ],
  },
  {
    gameId: "401873141",
    matchup: "Packers at Bears",
    date: "2026-12-25",
    dateLabel: "Dec. 25, 2026",
    kind: "official game-day inactives",
    items: [
      "Green Bay inactives · Jager Burton, Brandon Cisse, Travis Glover, Kamal Hadden, Donovan Jennings and Kaleb Johnson.",
      "Chicago inactives · Salvon Ahmed, Kyler Gordon, Buddy Johnson, Case Keenum (emergency third quarterback), Clark Phillips III and Jordan van den Berg.",
    ],
    sources: [
      { label: "NFL Christmas inactives", url: "https://www.nfl.com/news/week-16-christmas-inactives-green-bay-packers-at-chicago-bears-buffalo-bills-at-denver-broncos-los-angeles-rams-at-seattle-seahawks" },
    ],
  },
  {
    gameId: "401873142",
    matchup: "Bills at Broncos",
    date: "2026-12-25",
    dateLabel: "Dec. 25, 2026",
    kind: "official game-day inactives",
    items: [
      "Buffalo confirmed Greg Rousseau was active. The Bills listed Skyler Bell, Jude Bowry, Michael Danna, Landon Jackson, Jalon Kilgore and Keleki Latu as inactive.",
      "Denver inactives · Dallen Bentley, Jonathon Cooper, Sam Ehlinger (emergency third quarterback), Kage Casey, Tyler Onyedim, Taylor Rapp and Alex Singleton.",
    ],
    sources: [
      { label: "Bills game-day report", url: "https://www.buffalobills.com/news/buffalo-bills-inactives-vs-broncos-week-16" },
      { label: "NFL Christmas inactives", url: "https://www.nfl.com/news/week-16-christmas-inactives-green-bay-packers-at-chicago-bears-buffalo-bills-at-denver-broncos-los-angeles-rams-at-seattle-seahawks" },
    ],
  },
  {
    gameId: "401873143",
    matchup: "Rams at Seahawks",
    date: "2026-12-25",
    dateLabel: "Dec. 25, 2026",
    kind: "official game-day inactives",
    items: [
      "Los Angeles inactives · Desjuan Johnson, Larrell Murchison, Brennan Presley, Maximus Pulley, Ty Simpson (emergency third quarterback) and Omar Speights.",
      "Seattle inactives · Zach Charbonnet, Irvin Charles, Deven Eastern, Bobby Hart, Joshua Jobe, Chase Lundt and Nick Mullens (emergency third quarterback).",
    ],
    sources: [
      { label: "Rams game-day report", url: "https://www.therams.com/news/omar-speights-and-larrell-murchison-among-rams-inactives-for-week-16-2026-at-seahawks" },
      { label: "NFL Christmas inactives", url: "https://www.nfl.com/news/week-16-christmas-inactives-green-bay-packers-at-chicago-bears-buffalo-bills-at-denver-broncos-los-angeles-rams-at-seattle-seahawks" },
    ],
  },
  {
    gameId: "401873144",
    matchup: "Panthers at Steelers",
    date: week16AvailabilityDate,
    dateLabel: "Dec. 26, 2026",
    kind: "injury designations and roster moves",
    items: [
      "Ikem Ekwonu, Panthers · Activated from Reserve/PUP (knee). He remains questionable.",
      "Jaycee Horn, Panthers · Out (quad). He was not activated from injured reserve.",
      "Pat Freiermuth, Steelers · Downgraded to out (knee/hamstring).",
      "Nick Herbig (ribs) and Chris Boswell (back), Steelers · No game designation.",
    ],
    sources: [saturdayUpdate],
  },
  {
    gameId: "401873149",
    matchup: "Browns at Ravens",
    date: week16AvailabilityDate,
    dateLabel: "Dec. 26, 2026",
    kind: "injury designation update",
    items: ["Quincy Williams, Browns · Cleared concussion protocol and has no game designation."],
    sources: [saturdayUpdate],
  },
  {
    gameId: "401873151",
    matchup: "Patriots at Jets",
    date: week16AvailabilityDate,
    dateLabel: "Dec. 26, 2026",
    kind: "injury designation update",
    items: ["Christian Gonzalez, Patriots · Added to the injury report as questionable (illness)."],
    sources: [saturdayUpdate],
  },
  {
    gameId: "401873153",
    matchup: "49ers at Chiefs",
    date: week16AvailabilityDate,
    dateLabel: "Dec. 26, 2026",
    kind: "injury designation update",
    items: ["Isaac Guerendo · Downgraded to out (pectoral) for Sunday’s game."],
    sources: [saturdayUpdate, { label: "49ers’ Week 16 injury report", url: "https://www.49ers.com/team/injury-report/week/reg-16" }],
  },
  {
    gameId: "401873154",
    matchup: "Jaguars at Cowboys",
    date: week16AvailabilityDate,
    dateLabel: "Dec. 26, 2026",
    kind: "roster moves",
    items: [
      "Tyler Goodson, Cowboys · Activated from injured reserve.",
      "Camden Brown, Cowboys · Placed on injured reserve.",
    ],
    note: "Goodson’s game-day status was pending at the time of the activation.",
    sources: [saturdayUpdate],
  },
  {
    gameId: "401873155",
    matchup: "Giants at Lions",
    date: week16AvailabilityDate,
    dateLabel: "Dec. 26, 2026",
    kind: "injury designations",
    items: [
      "Amon-Ra St. Brown, Lions · Questionable (ribs).",
      "Isiah Pacheco, Lions · Questionable (ankle).",
    ],
    sources: [{ label: "Lions’ Dec. 26 injury report", url: "https://www.detroitlions.com/news/lions-vs-giants-injury-report-dec-26-stbrown-miller-cochran" }],
  },
  {
    gameId: "401873154",
    matchup: "Jaguars at Cowboys",
    date: "2026-12-25",
    dateLabel: "Dec. 25, 2026",
    kind: "final injury report",
    items: [
      "Trevor Lawrence cleared concussion protocol on Dec. 24. Jacksonville reported full participation all week and no game designation on Friday. The team expects him to start in Dallas on Dec. 27. Check the game-day list before kickoff.",
    ],
    sources: [
      { label: "Jaguars clearance announcement", url: "https://www.jaguars.com/news/lawrence-clears-protocol-doing-great" },
      { label: "Friday team report", url: "https://www.jaguars.com/news/jaguars-friday-hunter-questionable-for-sunday" },
    ],
  },
  {
    gameId: "401873140",
    matchup: "Texans at Eagles",
    date: "2026-12-22",
    dateLabel: "Dec. 22, 2026",
    kind: "team announcement",
    items: [
      "Tanner McKee · Named Philadelphia’s starting quarterback for Thursday’s Texans game by head coach Nick Sirianni.",
      "Joe Milton III · Injured in Saturday’s loss to Seattle. Philadelphia listed him with an ankle injury and as not participating on Monday’s practice report, then ruled him out on its Dec. 23 final report.",
      "Cole Payton · McKee’s backup, per the team.",
    ],
    note: "This is a starter announcement, not the official game-day inactive list.",
    sources: [
      { label: "Eagles’ Dec. 22 announcement", url: "https://www.philadelphiaeagles.com/news/tanner-mckee-will-start-thursday-vs-texans-eagles-qb-jalen-hurts-joe-milton-cole-payton" },
      { label: "Eagles injury report", url: "https://www.philadelphiaeagles.com/team/injury-report/" },
    ],
  },
  {
    gameId: "401873141",
    matchup: "Packers at Bears",
    date: "2026-12-24",
    dateLabel: "Dec. 24, 2026",
    kind: "final injury report",
    items: [
      "Josh Jacobs, Packers · No game status; the team says he will be available (finger, illness). Dec. 22 practice: limited.",
      "Christian Watson, Packers · No game status; the team says he will be available (quadriceps). Dec. 22 practice: limited.",
      "Colston Loveland, Bears · No game status; will be available (knee). Dec. 22 practice: limited.",
      "Dillon Thieneman, Bears · Questionable (concussion). Dec. 22 practice: did not participate; full participant on Dec. 23.",
    ],
    note: "Selected players. Green Bay held a walkthrough on Dec. 22, so its designations that day are estimates. This is not the official game-day inactive list.",
    sources: [
      { label: "Packers–Bears final injury report", url: "https://www.packers.com/news/packers-rule-out-three-list-one-questionable-vs-bears-week-16-injury-report" },
      { label: "Dec. 22 practice report", url: "https://www.packers.com/news/packers-bears-injury-report-dec-22-2026" },
    ],
  },
  {
    gameId: "401873143",
    matchup: "Rams at Seahawks",
    date: "2026-12-23",
    dateLabel: "Dec. 23, 2026",
    kind: "team announcement",
    items: [
      "Davante Adams · Ruled out for Friday’s Seahawks game (hamstring) after Wednesday’s practice. The Rams had said on Dec. 21 that they hoped he could play.",
    ],
    sources: [
      { label: "Rams’ Dec. 23 announcement", url: "https://www.therams.com/news/rams-wide-receiver-davante-adams-ruled-out-against-the-seahawks-on-christmas-night" },
      { label: "Rams’ final injury report", url: "https://www.therams.com/news/rams-injury-report-week-16-2026-at-seahawks-davante-adams-ruled-out-and-omar-speights-ruled-out-josh-wallace-no-game-status-designation" },
    ],
  },
  {
    gameId: "401873145",
    matchup: "Bengals at Colts",
    date: "2026-12-25",
    dateLabel: "Dec. 25, 2026",
    kind: "updated final injury report and roster moves",
    items: [
      "Chase Brown, Bengals · Questionable (ankle).",
      "Oren Burks, Bengals · Activated from Reserve/Injured; remains questionable (groin).",
      "Kyle Dugger, Bengals · Placed on Reserve/Injured (ankle) and removed from the injury report.",
      "Akeem Davis-Gaither, Colts · Activated from Reserve/Injured (knee); the updated team report removed his questionable designation.",
    ],
    note: "The Dec. 25 team update supersedes earlier designations. These are not game-day inactives or starting lineup confirmations.",
    sources: [
      { label: "Bengals–Colts injury report, updated Dec. 25", url: "https://www.bengals.com/news/week-16-2026-injury-report-colts-bengals" },
      { label: "Colts’ Dec. 25 activation", url: "https://www.colts.com/news/colts-activate-lb-akeem-davis-gaither-from-ir" },
      { label: "NFL Week 16 injury report", url: "https://amp.nfl.com/news/nfl-week-16-injury-report-2026-season" },
    ],
  },
  {
    gameId: "401873146",
    matchup: "Buccaneers at Falcons",
    date: "2026-12-25",
    dateLabel: "Dec. 25, 2026",
    kind: "final injury report",
    items: [
      "Bijan Robinson · Out (knee).",
      "Drake London · Out (concussion).",
    ],
    note: "The final designations supersede earlier practice statuses; no replacement workload or production is projected. Atlanta’s Friday practice report was an estimate.",
    sources: [
      { label: "Falcons’ Dec. 25 final injury report", url: "https://www.atlantafalcons.com/news/falcons-injury-report-bijan-robinson-drake-london-out-buccaneers" },
      { label: "NFL Week 16 injury report", url: "https://amp.nfl.com/news/nfl-week-16-injury-report-2026-season" },
    ],
  },
  {
    gameId: "401873153",
    matchup: "49ers at Chiefs",
    date: "2026-12-25",
    dateLabel: "Dec. 25, 2026",
    kind: "final injury report",
    items: [
      "Mike Evans · Out (Achilles).",
      "Deebo Samuel Sr. · Out (shoulder).",
      "Dominick Puni · Out (knee).",
      "Deommodore Lenoir · Out (knee).",
      "Isaac Guerendo · Questionable (pectoral); must be activated from Reserve/PUP before playing.",
      "Dre Greenlaw · Questionable (neck).",
    ],
    note: "Official game designations, not game-day inactives or confirmed starting lineups.",
    sources: [
      { label: "49ers’ Dec. 25 final injury report", url: "https://www.49ers.com/news/evans-lenoir-puni-and-samuel-sr-ruled-out-vs-chiefs-practice-report-sfvskc" },
      { label: "NFL Week 16 injury report", url: "https://amp.nfl.com/news/nfl-week-16-injury-report-2026-season" },
    ],
  },
  {
    gameId: "401873148",
    matchup: "Cardinals at Saints",
    date: "2026-12-21",
    dateLabel: "Dec. 21, 2026",
    kind: "team announcement",
    items: [
      "Carson Beck · Announced as Arizona’s starting quarterback for Sunday’s Saints game. Kedon Slovis was day-to-day with an abdominal injury, and the team said he would not get enough practice to play this weekend. The announcement does not establish a rest-of-season starter.",
    ],
    sources: [
      { label: "Cardinals’ Dec. 21 announcement", url: "https://www.azcardinals.com/news/carson-beck-s-turn-again-cardinals-to-start-rookie-qb-against-saints-kedon-slovis" },
    ],
  },
];

export function Week16Availability({ gameId }: { gameId?: string }) {
  const shown = notices.filter((notice) => !gameId || notice.gameId === gameId);
  if (shown.length === 0) return null;
  return (
    <section className="apex-container db-section" id="week16-availability" aria-labelledby="week16-availability-title">
      <h2 id="week16-availability-title">Week 16 team availability</h2>
      <p>Game-day lists appear before earlier team and practice reports. Check the date on each report.</p>
      <div className="research-card-grid">
        {shown.map((notice) => (
          <div className="research-card" key={`${notice.gameId}-${notice.date}-${notice.kind}`}>
            <h3>{gameId ? notice.matchup : <a href={`/games/${notice.gameId}`}>{notice.matchup}</a>}</h3>
            <p><time dateTime={notice.date}>{notice.dateLabel}</time> {notice.kind}</p>
            {notice.items.length === 1
              ? <p>{notice.items[0]}</p>
              : <ul>{notice.items.map((item) => <li key={item}>{item}</li>)}</ul>}
            {notice.note && <p>{notice.note}</p>}
            <p>{notice.sources.map((source, index) => (
              <span key={source.url}>{index > 0 && " · "}<a href={source.url}>{source.label}</a></span>
            ))}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
