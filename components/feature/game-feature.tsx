"use client";

import type { CSSProperties, ReactNode } from "react";
import { useLiveScoreboard } from "../broadcast/use-live-scoreboard";
import {
  featureCallsLabel,
  featureFeedNote,
  featurePhase,
  featurePrimaryAction,
} from "@/lib/feature-editions";
import type { FeatureEdition, Game, Team } from "@/lib/types";
import { FeatureCoverActions, FeatureCoverFrame } from "./feature-cover";

/**
 * Feature cover and editorial modules for a single fixture.
 *
 * The cover keeps the standard game hero (status, matchup, score, action row)
 * as its own children so the score and status pipeline, the existing markup
 * and the integration test's hero region are unchanged; everything added here
 * is layered around it.
 */

const PACIFIC = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/Los_Angeles",
  timeZoneName: "short",
});

function srcSet(base: string, widths: readonly number[], ext: string): string {
  return widths.map((width) => `${base}-${width}.${ext} ${width}w`).join(", ");
}

/**
 * What the live feed did or did not say about this game at its latest read.
 *
 * It never infers an outcome from the clock: an unread feed and a feed that
 * did not carry the game are both reported as such, and the published status
 * stays on screen.
 */
export function FeatureFeedNote({ gameId }: { gameId: string }) {
  const { events, patches, asOf } = useLiveScoreboard();
  const note = featureFeedNote(
    {
      asOf,
      eventState: events.find((candidate) => candidate.id === gameId)?.state,
      patched: patches.has(gameId),
    },
    asOf == null ? "" : PACIFIC.format(asOf),
  );
  if (!note) return null;
  return <p className="feature-feed-note">{note}</p>;
}

export function FeatureCover({
  edition,
  game,
  children,
}: {
  edition: FeatureEdition;
  game: Game;
  children: ReactNode;
}) {
  const art = edition.art;
  // An edition that ships no illustration gets the mirror cover rather than an
  // empty figure.
  if (!art) {
    return (
      <FeatureMirrorCover edition={edition} game={game}>
        {children}
      </FeatureMirrorCover>
    );
  }
  const accentStyle = art.accents
    ? ({
        "--cover-away-from": art.accents.away[0],
        "--cover-away-to": art.accents.away[1],
        "--cover-home-from": art.accents.home[0],
        "--cover-home-to": art.accents.home[1],
      } as CSSProperties)
    : undefined;

  return (
    <FeatureCoverFrame
      caption={art.caption}
      eyebrow={edition.eyebrow}
      kickoff={edition.kickoffLine}
      venue={edition.venueLine}
      style={accentStyle}
      artwork={
        <picture>
          <source
            media="(min-width: 900px)"
            type="image/avif"
            srcSet={srcSet(art.landscapeBase, art.landscapeWidths, "avif")}
            sizes="(min-width: 900px) 1480px"
            width={art.landscapeWidth}
            height={art.landscapeHeight}
          />
          <source
            media="(min-width: 900px)"
            type="image/webp"
            srcSet={srcSet(art.landscapeBase, art.landscapeWidths, "webp")}
            sizes="(min-width: 900px) 1480px"
            width={art.landscapeWidth}
            height={art.landscapeHeight}
          />
          <source
            type="image/avif"
            srcSet={srcSet(art.portraitBase, art.portraitWidths, "avif")}
            sizes="100vw"
            width={art.portraitWidth}
            height={art.portraitHeight}
          />
          <source
            type="image/webp"
            srcSet={srcSet(art.portraitBase, art.portraitWidths, "webp")}
            sizes="100vw"
            width={art.portraitWidth}
            height={art.portraitHeight}
          />
          <img
            src={`${art.portraitBase}-1200.jpg`}
            srcSet={srcSet(art.portraitBase, art.portraitWidths, "jpg")}
            sizes="100vw"
            width={art.portraitWidth}
            height={art.portraitHeight}
            alt={art.alt}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      }
    >
      {children}
      {game.status !== "final" && <>
        <p className="feature-cover__deck">{edition.deck}</p>
        <p className="feature-cover__watch-note">{edition.watchNote}</p>
        <FeatureFeedNote gameId={game.id} />
      </>}
    </FeatureCoverFrame>
  );
}

/**
 * Art-free feature cover: two tilted glass planes standing on a mirrored floor
 * in a shared 3D stage, one plane per side of the matchup, under two soft
 * light beams.
 *
 * The planes are gradient glass — no illustration, no team mark, no lettering —
 * and the hero passed as children stays the accessible name. It reuses the
 * feature-cover typography so a mirror edition reads like every other cover.
 *
 * The stage is decorative and stays span-only: `tests/rendered-html.test.mjs`
 * slices it with a lazy `<div …>[\s\S]*?</div>` to assert that no image ever
 * enters it, so a nested div would truncate that slice and weaken the check.
 */
export function FeatureMirrorCover({
  edition,
  game,
  children,
}: {
  edition: FeatureEdition;
  game: Game;
  children: ReactNode;
}) {
  const accents = edition.accents;
  const style = accents
    ? ({
        "--cover-away-from": accents.away[0],
        "--cover-away-to": accents.away[1],
        "--cover-home-from": accents.home[0],
        "--cover-home-to": accents.home[1],
        "--mirror-away-from": accents.away[0],
        "--mirror-away-to": accents.away[1],
        "--mirror-home-from": accents.home[0],
        "--mirror-home-to": accents.home[1],
      } as CSSProperties)
    : undefined;

  return (
    <section className="feature-cover mirror-cover" style={style}>
      <div className="mirror-cover__stage" aria-hidden="true">
        <span className="mirror-cover__beam mirror-cover__beam--away" />
        <span className="mirror-cover__beam mirror-cover__beam--home" />
        <span className="mirror-plane mirror-plane--away" />
        <span className="mirror-plane mirror-plane--home" />
        <span className="mirror-cover__horizon" />
        <span className="mirror-cover__floor" />
        <span className="mirror-plane mirror-plane--away mirror-plane--reflection" />
        <span className="mirror-plane mirror-plane--home mirror-plane--reflection" />
        <span className="mirror-cover__sheen" />
        <span className="mirror-cover__veil" />
      </div>
      <div className="feature-cover__inner">
        <p className="eyebrow feature-cover__eyebrow">{edition.eyebrow}</p>
        <p className="feature-cover__kickoff">{edition.kickoffLine}</p>
        <p className="feature-cover__venue">{edition.venueLine}</p>
        {children}
        {game.status !== "final" && (
          <>
            <p className="feature-cover__deck">{edition.deck}</p>
            <p className="feature-cover__watch-note">{edition.watchNote}</p>
            <FeatureFeedNote gameId={game.id} />
          </>
        )}
      </div>
    </section>
  );
}

/**
 * The state-aware primary action. It sits between the matchup and the
 * secondary action row so that, on a phone, the matchup, the status, the
 * kickoff and this button all stay above the fold.
 */
export function FeatureCta({ edition, game }: { edition: FeatureEdition; game: Game }) {
  const phase = featurePhase(game.status);
  // The pregame action points at the fantasy calls. An edition that publishes
  // none must not send a reader to an anchor that does not exist.
  const primary =
    phase === "pre" && !edition.calls?.length
      ? edition.notes?.length
        ? { href: "#matchup-notes", label: "Read the matchup notes" }
        : { href: "#game-status", label: "Matchup details" }
      : featurePrimaryAction(phase);
  const secondary = game.status === "final" && game.provenance.sourceUrl
    ? { href: game.provenance.sourceUrl, label: "Official game center" }
    : { href: edition.watchUrl, label: edition.watchLabel };

  return (
    <FeatureCoverActions
      primary={primary}
      secondary={secondary}
    />
  );
}

export function FeatureStats({ edition }: { edition: FeatureEdition }) {
  const stats = edition.stats;
  if (!stats?.length) return null;
  return (
    <section className="feature-stats" aria-label="Team statistics">
      <p className="eyebrow">{edition.statsLabel}</p>
      <div className="feature-stats__row">
        {stats.map((stat) => (
          <article className="feature-stat" data-side={stat.side} key={`${stat.team}-${stat.unit}`}>
            <strong className="feature-stat__value">{stat.value}</strong>
            <span className="feature-stat__unit">{stat.unit}</span>
            <span className="feature-stat__team">
              {stat.team} · {stat.rank}
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}

export function FeatureNotes({ edition }: { edition: FeatureEdition }) {
  const notes = edition.notes;
  if (!notes?.length) return null;
  return (
    <section className="feature-notes" id="matchup-notes">
      <div className="section-heading">
        <div>
          <span className="eyebrow">{edition.notesLabel}</span>
          <h2>{edition.notesTitle}</h2>
        </div>
      </div>
      <div className="feature-notes__grid">
        {notes.map((note) => (
          <article className="feature-note" data-side={note.side} key={note.team}>
            <span className="feature-note__team">{note.team}</span>
            <h3>{note.question}</h3>
            <p>{note.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function FeatureCalls({ edition, game }: { edition: FeatureEdition; game: Game }) {
  const calls = edition.calls;
  if (!calls?.length) return null;
  const label = featureCallsLabel(featurePhase(game.status), edition.callsLabel ?? "Fantasy calls");
  return (
    <section className="feature-calls" id="fantasy-calls">
      <div className="section-heading">
        <div>
          <span className="eyebrow">{label}</span>
          <h2>Start/sit calls for this game</h2>
          <p className="feature-calls__scope">{edition.callsScope}</p>
        </div>
      </div>
      <div className="feature-calls__list">
        {calls.map((call) => (
          <article className="feature-call" key={call.player}>
            <div className="feature-call__head">
              <strong>{call.player}</strong>
              <span>
                {call.team} · {call.position}
              </span>
              <em>{call.verdict}</em>
            </div>
            <p>{call.note}</p>
          </article>
        ))}
      </div>
      <p className="feature-calls__desk">
        <a href={edition.fantasyDeskUrl}>{edition.fantasyDeskLabel} →</a>
      </p>
    </section>
  );
}

export function FeatureDrives({ edition }: { edition: FeatureEdition }) {
  const drives = edition.drives;
  if (!drives?.length) return null;
  return (
    <section className="feature-drives" aria-labelledby="feature-drives-title">
      <span className="eyebrow">Watch list</span>
      <h2 id="feature-drives-title">{edition.drivesTitle}</h2>
      <ol className="feature-drives__list">
        {drives.map((item, index) => (
          <li className="feature-drives__item" key={item.title}>
            <span className="feature-drives__num" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="feature-drives__tip">{edition.drivesTip}</p>
    </section>
  );
}

export function FeatureEvidence({ edition }: { edition: FeatureEdition }) {
  return (
    <section className="feature-evidence" aria-labelledby="feature-evidence-title">
      <span className="eyebrow">{edition.evidenceLabel}</span>
      <h2 id="feature-evidence-title">What each kind of evidence establishes</h2>
      <dl className="feature-evidence__list">
        {edition.evidence.map((item) => (
          <div className="feature-evidence__item" key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.detail}</dd>
          </div>
        ))}
      </dl>
      <p className="feature-evidence__verified">Latest verified check: {edition.verifiedAt}.</p>
      {edition.history ? <p className="feature-evidence__history">{edition.history}</p> : null}
    </section>
  );
}

/** Final result block, rendered above the analysis once the game is final. */
export function FeatureResult({
  game,
  away,
  home,
}: {
  game: Game;
  away: Team;
  home: Team;
}) {
  if (game.status !== "final") return null;
  const event = {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: `Final score: ${away.name} ${game.awayScore}, ${home.name} ${game.homeScore}`,
    sport: "American football",
    startDate: game.kickoffUtc,
    location: { "@type": "Place", name: game.venue },
    awayTeam: { "@type": "SportsTeam", name: away.name },
    homeTeam: { "@type": "SportsTeam", name: home.name },
    sameAs: game.provenance.sourceUrl,
  };
  return (
    <section className="feature-result" id="game-result" aria-label="Final result">
      <span className="eyebrow">Final</span>
      <script type="application/ld+json">{JSON.stringify(event).replaceAll("<", "\\u003c")}</script>
      <p className="feature-result__score">
        <span>{away.name}</span>
        <b>{game.awayScore ?? "–"}</b>
        <span>{home.name}</span>
        <b>{game.homeScore ?? "–"}</b>
      </p>
      <p className="feature-result__note">{game.statusDetail}</p>
    </section>
  );
}
