"use client";

import type { ComponentProps, ReactNode } from "react";
import { gameAnswer, patriotsLeagueSource, reviewedGameBroadcast } from "@/lib/game-answer";
import { applyLivePatch } from "@/lib/live-scoreboard";
import type { FeatureEdition, Game, Team } from "@/lib/types";
import { FortyNinersGiantsStatus, fortyNinersGiantsGameId } from "./49ers-giants-status";
import { LiveFreshness, LiveScoreAnnouncer } from "./broadcast/live-status";
import { useLiveScoreboard } from "./broadcast/use-live-scoreboard";
import {
  FeatureCalls,
  FeatureCover,
  FeatureCta,
  FeatureDrives,
  FeatureEvidence,
  FeatureNotes,
  FeatureResult,
  FeatureStats,
} from "./feature/game-feature";
import GamedayPlannerCard from "./GamedayPlannerCard";
import { Monogram } from "./monogram";
import { Freshness } from "./page-parts";
import { useSite } from "./site-context";
import { SourceMeta } from "./SourceMeta";
import { Week16Stakes } from "./week16-stakes";

type PlannerProps = ComponentProps<typeof GamedayPlannerCard>;

function TeamHero({ team, score }: { team: Team; score?: number }) {
  return (
    <div className="team-hero">
      <Monogram team={team} size="lg" />
      <span>
        <small>{team.rank ? `#${team.rank}` : team.conference}</small>
        <strong>{team.name}</strong>
        <em>{team.record}</em>
      </span>
      {score !== undefined ? <b>{score}</b> : null}
    </div>
  );
}

export function GamePage({ game: bakedGame, feature, away, home, radio, parking, injuryNotes, weekNotes }: {
  game: Game;
  feature: FeatureEdition | null;
  away: Team;
  home: Team;
  radio: PlannerProps["radio"];
  parking: PlannerProps["parking"];
  /** Dated notes rendered on the server, above and below the live-dependent ones. */
  injuryNotes: ReactNode;
  weekNotes: ReactNode;
}) {
  const { mode, favorites, onFavorite } = useSite();
  const { patches } = useLiveScoreboard();
  // Status, detail and score follow the live feed (same ESPN event id); the
  // rest of the page stays dataset-backed.
  const reviewedFinal = feature && bakedGame.status === "final" && bakedGame.provenance.verificationStatus === "corroborated";
  const sourceGame = reviewedFinal ? bakedGame : applyLivePatch(bakedGame, patches.get(bakedGame.id));
  const game = sourceGame.id === "401873139" ? { ...sourceGame, broadcast: reviewedGameBroadcast(sourceGame) } : sourceGame;
  const previewFeature = game.status === "final" ? null : feature;
  const verifiedAnswer = feature ? null : gameAnswer(game, away.name, home.name);
  const hero = (
    <div className="game-hero" id={feature ? "game-status" : undefined}>
      <LiveScoreAnnouncer
        games={[{ id: bakedGame.id, status: bakedGame.status, away: away.shortName, home: home.shortName }]}
      />
      <div className="game-hero__meta">
        <span className={`status status--${game.status}`}>
          {game.status === "live" ? <span className="sr-only">Live: </span> : null}
          {game.statusDetail}
        </span>
        <span className="freshness-stack">
          <Freshness sourceAsOf={game.provenance.sourceAsOf} />
          <LiveFreshness ids={[bakedGame.id]} />
        </span>
      </div>
      <div className="game-hero__matchup">
        <TeamHero team={away} score={game.awayScore} />
        <div className="game-hero__center">
          <h1 className="sr-only">{feature && game.status === "final"
            ? `Final score: ${away.name} ${game.awayScore}, ${home.name} ${game.homeScore}`
            : `${away.name} at ${home.name} ${game.status === "final" ? "final score" : "game preview"}`}</h1>
          <span>{game.kickoffLabel}</span>
          <strong>{game.broadcast ?? "Broadcast provider not configured"}</strong>
          <small>{game.venue} · {game.city}{game.country ? `, ${game.country}` : ""}{game.neutralSite ? ` · Neutral site; ${home.name} designated home` : ""}</small>
        </div>
        <TeamHero team={home} score={game.homeScore} />
      </div>
      {feature ? <FeatureCta edition={feature} game={game} /> : null}
      <div className="game-action-row">
        <a href="/watch">Watch status</a>
        <a href="/watch#radio">Audio status</a>
        <a href={game.venueSlug ? `/stadiums/${game.venueSlug}` : "/stadiums"}>Venue guide</a>
        <a href="/playoff-bracket">Bracket</a>
        <button type="button" onClick={() => onFavorite(home.id)} aria-pressed={favorites.has(home.id)}>
          {favorites.has(home.id) ? "★ Favorited" : "☆ Favorite"}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {feature ? (
        <FeatureCover edition={feature} game={game}>
          {hero}
        </FeatureCover>
      ) : (
        hero
      )}
      {verifiedAnswer && (
        <section className="content-section" aria-label="Verified matchup facts">
          <p>{verifiedAnswer}</p>
          {!!game.sourceUrls?.length && (
            <p>
              Sources: {game.sourceUrls.map((url, index) => (
                <span key={url}>
                  {index > 0 && " · "}
                  <a href={url}>{new URL(url).hostname === "site.api.espn.com" ? "ESPN scoreboard" : new URL(url).pathname.startsWith("/games/") ? "NFL game center" : "NFL schedule"}</a>
                </span>
              ))}
              {game.id === "401873139" && <> · <a href={patriotsLeagueSource}>NFL injury and broadcast listing (Dec. 20)</a></>}
            </p>
          )}
        </section>
      )}
      {injuryNotes}
      <Week16Stakes gameId={game.id} status={game.status} />
      {weekNotes}
      {game.id === fortyNinersGiantsGameId ? <FortyNinersGiantsStatus archived={game.status === "live" || game.status === "final"} /> : null}
      {previewFeature ? <FeatureStats edition={previewFeature} /> : null}
      {feature ? <FeatureResult game={game} away={away} home={home} /> : null}

      <section className="content-section game-layout">
        <div className="game-main">
          {!feature || previewFeature ? (
            <GamedayPlannerCard
              game={{
                awayTeam: { name: away.name, abbreviation: away.abbreviation, color: away.color, logo: away.logo },
                homeTeam: { name: home.name, abbreviation: home.abbreviation, color: home.color, logo: home.logo },
                date: game.date.slice(0, 10),
                kickoffLabel: game.kickoffLabel,
                broadcast: game.broadcast ? { network: game.broadcast, kickoffTime: game.kickoffLabel } : undefined,
                venue: game.venue,
                city: game.city || "",
              }}
              weather={game.weather ? { temperature: game.weather.temperature, summary: game.weather.summary, windMph: game.weather.windMph } : null}
              radio={radio}
              parking={parking}
              ticketUrl={null}
            />
          ) : null}
          {previewFeature ? <FeatureNotes edition={previewFeature} /> : null}
          {previewFeature ? <FeatureCalls edition={previewFeature} game={game} /> : null}
          {previewFeature ? <FeatureDrives edition={previewFeature} /> : null}
          {previewFeature ? <FeatureEvidence edition={previewFeature} /> : null}
        </div>
        <aside className="game-sidebar">
          <article className="sidebar-card">
            <span className="eyebrow">GAMEDAY</span>
            <h2>{game.weather ? `${game.weather.temperature}° · ${game.weather.summary}` : game.venue}</h2>
            {game.weather ? <p>Wind {game.weather.windMph} mph</p> : null}
            <a href={game.venueSlug ? `/stadiums/${game.venueSlug}` : "/stadiums"}>Parking, bags & transit →</a>
          </article>
          {mode === "analysis" && game.line ? (
            <article className="sidebar-card sidebar-card--gold">
              <span className="eyebrow">MARKET CONTEXT</span>
              <h2>{home.abbreviation} {game.line.home}</h2>
              <p>No licensed odds provider or operator action is configured.</p>
              <div className="sparkline" role="img" aria-label={`Line movement from ${game.line.movement[0]} to ${game.line.movement.at(-1)}`}>
                {game.line.movement.map((point, index) => (
                  <span key={`${point}-${index}`} style={{ height: `${32 + Math.abs(point) * 10}%` }} />
                ))}
              </div>
            </article>
          ) : null}
          <article className="sidebar-card">
            <SourceMeta provenance={game.provenance} />
            <a href={`/corrections?record=${game.id}`}>Report a data issue →</a>
          </article>
        </aside>
      </section>
    </>
  );
}
