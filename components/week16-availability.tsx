export const week16AvailabilityDate = "2026-12-22";

interface Week16Notice {
  gameId: string;
  matchup: string;
  teams: string[];
  date: string;
  dateLabel: string;
  kind: string;
  items: string[];
  note?: string;
  sources: { label: string; url: string }[];
}

const notices: Week16Notice[] = [
  {
    gameId: "401873140",
    matchup: "Texans at Eagles",
    teams: ["philadelphia-eagles"],
    date: "2026-12-22",
    dateLabel: "Dec. 22, 2026",
    kind: "team announcement",
    items: [
      "Tanner McKee · Named Philadelphia’s starting quarterback for Thursday’s Texans game by head coach Nick Sirianni.",
      "Joe Milton III · Injured in Saturday’s loss to Seattle. Philadelphia listed him with an ankle injury and as not participating on Monday’s practice report.",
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
    teams: ["green-bay-packers", "chicago-bears"],
    date: "2026-12-22",
    dateLabel: "Dec. 22, 2026",
    kind: "practice report",
    items: [
      "Josh Jacobs, Packers · Limited (finger, illness).",
      "Christian Watson, Packers · Limited (quadriceps).",
      "Colston Loveland, Bears · Limited (knee).",
      "Dillon Thieneman, Bears · Did not participate (concussion).",
    ],
    note: "Selected players. Green Bay held a walkthrough, so its designations are estimates. These are practice designations; neither team had listed a game status in this report.",
    sources: [
      { label: "Packers–Bears injury report", url: "https://www.packers.com/news/packers-bears-injury-report-dec-22-2026" },
    ],
  },
  {
    gameId: "401873143",
    matchup: "Rams at Seahawks",
    teams: ["los-angeles-rams"],
    date: "2026-12-21",
    dateLabel: "Dec. 21, 2026",
    kind: "team announcement",
    items: [
      "Davante Adams · The Rams announced they plan to open his 21-day practice window and hope he can play Friday. He was not activated or confirmed to play in that announcement.",
    ],
    sources: [
      { label: "Rams’ Dec. 21 announcement", url: "https://www.therams.com/news/rams-injury-updates-will-open-davante-adams-week-16-2026-seahawks-josh-wallace-omar-speights" },
    ],
  },
  {
    gameId: "401873148",
    matchup: "Cardinals at Saints",
    teams: ["arizona-cardinals"],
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

export function Week16Availability({ gameId, teamFilter = "" }: { gameId?: string; teamFilter?: string }) {
  const shown = notices.filter((notice) =>
    (!gameId || notice.gameId === gameId) && (!teamFilter || notice.teams.includes(teamFilter)));
  if (shown.length === 0) return null;
  return (
    <section className="apex-container db-section" id="week16-availability" aria-labelledby="week16-availability-title">
      <h2 id="week16-availability-title">Week 16 team availability</h2>
      <p>Dated team announcements and practice reports; later reports may supersede these updates.</p>
      <div className="research-card-grid">
        {shown.map((notice) => (
          <div className="research-card" key={notice.gameId}>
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
