import { cardGames } from "@/lib/homepage-data";
import { refreshWeek } from "@/lib/content-refresh";
import { LiveInjuryBoard } from "./live-injury-board";

const week = cardGames.filter((game) => game.week === refreshWeek);

/** Hands the browser only this week's games. */
export function LiveInjuries({ view, gameId }: { view: "game" | "desk" | "board"; gameId?: string }) {
  return <LiveInjuryBoard view={view} week={gameId ? week.filter((game) => game.id === gameId) : week} weekNumber={refreshWeek} />;
}
