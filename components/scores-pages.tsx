"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { ChevronLeft, ChevronRight, CircleOff, RefreshCw } from "lucide-react";
import { patchGames } from "@/lib/live-scoreboard";
import { continuousWeeks, gamesForWeek, requestedScoreboardWeek } from "@/lib/scoreboard";
import type { CardGame } from "@/lib/types";
import { LiveFreshness, LiveScoreAnnouncer } from "./broadcast/live-status";
import { useLiveScoreboard } from "./broadcast/use-live-scoreboard";
import { Monogram } from "./monogram";
import { EmptyState, Freshness, PageHeading } from "./page-parts";
import { GameActionSheet, GameActionsButton, useGameActionSheet } from "./polish/game-actions";
import { BoardSkeleton } from "./polish/skeletons";
import { useSite, useTeamFor } from "./site-context";

type ScoreFilter = "All" | "AFC" | "NFC" | "Favorites";

function GameCard({
  game,
}: {
  game: CardGame;
}) {
  const { mode, favorites, onFavorite } = useSite();
  const teamFor = useTeamFor();
  const away = teamFor(game.awayTeamId);
  const home = teamFor(game.homeTeamId);
  const isFavorite = favorites.has(away.id) || favorites.has(home.id);
  const actions = useGameActionSheet();
  const gameLabel = `${away.shortName} at ${home.shortName}`;

  return (
    <>
      <article className="game-card" {...actions.longPressProps}>
        <div className="game-card__topline">
          <span className={`status status--${game.status}`}>
            {game.status === "live" ? <span className="sr-only">Live: </span> : null}
            {game.statusDetail}
          </span>
          <span>{game.kickoffLabel}</span>
          <button
            className="favorite-button"
            type="button"
            onClick={() => onFavorite(home.id)}
            aria-pressed={isFavorite}
            aria-label={`${isFavorite ? "Remove" : "Add"} ${home.shortName} as a favorite`}
          >
            {isFavorite ? "★" : "☆"}
          </button>
        </div>
        <a className="game-card__matchup" href={`/games/${game.id}`}>
          <div className="team-line">
            <Monogram team={away} />
            <span>
              <small>{away.rank ? `#${away.rank}` : away.conference}</small>
              <strong>{away.shortName}</strong>
              <em>{away.record}</em>
            </span>
            <b>{game.awayScore ?? "—"}</b>
          </div>
          <div className="team-line">
            <Monogram team={home} />
            <span>
              <small>{home.rank ? `#${home.rank}` : home.conference}</small>
              <strong>{home.shortName}</strong>
              <em>{home.record}</em>
            </span>
            <b>{game.homeScore ?? "—"}</b>
          </div>
        </a>
        <div className="game-card__meta">
          <span>{game.venue}</span>
          <span>
            {game.broadcast
              ? game.broadcast
              : game.weather
                ? `${game.weather.temperature}° · ${game.weather.summary}`
                : "Network not assigned"}
          </span>
        </div>
        <div className="game-card__actions">
          <a href={`/games/${game.id}`}>{game.status === "final" ? "Final score" : "Preview"}</a>
          <a href="/watch">Watch status</a>
          <a href={game.venueSlug ? `/stadiums/${game.venueSlug}` : "/stadiums"}>Gameday guide</a>
          <GameActionsButton
            className="game-card__more"
            label={`More actions for ${gameLabel}`}
            onClick={() => actions.setOpen(true)}
          />
        </div>
        {mode === "analysis" && game.line ? (
          <div className="odds-strip">
            <span>MARKET</span>
            <strong>
              {home.abbreviation} {game.line.home}
            </strong>
            <small>Market context · no operator actions</small>
          </div>
        ) : null}
      </article>
      <GameActionSheet
        open={actions.open}
        onOpenChange={actions.setOpen}
        gameLabel={gameLabel}
        matchupHref={`/games/${game.id}`}
        guideHref={game.venueSlug ? `/stadiums/${game.venueSlug}` : "/stadiums"}
      />
    </>
  );
}

export function ScoresPage({ games, broadcastAsOf, requestedWeek }: { games: readonly CardGame[]; broadcastAsOf: string; requestedWeek?: string | string[] }) {
  const { favorites, teams } = useSite();
  const teamFor = useTeamFor();
  const publishedWeeks = useMemo(
    () => [...new Set(games.map((game) => game.week))].sort((a, b) => a - b),
    [games],
  );
  const weeks = useMemo(() => continuousWeeks(publishedWeeks), [publishedWeeks]);
  const [week, setWeek] = useState(() => requestedScoreboardWeek(games, broadcastAsOf, requestedWeek));
  const [filter, setFilter] = useState<ScoreFilter>("All");
  const [isPending, startTransition] = useTransition();
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshMessage, setRefreshMessage] = useState("");
  const weekRail = useRef<HTMLFieldSetElement>(null);
  const gesture = useRef({ active: false, x: 0, y: 0 });
  const { patches } = useLiveScoreboard();
  // Baked rows stay the source of truth for week membership and order; the
  // live overlay (matched by ESPN event id) only moves status, detail, scores.
  const bakedWeekGames = gamesForWeek(games, week);
  const weekGames = patchGames(bakedWeekGames, patches);
  const liveCount = weekGames.filter((game) => game.status === "live").length;
  const filtered = weekGames.filter((game) => {
    const away = teamFor(game.awayTeamId);
    const home = teamFor(game.homeTeamId);
    if (filter === "All") return true;
    if (filter === "Favorites") return favorites.has(away.id) || favorites.has(home.id);
    return away.conference === filter || home.conference === filter;
  });
  const weekIndex = weeks.indexOf(week);
  const previousWeek = weekIndex > 0 ? weeks[weekIndex - 1] : undefined;
  const nextWeek = weekIndex >= 0 && weekIndex < weeks.length - 1 ? weeks[weekIndex + 1] : undefined;
  const shownIds = new Set(filtered.map((game) => game.id));
  const announcerGames = bakedWeekGames
    .filter((game) => shownIds.has(game.id))
    .map((game) => ({
      id: game.id,
      status: game.status,
      away: teamFor(game.awayTeamId).shortName,
      home: teamFor(game.homeTeamId).shortName,
    }));

  const updateWeek = (value: number | undefined) => {
    if (value == null || value === week) return;
    startTransition(() => setWeek(value));
  };

  useEffect(() => {
    const active = weekRail.current?.querySelector<HTMLElement>(`[data-week="${week}"]`);
    active?.scrollIntoView({ behavior: "auto", block: "nearest", inline: "center" });
  }, [week]);

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (!event.isPrimary || event.pointerType === "mouse") return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest("a, button, input, select, textarea, summary, fieldset")) return;
    gesture.current = { active: true, x: event.clientX, y: event.clientY };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (!gesture.current.active) return;
    const deltaX = event.clientX - gesture.current.x;
    const deltaY = event.clientY - gesture.current.y;
    if (window.scrollY <= 1 && deltaY > 0 && Math.abs(deltaY) > Math.abs(deltaX)) {
      setPullDistance(Math.min(64, deltaY * 0.45));
    }
  };

  const finishGesture = (event: React.PointerEvent<HTMLElement>) => {
    if (!gesture.current.active) return;
    const deltaX = event.clientX - gesture.current.x;
    const deltaY = event.clientY - gesture.current.y;
    gesture.current.active = false;
    if (pullDistance >= 46) {
      setRefreshMessage(`Week ${week} is current in the published dataset.`);
    } else if (Math.abs(deltaX) > 62 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
      updateWeek(deltaX < 0 ? nextWeek : previousWeek);
    }
    setPullDistance(0);
  };

  return (
    <>
      <PageHeading
        eyebrow="PRIORITY 01 · SCOREBOARD"
        title="The slate, without the scavenger hunt."
        description={`Scheduled, final, delayed, and postponed game states with assigned TV networks where locked (${broadcastAsOf ?? "—"} source edition; later fixtures remain subject to NFL flex scheduling).`}
        actions={
          <span className="freshness-stack">
            <Freshness sourceAsOf={broadcastAsOf} />
            <LiveFreshness ids={bakedWeekGames.map((game) => game.id)} />
          </span>
        }
      />
      <div className="sticky-tools scoreboard-tools">
        <div className="scoreboard-week-tools">
          <fieldset className="date-switcher">
            <legend className="sr-only">Change scoreboard week</legend>
            <button
              type="button"
              disabled={previousWeek == null}
              onClick={() => updateWeek(previousWeek)}
              aria-label={previousWeek == null ? "Previous week unavailable" : `View week ${previousWeek}`}
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <span>
              <small>2026 · WEEK {week}</small>
              <strong>{weekGames.length} games published</strong>
            </span>
            <button
              type="button"
              disabled={nextWeek == null}
              onClick={() => updateWeek(nextWeek)}
              aria-label={nextWeek == null ? "Next week unavailable" : `View week ${nextWeek}`}
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </fieldset>
          <fieldset className="scoreboard-week-rail" ref={weekRail}>
            <legend className="sr-only">Select scoreboard week</legend>
            {weeks.map((item) => (
              <button
                type="button"
                key={item}
                data-week={item}
                aria-pressed={week === item}
                onClick={() => updateWeek(item)}
              >
                W{item}
              </button>
            ))}
          </fieldset>
        </div>
        <fieldset className="filter-chips">
          <legend className="sr-only">Score filters</legend>
          {(["All", "AFC", "NFC", "Favorites"] as ScoreFilter[]).map((item) => (
            <button
              type="button"
              key={item}
              aria-pressed={filter === item}
              onClick={() => startTransition(() => setFilter(item))}
            >
              {item}
            </button>
          ))}
        </fieldset>
      </div>
      <section
        className="content-section scoreboard-touch-zone"
        aria-busy={isPending}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishGesture}
        onPointerCancel={() => {
          gesture.current.active = false;
          setPullDistance(0);
        }}
      >
        <div
          className="scoreboard-pull-cue"
          data-ready={pullDistance >= 46 || undefined}
          style={{ "--pull-distance": `${pullDistance}px` } as React.CSSProperties}
          aria-hidden="true"
        >
          <RefreshCw />
          <span>{pullDistance >= 46 ? "Release to check" : "Pull to refresh"}</span>
        </div>
        <span className="sr-only" aria-live="polite" aria-atomic="true">
          {refreshMessage || `Week ${week}. ${filtered.length} games shown${filter === "All" ? "" : ` for ${filter}`}.`}
        </span>
        <LiveScoreAnnouncer games={announcerGames} />
        <div className={liveCount > 0 ? "scoreboard-summary scoreboard-summary--live" : "scoreboard-summary"}>
          <div><span>{weekGames.length}</span><small>WEEK {week} GAMES</small></div>
          <div><span>{weekGames.filter((game) => game.status === "final").length}</span><small>FINAL</small></div>
          {liveCount > 0 ? <div><span>{liveCount}</span><small>LIVE</small></div> : null}
          <div><span>{weekGames.filter((game) => game.status === "scheduled").length}</span><small>SCHEDULED</small></div>
          <div><span>{teams.size}</span><small>TEAMS</small></div>
          <a href="/schedule">Full schedule →</a>
        </div>
        {isPending ? (
          <div role="status" aria-label="Updating scoreboard">
            <BoardSkeleton />
          </div>
        ) : filtered.length ? (
          <div className="game-grid game-grid--two scoreboard-results" key={`${week}-${filter}`}>
            {filtered.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<CircleOff aria-hidden="true" />}
            title={weekGames.length ? "No games match this view." : `Week ${week} is not published yet.`}
            copy={weekGames.length ? "Choose another filter or add a team to My Teams from any game card." : "Move to another week or open the full season schedule."}
            href={weekGames.length ? "/teams" : "/schedule"}
            action={weekGames.length ? "Browse teams" : "Open full schedule"}
          />
        )}
      </section>
    </>
  );
}

export function SchedulePage({ games, description }: { games: readonly CardGame[]; description: string }) {
  const teamFor = useTeamFor();
  const { patches, asOf } = useLiveScoreboard();
  const liveGames = useMemo(() => patchGames(games, patches), [games, patches]);
  const announcerGames = games.map((game) => ({
        id: game.id,
        status: game.status,
        away: teamFor(game.awayTeamId).shortName,
        home: teamFor(game.homeTeamId).shortName,
      }));

  return (
    <>
      <PageHeading
        eyebrow="SEASON-AWARE SCHEDULE"
        title="2026 schedule"
        description={description}
        actions={asOf != null && patches.size > 0 ? <LiveFreshness /> : undefined}
      />
      <section className="content-section schedule-board">
        <LiveScoreAnnouncer games={announcerGames} />
        {liveGames.map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </section>
    </>
  );
}
