export const week15AvailabilityDate = "2026-12-20";
const fridayAvailabilityDate = "2026-12-18";
const patriotsGameId = "401873139";
const patriotsSource = "https://www.patriots.com/news/week-15-injury-report-patriots-at-chiefs";
export const patriotsLeagueSource = "https://www.nfl.com/news/nfl-week-15-injury-report-2026-season";

const sfGameId = "401873124";
const jaxGameId = "401873132";
const sfActiveSource = "https://www.49ers.com/news/evans-greenlaw-puni-and-samuel-sr-active-vs-chargers-week-15-inactives-sfvslac";
const sfPostgameSource = "https://www.49ers.com/news/after-further-review-shanahan-gives-evans-and-samuel-sr-injury-updates-talks-week-15-win";
const jaxSource = "https://www.jaguars.com/news/friday-news-lawrence-out-sunday";

export function Week15Availability({ gameId, teamFilter = "" }: { gameId?: string; teamFilter?: string }) {
  const showSanFrancisco = (!gameId || gameId === sfGameId) && (!teamFilter || teamFilter === "san-francisco-49ers");
  const showJacksonville = (!gameId || gameId === jaxGameId) && (!teamFilter || teamFilter === "jacksonville-jaguars");
  const showPatriots = (!gameId || gameId === patriotsGameId) && (!teamFilter || teamFilter === "new-england-patriots");
  if (gameId && !showSanFrancisco && !showJacksonville && !showPatriots) return null;

  return (
    <section className="apex-container db-section" id="week15-availability" aria-labelledby="week15-availability-title">
      <h2 id="week15-availability-title">Week 15 team availability and injury updates</h2>
      <p>Selected team announcements for December 17–21. Each injury designation, game-day status and postgame update carries its own date.</p>
      {!showSanFrancisco && !showJacksonville && !showPatriots && <p>No selected Week 15 team update for this team.</p>}
      <div className="research-card-grid">
        {showPatriots && (
          <article className="research-card">
            <h3>{gameId ? "Patriots at Chiefs" : <a href={"/games/" + patriotsGameId}>Patriots at Chiefs</a>}</h3>
            <h4><time dateTime={week15AvailabilityDate}>Dec. 20</time> updated injury designations</h4>
            <ul>
              <li>TreVeyon Henderson · <strong>Out</strong> (illness; downgraded Dec. 20).</li>
              <li>Drake Maye · <strong>Out</strong> (fibula; designated Dec. 19).</li>
              <li>Tommy DeVito · <strong>Questionable</strong> (chest; designated Dec. 19).</li>
            </ul>
            <p>These are dated pregame injury designations, not the official game-day inactive list or a starting-quarterback announcement.</p>
            <p>Monday, Dec. 21 at 8:15 p.m. ET / 5:15 p.m. PT on ABC and ESPN, per the NFL.</p>
            <p><a href={patriotsSource}>Patriots’ official injury report</a> · <a href={patriotsLeagueSource}>NFL Week 15 injury and broadcast listings</a></p>
            <h4><time dateTime="2026-12-21">Dec. 21</time> game-day availability (3:45 p.m. PT)</h4>
            <ul>
              <li>Tommy DeVito · <strong>Active</strong></li>
              <li>DeMario Douglas · <strong>Active</strong></li>
              <li>Drake Maye · <strong>Inactive</strong></li>
              <li>TreVeyon Henderson · <strong>Remained on injured reserve</strong> (not activated; not a game-day inactive-list entry).</li>
              <li>Caleb Lomu · <strong>Placed on injured reserve</strong> (knee).</li>
            </ul>
            <p>These selected statuses apply to the Dec. 21 Chiefs game only, not Week 16.</p>
            <p><a href="https://www.patriots.com/news/inactives-analysis-patriots-qb-tommy-devito-officially-active-for-monday-night-football-vs-the-chiefs">Patriots’ official Dec. 21 availability report</a></p>
          </article>
        )}
        {showJacksonville && (
          <article className="research-card">
            <h3>{gameId ? "Jaguars at Texans" : <a href={"/games/" + jaxGameId}>Jaguars at Texans</a>}</h3>
            <h4><time dateTime={fridayAvailabilityDate}>Dec. 18</time> team announcement</h4>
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
            <h4><time dateTime={fridayAvailabilityDate}>Dec. 18</time> postgame injury update</h4>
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
