import { refreshWeek } from "@/lib/content-refresh";
import { DataBoardHero } from "./data-board-primitives";
import { GameDayInactiveLists } from "./game-day-inactive-lists";
import { InjuryArchiveLinks } from "./injury-archive-links";
import { InjuryHashRedirect } from "./injury-hash-redirect";
import { LiveInjuries } from "./live-injuries";
import { Week16Availability } from "./week16-availability";
import { Week17Availability } from "./week17-availability";

export function InjuryReportPage() {
  return (
    <div className="db-page inj-page">
      <InjuryHashRedirect />
      <DataBoardHero
        eyebrow={`Injury desk · Week ${refreshWeek}`}
        title="The injury report, on the record."
        description="Pick a team or open a game to see who is out. Dated team announcements follow, and earlier weeks are kept in the archive."
      />
      <LiveInjuries view="board" />
      {refreshWeek === 16 ? <Week16Availability /> : null}
      {refreshWeek === 17 ? <Week17Availability /> : null}
      <GameDayInactiveLists week={refreshWeek} />
      <InjuryArchiveLinks />
      <div className="apex-container"><p className="apex-data-note">
        Only published information, with no medical guesses beyond what teams and reporters have stated. Found a mistake? <a href="/corrections">Report it</a>.
      </p></div>
    </div>
  );
}
