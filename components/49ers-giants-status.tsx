const reports = [
  {
    team: "San Francisco 49ers",
    teamSlug: "san-francisco-49ers",
    source: "https://www.49ers.com/news/brock-purdy-set-to-return-deebo-samuel-sr-out-vs-giants-practice-report-sfvsnyg",
    players: [
      { name: "Deebo Samuel Sr.", status: "Out", detail: "Shoulder." },
    ],
  },
  {
    team: "New York Giants",
    teamSlug: "new-york-giants",
    source: "https://www.giants.com/news/injury-report-statuses-new-york-giants-san-francisco-49ers-week-13-metlife-stadium-nfl",
    players: [
      { name: "Cam Skattebo", status: "Out", detail: "Calf." },
      { name: "Malik Nabers", status: "Questionable", detail: "Heel." },
      { name: "Abdul Carter", status: "Questionable", detail: "Neck." },
    ],
  },
] as const;

export const fortyNinersGiantsGameId = "401873095";
export const fortyNinersGiantsReportDate = "2026-12-05";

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
        Selected game designations from the <time dateTime="2026-12-04">Dec. 4, 2026</time> team reports, with later updates dated below.
        Teams publish game-day inactive lists separately.
      </p>
      <div className="research-card-grid">
        {teamReports.map(({ team, teamSlug, source, players }) => (
          <article className="research-card" key={team}>
            <h3>{team}</h3>
            <ul>
              {teamSlug === "san-francisco-49ers" && (
                <li>
                  <strong>Brock Purdy — Removed from injury report</strong>. San Francisco lifted his Friday questionable designation on <time dateTime={fortyNinersGiantsReportDate}>Dec. 5, 2026</time> after he rejoined the team.
                  {" "}<a href="https://www.nfl.com/news/brock-purdy-rejoins-49ers-removed-from-injury-report-again-ahead-of-sunday-s-game-vs-giants" target="_blank" rel="noopener noreferrer">NFL Saturday update</a>
                </li>
              )}
              {players.map(({ name, status, detail }) => (
                <li key={name}><strong>{name} — {status}</strong>. {detail}</li>
              ))}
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
