const mondayRoundup = "https://amp.nfl.com/news/nfl-news-roundup-latest-league-updates-from-monday-dec-28";

const notices = [
  {
    gameId: "401873156",
    player: "Lamar Jackson · Ravens",
    date: "2026-12-28",
    text: "Head coach Jesse Minter confirmed Jackson will miss Baltimore’s final two games while recovering from thumb surgery.",
    sources: [
      { label: "Ravens team announcement", url: "https://www.baltimoreravens.com/news/lamar-jackson-done-for-2026-derrick-henry-still-confident-bilhal-kone-joins-53-week-17" },
      { label: "NFL Monday updates", url: mondayRoundup },
    ],
  },
  {
    gameId: "401873157",
    player: "Drake Maye · Patriots",
    date: "2026-12-28",
    text: "Mike Vrabel said Maye will not practice this week. A return during the regular season remains possible, with game availability still to be determined.",
    sources: [
      { label: "Patriots press conference", url: "https://www.patriots.com/news/transcript-head-coach-mike-vrabel-press-conference-12-28-x9747" },
      { label: "NFL report", url: "https://amp.nfl.com/news/mike-vrabel-drake-maye-wont-practice-week-17-patriots" },
    ],
  },
  {
    gameId: "401873163",
    player: "Geno Smith · Jets",
    date: "2026-12-28",
    text: "Aaron Glenn had no new update on Smith’s knee injury on Monday and said Smith remains the starter if healthy. Week 17 availability is pending.",
    sources: [
      { label: "Jets team announcement", url: "https://www.newyorkjets.com/news/jets-notebook-geno-smith-injury-update-cade-klubnik-12-28-2026" },
      { label: "NFL Monday updates", url: mondayRoundup },
    ],
  },
  {
    gameId: "401873165",
    player: "CeeDee Lamb · Cowboys",
    date: "2026-12-28",
    text: "Lamb entered concussion protocol after the Dec. 27 Jaguars game. His Week 17 game designation is pending.",
    sources: [
      { label: "Cowboys team updates", url: "https://www.dallascowboys.com/news/updates-december-2026" },
      { label: "NFL Monday updates", url: mondayRoundup },
    ],
  },
  {
    gameId: "401873165",
    player: "J.J. McCarthy · Giants",
    date: "2026-12-29",
    text: "McCarthy left Monday’s game with a throwing-hand injury. Further testing, including an MRI, was reported for Tuesday. No diagnosis or Week 17 starter change had been confirmed at the time of this review.",
    sources: [
      { label: "NFL postgame injury report", url: "https://amp.nfl.com/news/giants-qb-j-j-mccarthy-exits-late-in-monday-night-loss-to-lions-with-unspecified-hand-injury" },
      { label: "Tuesday testing report", url: "https://www.si.com/nfl/giants/onsi/giants-jj-mccarthy-injury-update-mri-throwing-hand-01mb06f4dm1f" },
    ],
  },
];

export function Week17Availability({ gameId }: { gameId?: string }) {
  const shown = notices.filter(notice => !gameId || notice.gameId === gameId);
  if (!shown.length) return null;
  return (
    <section className="apex-container db-section" id="week17-availability" aria-labelledby="week17-availability-title">
      <h2 id="week17-availability-title">Week 17 team availability</h2>
      <p>Dated team announcements and injury updates. Check each game’s official inactive list when it is published.</p>
      <div className="research-card-grid">
        {shown.map(notice => (
          <div className="research-card" key={notice.player}>
            <h3>{gameId ? notice.player : <a href={`/games/${notice.gameId}`}>{notice.player}</a>}</h3>
            <p><time dateTime={notice.date}>{notice.date}</time></p>
            <p>{notice.text}</p>
            <p>{notice.sources.map((source, index) => (
              <span key={source.url}>{index > 0 && " · "}<a href={source.url}>{source.label}</a></span>
            ))}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
