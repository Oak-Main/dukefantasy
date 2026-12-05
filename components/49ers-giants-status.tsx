const reports = [
  {
    team: "San Francisco 49ers",
    source: "https://www.49ers.com/news/brock-purdy-set-to-return-deebo-samuel-sr-out-vs-giants-practice-report-sfvsnyg",
    players: [
      { name: "Brock Purdy", status: "Questionable", detail: "Did not travel with the team Friday for personal reasons." },
      { name: "Deebo Samuel Sr.", status: "Out", detail: "Shoulder." },
    ],
  },
  {
    team: "New York Giants",
    source: "https://www.giants.com/news/injury-report-statuses-new-york-giants-san-francisco-49ers-week-13-metlife-stadium-nfl",
    players: [
      { name: "Cam Skattebo", status: "Out", detail: "Calf." },
      { name: "Malik Nabers", status: "Questionable", detail: "Heel." },
      { name: "Abdul Carter", status: "Questionable", detail: "Neck." },
    ],
  },
] as const;

export const fortyNinersGiantsGameId = "401873095";

export function FortyNinersGiantsStatus({ onInjuryBoard = false }: { onInjuryBoard?: boolean }) {
  return (
    <section className="apex-container db-section" id="sf-nyg-status" aria-labelledby="sf-nyg-status-title">
      <h2 id="sf-nyg-status-title">Week 13 injury report: 49ers at Giants</h2>
      <p>
        Selected game designations from the <time dateTime="2026-12-04">Dec. 4, 2026</time> team reports.
        Kickoff is Dec. 6 at 10 a.m. PT on FOX. The official game-day inactive lists are due about 90 minutes before kickoff.
      </p>
      <div className="research-card-grid">
        {reports.map(({ team, source, players }) => (
          <article className="research-card" key={team}>
            <h3>{team}</h3>
            <ul>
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
