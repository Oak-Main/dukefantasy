export const week15AvailabilityDate = "2026-12-18";

const sfGameId = "401873124";
const jaxGameId = "401873132";
const sfActiveSource = "https://www.49ers.com/news/evans-greenlaw-puni-and-samuel-sr-active-vs-chargers-week-15-inactives-sfvslac";
const sfPostgameSource = "https://www.49ers.com/news/after-further-review-shanahan-gives-evans-and-samuel-sr-injury-updates-talks-week-15-win";
const jaxSource = "https://www.jaguars.com/news/friday-news-lawrence-out-sunday";

export function Week15Availability({ gameId, teamFilter = "" }: { gameId?: string; teamFilter?: string }) {
  const showSanFrancisco = (!gameId || gameId === sfGameId) && (!teamFilter || teamFilter === "san-francisco-49ers");
  const showJacksonville = (!gameId || gameId === jaxGameId) && (!teamFilter || teamFilter === "jacksonville-jaguars");
  if (gameId && !showSanFrancisco && !showJacksonville) return null;

  return (
    <section className="apex-container db-section" id="week15-availability" aria-labelledby="week15-availability-title">
      <h2 id="week15-availability-title">Week 15 team availability and injury updates</h2>
      <p>Selected team announcements for December 17 and 18. Each game-day status and postgame update carries its own date.</p>
      {!showSanFrancisco && !showJacksonville && <p>No selected Week 15 team update for this team.</p>}
      <div className="research-card-grid">
        {showJacksonville && (
          <article className="research-card">
            <h3>{gameId ? "Jaguars at Texans" : <a href={"/games/" + jaxGameId}>Jaguars at Texans</a>}</h3>
            <h4><time dateTime={week15AvailabilityDate}>Dec. 18</time> team announcement</h4>
            <ul>
              <li>Trevor Lawrence · <strong>Out</strong> (concussion).</li>
              <li>Quinn Ewers · <strong>Confirmed starter</strong> at quarterback.</li>
            </ul>
            <p>Sunday, Dec. 20 at 1 p.m. ET / 10 a.m. PT on CBS. Official game-day inactive lists appear separately on the matchup and injury pages.</p>
            <p><a href={jaxSource}>Jaguars’ Friday quarterback announcement</a> · <a href="https://www.nfl.com/schedules/2026/by-week/week-15">NFL schedule</a></p>
          </article>
        )}
        {showSanFrancisco && (
          <article className="research-card">
            <h3>{gameId ? "49ers at Chargers" : <a href={"/games/" + sfGameId}>49ers at Chargers</a>}</h3>
            <h4><time dateTime="2026-12-17">Dec. 17</time> game-day status</h4>
            <ul>
              <li>Mike Evans · <strong>Active</strong></li>
              <li>Deebo Samuel Sr. · <strong>Active</strong></li>
            </ul>
            <p><a href={sfActiveSource}>49ers’ Thursday game-day announcement</a></p>
            <h4><time dateTime={week15AvailabilityDate}>Dec. 18</time> postgame injury update</h4>
            <ul>
              <li>Mike Evans · Left Achilles tendinitis. Kyle Shanahan reported there was no tear.</li>
              <li>Deebo Samuel Sr. · Shoulder injury remains under evaluation.</li>
            </ul>
            <p>The team will evaluate both players during the week; Week 16 availability is pending.</p>
            <p><a href={sfPostgameSource}>49ers’ Friday injury update</a></p>
          </article>
        )}
      </div>
    </section>
  );
}
