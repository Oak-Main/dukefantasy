import type { GameStatus } from "@/lib/types";

const billsBroncosGameId = "401873142";
const saturdayRecap = "https://www.nfl.com/news/week-16-saturday-doubleheader-what-we-learned-from-bengals-colts-commanders-vikings";

/** Dated pregame scenarios and narrowly scoped, sourced final notes. */
export function Week16Stakes({ gameId, status }: { gameId: string; status: GameStatus }) {
  if (gameId === "401873155" && status === "final") {
    return (
      <section className="content-section" aria-labelledby="week16-detroit-result">
        <h2 id="week16-detroit-result">Detroit’s Dec. 28 final and NFC division races</h2>
        <p>Detroit defeated New York 17–10, closing Week 16 with all 16 games final. Jahmyr Gibbs carried 25 times for 94 yards and a rushing touchdown, caught four passes for 10 yards and a receiving touchdown, and lost one fumble. Amon-Ra St. Brown caught five passes for 104 yards. Fantasy scoring depends on league settings.</p>
        <p>Detroit and Chicago both finished Week 16 at 12–3. The winner of their Jan. 3 matchup (1:25 p.m. PT on FOX) clinches the NFC North. New York (8–6–1) leads Washington (7–7–1) by one game. A Giants win and a Washington loss in Week 17 would secure the NFC East for New York. Both division titles remained open after Monday’s final.</p>
        <p>On Dec. 28, the NFL announced Gibbs as its first 2027 Pro Bowl selection. At the time, the remaining rosters were scheduled to be revealed on ABC at 7 p.m. PT (10 p.m. ET) on Dec. 30. The announced format calls for no alternates. <a href="https://www.nfl.com/news/lions-rb-jahmyr-gibbs-announced-as-first-player-on-2027-pro-bowl-team">NFL Pro Bowl announcement</a></p>
        <p><a href="https://www.detroitlions.com/news/recap-lions-vs-giants-gibbs-williams-stbrown-goff">Lions recap</a>{" · "}<a href="https://www.giants.com/news/instant-analysis-giants-fall-to-lions-17-10">Giants recap</a>{" · "}<a href="https://www.nfl.com/games/giants-at-lions-2026-reg-16">NFL game center</a>{" · "}<a href="https://www.nfl.com/players/jahmyr-gibbs/stats/logs/">Gibbs NFL game log</a>{" · "}<a href="https://amp.nfl.com/news/giants-qb-j-j-mccarthy-exits-late-in-monday-night-loss-to-lions-with-unspecified-hand-injury">NFL postseason context</a>{" · "}<a href="https://www.nfl.com/news/week-17-schedule-change">Week 17 schedule</a></p>
      </section>
    );
  }
  if (gameId === "401873144" && status === "final") {
    return (
      <section className="content-section" aria-labelledby="week16-carolina-result">
        <h2 id="week16-carolina-result">Carolina’s Dec. 27 box score and Pittsburgh quarterback update</h2>
        <p>Chuba Hubbard carried 27 times for 124 yards and a touchdown, caught two passes for 13 yards and lost two fumbles. His 20th scrimmage touchdown of the season tied DeAngelo Williams’ franchise record.</p>
        <p>Illustrative scoring: with one point per 10 scrimmage yards, six per scrimmage touchdown and minus two per lost fumble, Hubbard earned 15.7 non-PPR, 16.7 half-PPR or 17.7 full-PPR points. League-specific settings may differ.</p>
        <p>Will Howard started Week 16 (10 of 26, 116 yards, four interceptions). Drew Allar entered in relief (6 of 7, 62 yards, one interception and a rushing touchdown). Mike McCarthy said Pittsburgh plans to start Allar against Tennessee in Week 17; this does not change the Week 16 starter.</p>
        <p><a href="https://www.nfl.com/players/chuba-hubbard/stats/logs/">NFL game log</a>{" · "}<a href="https://site.api.espn.com/apis/site/v2/sports/football/nfl/summary?event=401873144">ESPN box score</a>{" · "}<a href="https://www.panthers.com/news/chuba-hubbard-vows-to-be-better-his-teammates-trust-him-to-do-so">Panthers recap</a>{" · "}<a href="https://www.steelers.com/news/batko-s-quick-6-steelers-vs-panthers">Steelers report</a></p>
      </section>
    );
  }
  if (gameId === "401873153" && status === "final") {
    return (
      <section className="content-section" aria-labelledby="week16-kansas-city-result">
        <h2 id="week16-kansas-city-result">Kansas City’s Dec. 27 result</h2>
        <p>Patrick Mahomes completed 23 of 35 passes for 196 yards, two touchdowns and one interception; five rushes gained zero yards. Kansas City is 10–5 and San Francisco is 13–2. San Francisco has won its division but did not clinch the NFC’s No. 1 seed in Week 16.</p>
        <p><a href="https://www.nfl.com/players/patrick-mahomes/stats/logs/">NFL game log</a>{" · "}<a href="https://site.api.espn.com/apis/site/v2/sports/football/nfl/summary?event=401873153">ESPN box score</a>{" · "}<a href="https://media.nfl.com/football-information/2026/playoff-scenarios/week-16-playoff-scenarios">NFL scenarios</a></p>
      </section>
    );
  }
  if (gameId === "401873154" && status === "final") {
    return (
      <section className="content-section" aria-labelledby="week16-jacksonville-result">
        <h2 id="week16-jacksonville-result">Jacksonville’s Dec. 27 box score</h2>
        <p>Trevor Lawrence returned and completed 12 of 24 passes for 141 yards, two touchdowns and one interception. He also rushed four times for 20 yards. Cam Little made all three field goals (each from at least 50 yards) and all three extra points.</p>
        <p>With five fantasy points per made 50-plus-yard field goal and one per extra point, Little’s illustrative total is 18 points; league settings can differ. Jacksonville is 11–4 and had already clinched the AFC South in Week 15.</p>
        <p><a href="https://www.jaguars.com/news/game-report-2026-week-16-jaguars-30-cowboys-24">Jaguars recap</a>{" · "}<a href="https://site.api.espn.com/apis/site/v2/sports/football/nfl/summary?event=401873154">ESPN box score</a>{" · "}<a href="https://www.nfl.com/players/cam-little/stats/logs/">NFL kicking log</a></p>
      </section>
    );
  }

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
