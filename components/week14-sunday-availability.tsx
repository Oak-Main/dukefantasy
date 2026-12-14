const reportDate = "2026-12-11";
const leagueReport = "https://www.nfl.com/news/nfl-week-14-injury-report-2026-season";

const games = [
  {
    id: "401873117",
    title: "Titans at Lions",
    broadcast: "10 a.m. PT · FOX",
    teams: [
      {
        slug: "detroit-lions", sourceLabel: "Lions",
        source: "https://www.detroitlions.com/news/lions-vs-titans-injury-report-dec-11-gibbs-sewell-moore",
        players: [["Jahmyr Gibbs", "Questionable"], ["Isiah Pacheco", "Questionable"], ["Penei Sewell", "Out"]],
        gameDay: {
          date: "2026-12-13",
          label: "Dec. 13",
          players: [["Jahmyr Gibbs", "Inactive"], ["Isiah Pacheco", "Active"], ["Penei Sewell", "Out (injured reserve)"]],
          sources: [
            ["Lions game-day report", "https://www.detroitlions.com/news/inactives-lions-vs-titans-moore-gibbs-wagner"],
            ["Titans inactives", "https://www.tennesseetitans.com/news/game-inactives-week-14-titans-at-lions"],
          ],
        },
      },
    ],
  },
  {
    id: "401873120",
    title: "Rams at 49ers",
    broadcast: "1:25 p.m. PT · FOX · Levi’s Stadium",
    teams: [
      {
        slug: "los-angeles-rams", sourceLabel: "Rams",
        source: "https://www.therams.com/news/rams-injury-report-week-14-2026-at-49ers-myles-garrett-josh-wallace-coleman-shelton",
        players: [["Myles Garrett", "Questionable"]],
        gameDay: {
          date: "2026-12-13",
          label: "Dec. 13",
          players: [["Myles Garrett", "Not listed inactive"]],
          sources: [
            ["Rams official inactives", "https://www.therams.com/news/josh-wallace-and-omar-speights-among-rams-inactives-for-week-14-2026-at-49ers"],
          ],
        },
      },
      {
        slug: "san-francisco-49ers", sourceLabel: "49ers",
        source: "https://www.49ers.com/team/injury-report/",
        players: [["Mike Evans", "Questionable"], ["Deebo Samuel", "Questionable"]],
        gameDay: {
          date: "2026-12-13",
          label: "Dec. 13",
          players: [["Mike Evans", "Active"], ["Deebo Samuel Sr.", "Active"]],
          sources: [
            ["49ers official game-day report", "https://www.49ers.com/news/deebo-samuel-sr-puni-active-vs-rams-week-14-inactives-larvssf"],
          ],
        },
      },
    ],
  },
  {
    id: "401873122",
    title: "Bills at Packers",
    broadcast: "5:20 p.m. PT · NBC",
    teams: [
      {
        slug: "buffalo-bills", sourceLabel: "Bills",
        source: "https://www.buffalobills.com/news/buffalo-bills-injury-report-vs-packers-week-14",
        players: [["Gregory Rousseau", "Out"]],
        gameDay: {
          date: "2026-12-13",
          label: "Dec. 13",
          players: [["Gregory Rousseau", "Inactive"]],
          sources: [["Bills inactives", "https://www.buffalobills.com/news/buffalo-bills-inactives-at-packers-snf-week-14"]],
        },
      },
      {
        slug: "green-bay-packers", sourceLabel: "Packers",
        source: "https://www.packers.com/news/packers-list-five-questionable-rule-out-two-vs-bills-week-14-injury-report",
        players: [["Josh Jacobs", "Questionable"]],
        gameDay: {
          date: "2026-12-13",
          label: "Dec. 13",
          players: [["Josh Jacobs", "Not listed inactive"]],
          sources: [["Packers inactives", "https://www.packers.com/news/packers-bills-week-14-inactives-dec-13-2026"]],
        },
        inGame: {
          date: "2026-12-13",
          note: "Tucker Kraft left with a knee injury and was ruled out for the rest of the game. Afterward, Matt LaFleur said it did not appear to be an ACL tear. Week 15 availability is pending.",
          sources: [
            ["NFL Week 14 injury roundup", "https://www.nfl.com/news/notable-injuries-news-sunday-week-14-games-2026"],
            ["Packers postgame report", "https://www.packers.com/news/game-recap-5-takeaways-from-packers-loss-to-bills-week-14-2026"],
          ],
        },
      },
    ],
  },
] as const;

export function Week14SundayAvailability({ gameId, teamFilter = "" }: { gameId?: string; teamFilter?: string }) {
  const matchups = games.filter((game) =>
    (!gameId || game.id === gameId) && (!teamFilter || game.teams.some((team) => team.slug === teamFilter))
  );
  if (gameId && !matchups.length) return null;

  return (
    <section className="apex-container db-section" id="week14-sunday" aria-labelledby="week14-sunday-title">
      <h2 id="week14-sunday-title">Week 14 Sunday injury designations</h2>
      <p>
        Selected designations from the <time dateTime={reportDate}>Dec. 11</time>{" "}
        <a href={leagueReport}>NFL injury report</a>. Game-day updates carry their own date.
      </p>
      {!matchups.length && <p>No selected Week 14 Sunday designations for this team.</p>}
      <div className="research-card-grid">
        {matchups.map((game) => (
          <article className="research-card" key={game.id}>
            <h3>{gameId ? game.title : <a href={`/games/${game.id}`}>{game.title}</a>}</h3>
            <p>{game.broadcast}</p>
            {game.teams.filter((team) => !teamFilter || team.slug === teamFilter).map((team) => (
              <div key={team.slug}>
                {"inGame" in team && (
                  <>
                    <h4><time dateTime={team.inGame.date}>Dec. 13</time> in-game injury</h4>
                    <p>{team.inGame.note}</p>
                    <ul aria-label="In-game injury sources">
                      {team.inGame.sources.map(([label, url]) => <li key={url}><a href={url}>{label}</a></li>)}
                    </ul>
                  </>
                )}
                {"gameDay" in team && (
                  <>
                    <h4><time dateTime={team.gameDay.date}>{team.gameDay.label}</time> game-day status</h4>
                    <ul>
                      {team.gameDay.players.map(([name, status]) => <li key={name}>{name} · <strong>{status}</strong></li>)}
                    </ul>
                    <ul aria-label="Official game-day sources">
                      {team.gameDay.sources.map(([label, url]) => <li key={url}><a href={url}>{label}</a></li>)}
                    </ul>
                    <h4><time dateTime={reportDate}>Dec. 11</time> injury designations</h4>
                  </>
                )}
                <ul>
                  {team.players.map(([name, status]) => <li key={name}>{name} · <strong>{status}</strong></li>)}
                </ul>
                <p><a href={team.source}>{team.sourceLabel} injury report</a></p>
              </div>
            ))}
          </article>
        ))}
      </div>
    </section>
  );
}
