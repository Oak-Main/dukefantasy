import { getGame } from "@/lib/cfb-dataset";
import { confirmedPlayoffClinches } from "@/lib/content-refresh";
import { EvidenceLinks } from "./evidence-links";

const pacificTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

export function ConfirmedPlayoffClinches({ gameId }: { gameId?: string }) {
  const game = gameId ? getGame(gameId) : undefined;
  const claims = confirmedPlayoffClinches.filter(claim => !gameId ||
    claim.triggerGameIds.includes(gameId) ||
    (game?.week === claim.week && [game.awayTeamId, game.homeTeamId].includes(claim.teamSlug))
  );
  if (!claims.length) return null;
  return (
    <section className="content-section" aria-labelledby="confirmed-playoff-clinches">
      <h2 id="confirmed-playoff-clinches">Confirmed playoff clinches</h2>
      <div className="research-card-grid">
        {claims.map(claim => (
          <article key={claim.teamSlug + claim.kind} className="research-card">
            <h3>{claim.heading}</h3>
            <p>{claim.detail}</p>
            <p>Confirmed <time dateTime={claim.confirmedAt}>{pacificTime.format(new Date(claim.confirmedAt))}</time>.{" "}
              <a href={claim.officialSource}>Official confirmation</a>
            </p>
            <EvidenceLinks urls={claim.sources.filter(url => url !== claim.officialSource)} />
          </article>
        ))}
      </div>
    </section>
  );
}
