const fridayReportDate = "2026-12-04";
const saturdayReportDate = "2026-12-05";
export const fortyNinersGiantsGameId = "401873095";
export const fortyNinersGiantsReportDate = "2026-12-06";

const reports = [
  {
    team: "San Francisco 49ers",
    teamSlug: "san-francisco-49ers",
    source: "https://www.49ers.com/news/brock-purdy-set-to-return-deebo-samuel-sr-out-vs-giants-practice-report-sfvsnyg",
    gameDaySource: "https://www.49ers.com/news/brock-purdy-mike-evans-active-vs-giants-week-13-inactives-sfvsnyg",
    inactives: ["Kurtis Rourke", "Dominick Puni", "Khalid Kareem", "Deebo Samuel Sr.", "Ephesians Prysock"],
    confirmedActive: "Brock Purdy, Mike Evans, DeForest Buckner and Mac Jones",
    players: [
      {
        name: "Brock Purdy",
        status: "Questionable",
        detail: "Did not travel with the team Friday for personal reasons.",
        update: {
          status: "Removed from injury report",
          detail: "Purdy rejoined the team Saturday.",
          source: "https://www.nfl.com/news/brock-purdy-rejoins-49ers-removed-from-injury-report-again-ahead-of-sunday-s-game-vs-giants",
        },
      },
      { name: "Deebo Samuel Sr.", status: "Out", detail: "Shoulder." },
    ],
  },
  {
    team: "New York Giants",
    teamSlug: "new-york-giants",
    source: "https://www.giants.com/news/injury-report-statuses-new-york-giants-san-francisco-49ers-week-13-metlife-stadium-nfl",
    gameDaySource: "https://www.giants.com/news/inactives-week-13-san-francisco-49ers-malik-nabers-abdul-carter-francis-mauigoa-cam-skattebo-nfl",
    inactives: ["Abdul Carter", "J.C. Davis", "Theo Johnson", "Francis Mauigoa", "Cam Skattebo", "Tavierre Thomas"],
    confirmedActive: null,
    players: [
      { name: "Cam Skattebo", status: "Out", detail: "Calf." },
      { name: "Malik Nabers", status: "Questionable", detail: "Heel." },
      { name: "Abdul Carter", status: "Questionable", detail: "Neck." },
    ],
  },
] as const;

export function FortyNinersGiantsStatus({ archived = false, onInjuryBoard = false, teamFilter = "" }: {
  archived?: boolean;
  onInjuryBoard?: boolean;
  teamFilter?: string;
}) {
  const teamReports = teamFilter ? reports.filter(({ teamSlug }) => teamSlug === teamFilter) : reports;
  if (!teamReports.length) return null;

  return (
    <section className="apex-container db-section" id="sf-nyg-status" aria-labelledby="sf-nyg-status-title">
      <h2 id="sf-nyg-status-title">{archived ? "Archived pregame injury report: 49ers at Giants" : "Week 13 injury report: 49ers at Giants"}</h2>
      <p>
        The teams published their complete game-day inactive lists on <time dateTime={fortyNinersGiantsReportDate}>Dec. 6, 2026</time>.
        Selected designations from the <time dateTime={fridayReportDate}>Dec. 4, 2026</time> team reports and the Dec. 5 update appear below the lists.
      </p>
      <div className="research-card-grid">
        {teamReports.map(({ team, source, players, gameDaySource, inactives, confirmedActive }) => (
          <article className="research-card" key={team}>
            <h3>{team}</h3>
            <h4>Game-day inactives</h4>
            <ul aria-label={`${team} game-day inactives`}>
              {inactives.map((player) => <li key={player}>{player}</li>)}
            </ul>
            {confirmedActive && <p>Confirmed active by the team: {confirmedActive}.</p>}
            <p><a href={gameDaySource} target="_blank" rel="noopener noreferrer">{team} game-day report</a></p>
            <h4>Earlier designations</h4>
            <ul>
              {players.map((player) => {
                const { name, status, detail } = player;
                if (!("update" in player)) return <li key={name}><strong>{name} — {status}</strong>. {detail}</li>;

                const { update } = player;
                return (
                  <li key={name}>
                    <strong>{name} — {update.status}</strong> (<time dateTime={saturdayReportDate}>Dec. 5, 2026</time>). {update.detail}
                    {" "}<a href={update.source} target="_blank" rel="noopener noreferrer">NFL Saturday update</a>
                    {" "}Friday status (<time dateTime={fridayReportDate}>Dec. 4, 2026</time>): {status}. {detail}
                  </li>
                );
              })}
            </ul>
            <span className="research-sources">
              <a href={source} target="_blank" rel="noopener noreferrer">{team} team report</a>
            </span>
          </article>
        ))}
      </div>
      {onInjuryBoard
        ? <a href={`/games/${fortyNinersGiantsGameId}`}>49ers–Giants game details</a>
        : <a href="/injuries#sf-nyg-status">See the injury board</a>}
    </section>
  );
}
