import type { GameStatus } from "@/lib/types";

const billsBroncosGameId = "401873142";

/** Pregame clinching scenarios. They stop applying at kickoff, so only a scheduled game shows them. */
export function Week16Stakes({ gameId, status }: { gameId: string; status: GameStatus }) {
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
