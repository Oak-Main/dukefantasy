import type { GameStatus } from "@/lib/types";

const billsBroncosGameId = "401873142";
const saturdayRecap = "https://www.nfl.com/news/week-16-saturday-doubleheader-what-we-learned-from-bengals-colts-commanders-vikings";

/** Dated pregame scenarios and narrowly scoped, sourced final notes. */
export function Week16Stakes({ gameId, status }: { gameId: string; status: GameStatus }) {
  if (gameId === "401873145" && status === "final") {
    return (
      <section className="content-section" aria-labelledby="week16-cincinnati-result">
        <h2 id="week16-cincinnati-result">Cincinnati’s Dec. 26 box score</h2>
        <p>Samaje Perine totaled 166 scrimmage yards and two touchdowns. Joe Burrow threw four touchdown passes. Chase Brown was inactive with an ankle injury.</p>
        <p><a href={saturdayRecap}>NFL recap</a>{" · "}<a href="https://www.bengals.com/game-day/2026/regular-season/week-16-colts/highlights">Bengals highlights</a></p>
      </section>
    );
  }
  if (gameId === "401873147" && status === "final") {
    return (
      <section className="content-section" aria-labelledby="week16-washington-result">
        <h2 id="week16-washington-result">Washington’s Dec. 26 box score</h2>
        <p>Jayden Daniels completed 13 of 19 passes for 218 yards and one touchdown. Jacory Croskey-Merritt rushed for 128 yards and a touchdown.</p>
        <p><a href={saturdayRecap}>NFL recap</a>{" · "}<a href="https://www.vikings.com/news/defense-unable-to-pry-football-from-commanders-week-16">Vikings recap</a></p>
      </section>
    );
  }
  if (gameId === "401873143" && status === "final") {
    return (
      <section className="content-section" aria-labelledby="week16-seattle-result">
        <h2 id="week16-seattle-result">Seattle receiving highlight</h2>
        <p>In the Dec. 25 final, Jaxon Smith-Njigba caught nine passes for 121 receiving yards and one touchdown.</p>
        <p><a href="https://www.seahawks.com/news/rapid-reactions-seahawks-fend-off-rams-in-critical-20-13-win">Seahawks recap</a>{" · "}<a href="https://www.therams.com/news/game-recap-rams-fall-to-seahawks-20-13-in-seattle">Rams recap</a></p>
      </section>
    );
  }
  if (gameId === billsBroncosGameId && status === "final") {
    return (
      <section className="content-section" aria-labelledby="week16-buffalo-result">
        <h2 id="week16-buffalo-result">Buffalo's Christmas result and playoff seeding</h2>
        <p>After Buffalo's Dec. 25 win, the league's Week 16 No. 1 seed and first-round bye scenario still required a Jacksonville loss or tie. The Christmas result alone did not secure the bye.</p>
        <p><a href="https://media.nfl.com/football-information/2026/playoff-scenarios/week-16-playoff-scenarios">NFL Week 16 playoff scenarios</a>{" · "}<a href="https://www.buffalobills.com/news/bills-24-broncos-20-final-score-recap-highlights">Bills recap</a></p>
      </section>
    );
  }
  if (gameId !== billsBroncosGameId || status !== "scheduled") return null;
  return (
    <section className="content-section" aria-labelledby="week16-stakes-title">
      <h2 id="week16-stakes-title">What Buffalo and Denver can clinch</h2>
      <p>These are the league’s conditional scenarios entering Week 16, published <time dateTime="2026-12-22">Dec. 22, 2026</time>. Nothing here has been clinched yet.</p>
      <ul>
        <li><strong>Buffalo (12-2)</strong> clinches the AFC’s No. 1 seed and first-round bye with a win and a Jacksonville loss or tie.</li>
        <li><strong>Denver (11-3)</strong> clinches the AFC West with a win and a Kansas City loss or tie, or with a tie and a Kansas City loss.</li>
        <li><strong>Denver</strong> clinches a playoff berth with a win or tie. Results in other games can also clinch it.</li>
      </ul>
      <p><a href="https://media.nfl.com/football-information/2026/playoff-scenarios/week-16-playoff-scenarios">NFL Week 16 playoff scenarios</a></p>
    </section>
  );
}
