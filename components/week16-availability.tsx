export const week16AvailabilityDate = "2026-12-21";
const ramsGameId = "401873143";
const cardsGameId = "401873148";

export function Week16Availability({ gameId, teamFilter = "" }: { gameId?: string; teamFilter?: string }) {
  const showRams = (!gameId || gameId === ramsGameId) && (!teamFilter || teamFilter === "los-angeles-rams");
  const showCards = (!gameId || gameId === cardsGameId) && (!teamFilter || teamFilter === "arizona-cardinals");
  if (!showRams && !showCards) return null;
  return (
    <section className="apex-container db-section" id="week16-availability" aria-labelledby="week16-availability-title">
      <h2 id="week16-availability-title">Week 16 team availability</h2>
      <p><time dateTime={week16AvailabilityDate}>Dec. 21, 2026</time> team announcements; later reports may supersede these updates.</p>
      <div className="research-card-grid">
        {showRams && <article className="research-card">
          <header><h3>{gameId ? "Rams at Seahawks" : <a href={"/games/" + ramsGameId}>Rams at Seahawks</a>}</h3></header>
          <p>Davante Adams · The Rams announced they plan to open his 21-day practice window and hope he can play Friday. He was not activated or confirmed to play in that announcement.</p>
          <p><a href="https://www.therams.com/news/rams-injury-updates-will-open-davante-adams-week-16-2026-seahawks-josh-wallace-omar-speights">Rams’ Dec. 21 announcement</a></p>
        </article>}
        {showCards && <article className="research-card">
          <header><h3>{gameId ? "Cardinals at Saints" : <a href={"/games/" + cardsGameId}>Cardinals at Saints</a>}</h3></header>
          <p>Carson Beck · Announced as Arizona’s starting quarterback for Sunday’s Saints game. Kedon Slovis was day-to-day with an abdominal injury. The announcement does not establish a rest-of-season starter.</p>
          <p><a href="https://www.azcardinals.com/news/carson-beck-s-turn-again-cardinals-to-start-rookie-qb-against-saints-kedon-slovis">Cardinals’ Dec. 21 announcement</a></p>
        </article>}
      </div>
    </section>
  );
}
