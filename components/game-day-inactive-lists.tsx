import { getTeamBySlug } from "@/lib/cfb-dataset";
import { inactiveReports, refreshWeek } from "@/lib/content-refresh";
import { EvidenceLinks } from "./evidence-links";

const pacificTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

export function GameDayInactiveLists({ gameId, teamFilter = "" }: { gameId?: string; teamFilter?: string }) {
  const reports = inactiveReports.filter(report =>
    (!gameId || report.gameId === gameId) && (!teamFilter || report.teamSlug === teamFilter)
  ).sort((left, right) => right.week - left.week || right.publishedAt.localeCompare(left.publishedAt));
  if (gameId && !reports.length) return null;

  const currentReports = reports.filter(report => report.week === refreshWeek);
  return (
    <section className="apex-container db-section" id="inactives" aria-labelledby="inactives-title">
      <h2 id="inactives-title">Verified game-day inactives</h2>
      <p>Complete published team lists are shown after two agreeing sources. Absence from an inactive list does not establish active status. Emergency third quarterbacks have conditional playing eligibility.</p>
      {!gameId && (
        <p>{currentReports.length ? `Week ${refreshWeek}: ${currentReports.length} verified team lists.` : `No complete two-source inactive lists for Week ${refreshWeek} have been published here yet.`}{" "}
          {reports.some(report => report.week === 7) && "Historical Week 7 lists remain available."}
        </p>
      )}
      {reports.length ? (
        <div className="research-card-grid">
          {reports.map(report => (
            <article className="research-card" key={report.gameId + report.teamSlug}>
              <h3>{getTeamBySlug(report.teamSlug)?.name ?? report.teamSlug}</h3>
              <p>Week {report.week} · Published <time dateTime={report.publishedAt}>{pacificTime.format(new Date(report.publishedAt))}</time> · Complete team list</p>
              <ul>
                {report.players.map(player => (
                  <li key={player.name}>{player.name}{player.designation === "emergency_qb" ? " — emergency third QB (conditional eligibility)" : " — inactive"}</li>
                ))}
              </ul>
              <EvidenceLinks urls={report.sources} />
              {!gameId && <a href={`/games/${report.gameId}`}>Game details</a>}
              <p>Checked <time dateTime={report.checkedAt}>{pacificTime.format(new Date(report.checkedAt))}</time></p>
            </article>
          ))}
        </div>
      ) : <p className="db-empty">Verified inactive lists will appear when official game-day reports are corroborated.</p>}
    </section>
  );
}
