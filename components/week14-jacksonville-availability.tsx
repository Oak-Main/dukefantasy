const gameId = "401873123";
const gameDaySource = "https://www.jaguars.com/news/in-and-out-2026-week-14-tuten-active-washington-inactive-for-jaguars-vs-steelers";
const injuryReportSource = "https://www.jaguars.com/news/jaguars-saturday-washington-ruled-out";

const inactives = [
  "Parker Washington",
  "CJ Williams",
  "Jalen Huskey",
  "Chris Rodriguez Jr.",
  "Kaevon Merriweather",
  "Bryan Thomas Jr.",
  "Albert Regis",
];

export function Week14JacksonvilleAvailability({
  matchupId, teamFilter = "",
}: { matchupId?: string; teamFilter?: string }) {
  if ((matchupId && matchupId !== gameId) || (teamFilter && teamFilter !== "jacksonville-jaguars")) return null;

  return (
    <section className="apex-container db-section" id="week14-jacksonville" aria-labelledby="week14-jacksonville-title">
      <h2 id="week14-jacksonville-title">Jacksonville Jaguars game-day availability</h2>
      <div className="research-card-grid">
        <article className="research-card">
          <h3>{matchupId ? "Steelers at Jaguars" : <a href={`/games/${gameId}`}>Steelers at Jaguars</a>}</h3>
          <h4><time dateTime="2026-12-14">Dec. 14</time> game-day inactives</h4>
          <ul>
            {inactives.map(name => <li key={name}>{name} · <strong>Inactive</strong></li>)}
          </ul>
          <p>Jacksonville confirmed Bhayshul Tuten and J.K. Dobbins were active for this game.</p>
          <p><a href={gameDaySource}>Jaguars’ official game-day list</a></p>
          <h4><time dateTime="2026-12-12">Dec. 12</time> injury designations</h4>
          <ul>
            <li>Parker Washington · <strong>Out</strong> (shoulder)</li>
            <li>Bhayshul Tuten · <strong>Questionable</strong> (ankle/foot)</li>
          </ul>
          <p><a href={injuryReportSource}>Jaguars’ Saturday injury report</a></p>
        </article>
      </div>
    </section>
  );
}
