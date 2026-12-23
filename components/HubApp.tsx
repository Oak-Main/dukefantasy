"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { ChevronLeft, ChevronRight, CircleOff, RefreshCw } from "lucide-react";
import {
  broadcastAsOf,
  broadcastNote,
  coaches,
  fantasyNotes,
  games,
  getConferenceHub,
  getGame,
  getStadiumBySlug,
  getTeam,
  getTeamBySlug,
  modelEstimatesAvailable,
  portalEvents,
  radioAsOf,
  radioForTeam,
  scenarioGames,
  searchPlayers,
  seasonRules,
  stadiums,
  teams,
  tvRows,
  tvWeeks,
} from "@/lib/cfb-dataset";
import { byeTeams, editionGames, refreshWeek } from "@/lib/content-refresh";
import { brand, disclosureVersion } from "@/lib/config";
import { homepageData, tickerGames } from "@/lib/homepage-data";
import { applyLivePatch, patchGames } from "@/lib/live-scoreboard";
import { gameAnswer, reviewedGameBroadcast } from "@/lib/game-answer";
import { getRosterPlayerBySlug } from "@/lib/player-records";
import {
  continuousWeeks,
  requestedScoreboardWeek,
  gamesForWeek,
} from "@/lib/scoreboard";
import { normalizeForcedOutcomes, runPlayoffSimulation, type ForcedOutcomes } from "@/lib/simulation";
import { getTeamHubData } from "@/lib/team-hub";
import type { Game, Provenance, Team } from "@/lib/types";
import { PlayerRecordPage } from "./player-record-page";
import { SiteSearchPage } from "./site-search-page";
import { SourceMeta } from "./SourceMeta";
import { StadiumDetail, StadiumDirectory } from "./stadium-pages";
import { BroadcastFooter } from "./broadcast/footer";
import { BroadcastHeader } from "./broadcast/header";
import { BroadcastHomepage } from "./broadcast/homepage";
import { LiveFreshness, LiveScoreAnnouncer } from "./broadcast/live-status";
import { ScoreTicker } from "./broadcast/score-ticker";
import { useLiveScoreboard } from "./broadcast/use-live-scoreboard";
import { WatchPage } from "./broadcast/watch-page";
import { CoachingLedger } from "./coaching-ledger";
import { DfsHubPage } from "./dfs-hub";
import { InjuryReportPage } from "./injury-report-page";
import { FortyNinersGiantsStatus, fortyNinersGiantsGameId } from "./49ers-giants-status";
import { Week14JacksonvilleAvailability } from "./week14-jacksonville-availability";
import { Week14SundayAvailability } from "./week14-sunday-availability";
import { Week15Availability, patriotsLeagueSource } from "./week15-availability";
import { Week16Availability } from "./week16-availability";
import { Week16Stakes } from "./week16-stakes";
import { GameDayInactiveLists } from "./game-day-inactive-lists";
import { ConfirmedPlayoffClinches } from "./confirmed-playoff-clinches";
import { FantasyDeskPage } from "./fantasy-desk-page";
import { XAndYsPage } from "./x-and-ys";
import { TeamHub } from "./team-hub/team-hub";
import { ContentSourcesPage, StatLeadersPage, TransactionsPage } from "./nfl-research-pages";
import { FavoritesProvider, useFavoriteGesture } from "./polish/favorites";
import {
  GameActionSheet,
  GameActionsButton,
  useGameActionSheet,
} from "./polish/game-actions";
import { BoardSkeleton } from "./polish/skeletons";
import GamedayPlannerCard from "./GamedayPlannerCard";
import { getFeatureEdition } from "@/lib/feature-editions";
import { ABOUT_AEO_GUIDE, METHODOLOGY_AEO_GUIDE } from "@/lib/aeo-content";
import { AeoReferenceGuide } from "./AeoReferenceGuide";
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

type Mode = "clean" | "analysis";
type ScoreFilter = "All" | "AFC" | "NFC" | "Favorites";

const percent = (value: number) => `${Math.round(value * 100)}%`;

function teamFor(teamId: string) {
  return getTeam(teamId);
}

function ModeDialog({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [jurisdiction, setJurisdiction] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
      <dialog
        ref={dialogRef}
        className="mode-dialog"
        aria-modal="true"
        aria-labelledby="mode-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          onClose();
        }}
      >
        <span className="eyebrow">Optional experience</span>
        <h2 id="mode-dialog-title">Show Odds & DFS Mode?</h2>
        <p>
          Analysis mode adds model distributions and market context. It does not
          confirm legal eligibility, offer wagering, or guarantee an outcome.
        </p>
        <label className="check-row">
          <input
            type="checkbox"
            checked={ageConfirmed}
            onChange={(event) => setAgeConfirmed(event.target.checked)}
          />
          <span>I confirm I am at least 21 years old.</span>
        </label>
        <label>
          Coarse jurisdiction
          <select value={jurisdiction} onChange={(event) => setJurisdiction(event.target.value)}>
            <option value="">Choose a region</option>
            <option value="us-general">United States — general preview</option>
            <option value="outside-us">Outside the United States</option>
            <option value="unknown">Prefer not to say</option>
          </select>
        </label>
        <p className="fine-print">
          No exact birth date or precise location is collected. Operator actions remain disabled
          because no partners or jurisdiction matrix are configured.
        </p>
        <div className="dialog-actions">
          <button className="button button--ghost" type="button" onClick={onClose}>
            Stay in Clean Mode
          </button>
          <button
            className="button button--gold"
            type="button"
            disabled={!ageConfirmed || !jurisdiction}
            onClick={onConfirm}
          >
            Enable preview
          </button>
        </div>
      </dialog>
  );
}

function Monogram({ team, size = "md" }: { team: Team; size?: "sm" | "md" | "lg" }) {
  const favoriteGesture = useFavoriteGesture(team.id, team.shortName);
  return (
    <span
      className={`monogram monogram--${size}${team.logo ? " monogram--img" : ""}`}
      style={{ "--team-color": team.color } as React.CSSProperties}
      aria-hidden="true"
      {...favoriteGesture}
    >
      {team.logo ? (
        <img src={team.logo} alt="" loading="lazy" decoding="async" />
      ) : (
        team.monogram
      )}
    </span>
  );
}

function Freshness({ provenance }: { provenance: Provenance }) {
  const date = new Date(provenance.sourceAsOf).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  return (
    <span className="freshness">
      <span aria-hidden="true" />
      Dataset · as of {date}
    </span>
  );
}

function GameCard({
  game,
  mode,
  favoriteIds,
  onFavorite,
}: {
  game: Game;
  mode: Mode;
  favoriteIds: Set<string>;
  onFavorite: (teamId: string) => void;
}) {
  const away = teamFor(game.awayTeamId);
  const home = teamFor(game.homeTeamId);
  const isFavorite = favoriteIds.has(away.id) || favoriteIds.has(home.id);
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

function PageHeading({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="page-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions ? <div className="page-heading__actions">{actions}</div> : null}
    </header>
  );
}

function SectionHeading({
  eyebrow,
  title,
  href,
  linkLabel = "View all",
}: {
  eyebrow: string;
  title: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>
      {href ? (
        <a href={href}>
          {linkLabel} <span aria-hidden="true">→</span>
        </a>
      ) : null}
    </div>
  );
}

interface HomeProps {
  mode: Mode;
  favorites: Set<string>;
  onFavorite: (teamId: string) => void;
}

function ScoresPage({ mode, favorites, onFavorite, requestedWeek }: HomeProps & { requestedWeek?: string | string[] }) {
  const publishedWeeks = useMemo(
    () => [...new Set(games.map((game) => game.week))].sort((a, b) => a - b),
    [],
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
            <Freshness provenance={games[0].provenance} />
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
          <div><span>{teams.length}</span><small>PROGRAMS</small></div>
          <a href="/schedule">Full schedule →</a>
        </div>
        {isPending ? (
          <div role="status" aria-label="Updating scoreboard">
            <BoardSkeleton />
          </div>
        ) : filtered.length ? (
          <div className="game-grid game-grid--two scoreboard-results" key={`${week}-${filter}`}>
            {filtered.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                mode={mode}
                favoriteIds={favorites}
                onFavorite={onFavorite}
              />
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

function SchedulePage(props: HomeProps) {
  const { patches, asOf } = useLiveScoreboard();
  const liveGames = useMemo(() => patchGames(games, patches), [patches]);
  const announcerGames = useMemo(
    () =>
      games.map((game) => ({
        id: game.id,
        status: game.status,
        away: teamFor(game.awayTeamId).shortName,
        home: teamFor(game.homeTeamId).shortName,
      })),
    [],
  );

  return (
    <>
      <PageHeading
        eyebrow="SEASON-AWARE SCHEDULE"
        title="2026 schedule"
        description={`All 272 regular-season fixtures are listed. Week ${refreshWeek} has ${editionGames.length} games and ${byeTeams.length} byes. Times are Eastern and later games may be flexed.`}
        actions={asOf != null && patches.size > 0 ? <LiveFreshness /> : undefined}
      />
      <section className="content-section schedule-board">
        <LiveScoreAnnouncer games={announcerGames} />
        {liveGames.map((game) => (
          <GameCard
            key={game.id}
            game={game}
            mode={props.mode}
            favoriteIds={props.favorites}
            onFavorite={props.onFavorite}
          />
        ))}
      </section>
    </>
  );
}

function GamePage({ gameId, mode, favorites, onFavorite }: HomeProps & { gameId: string }) {
  const bakedGame = getGame(gameId) ?? games[0];
  const { patches } = useLiveScoreboard();
  // Status, detail and score follow the live feed (same ESPN event id); the
  // rest of the page stays dataset-backed.
  const feature = getFeatureEdition(bakedGame.id);
  const reviewedFinal = feature && bakedGame.status === "final" && bakedGame.provenance.verificationStatus === "corroborated";
  const sourceGame = reviewedFinal ? bakedGame : applyLivePatch(bakedGame, patches.get(bakedGame.id));
  const game = sourceGame.id === "401873139" ? { ...sourceGame, broadcast: reviewedGameBroadcast(sourceGame) } : sourceGame;
  const away = teamFor(game.awayTeamId);
  const home = teamFor(game.homeTeamId);
  const homeEdge = Math.round(game.modelHomeWinProbability * 100);
  const previewFeature = game.status === "final" ? null : feature;
  const verifiedAnswer = feature ? null : gameAnswer(game, away.name, home.name);
  const metrics = [
    ["Play value / drive", away.strength - 65, home.strength - 65],
    ["Successful play rate", 47, 51],
    ["Explosive play index", 61, 55],
    ["Disruption created", 58, 64],
    ["Returning production", away.returningProduction, home.returningProduction],
  ] as const;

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
          <Freshness provenance={game.provenance} />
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
      <Week16Availability gameId={gameId} />
      <Week16Stakes gameId={game.id} status={game.status} />
      <Week15Availability gameId={gameId} />
      <GameDayInactiveLists gameId={gameId} />
      <ConfirmedPlayoffClinches gameId={gameId} />
      {gameId === "401873126" && (
        <section className="content-section" aria-labelledby="bills-week15-scenario">
          <h2 id="bills-week15-scenario">Buffalo clinches the AFC East</h2>
          <p>Buffalo secured the 2026 AFC East title with its 34–28 victory over Chicago on Saturday, Dec. 19. The Bills confirmed the division title in their postgame announcement.</p>
          <p><a href="https://www.buffalobills.com/news/buffalo-bills-clinch-2026-afc-east-title">Bills’ official division title announcement</a> · <a href="https://www.nfl.com/games/bears-at-bills-2026-reg-15">NFL Game Center</a> · <a href="https://media.nfl.com/content/dam/communications/football-communications/2026/playoff-scenarios/12%2015%2026%20-%20Week%2015%20Playoff%20Scenarios.pdf">NFL Week 15 playoff scenarios</a></p>
        </section>
      )}
      <Week14SundayAvailability gameId={gameId} />
      <Week14JacksonvilleAvailability matchupId={gameId} />
      {gameId === fortyNinersGiantsGameId ? <FortyNinersGiantsStatus archived={game.status === "live" || game.status === "final"} /> : null}
      {game.id === "401873109" && (
        <section className="content-section" aria-labelledby="vikings-patriots-inactives">
          <h2 id="vikings-patriots-inactives">Pregame inactive · Drake Maye</h2>
          <p>New England listed quarterback Drake Maye as inactive before the December 10 game.</p>
          <a href="https://www.patriots.com/news/week-14-inactives-vikings-at-patriots">Patriots’ official game-day inactive list</a>
        </section>
      )}
      {previewFeature ? <FeatureStats edition={previewFeature} /> : null}
      {feature ? <FeatureResult game={game} away={away} home={home} /> : null}

      {(!feature || previewFeature) && <section className="content-section" style={{ paddingBottom: 0 }}>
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
          radio={(() => {
            const station = radioForTeam(game.homeTeamId);
            return station?.station ? { station: station.station, frequency: station.frequency ?? "", market: station.market ?? "" } : null;
          })()}
          parking={(() => {
            const stadium = getStadiumBySlug(game.venueSlug);
            return stadium ? { summary: stadium.parking.slice(0, 200), lastVerified: stadium.lastVerified } : null;
          })()}
          ticketUrl={null}
        />
      </section>}

      <section className="content-section game-layout">
        <div className="game-main">
          {previewFeature ? <FeatureNotes edition={previewFeature} /> : null}
          {previewFeature ? <FeatureCalls edition={previewFeature} game={game} /> : null}
          {previewFeature ? <FeatureDrives edition={previewFeature} /> : null}
          {previewFeature ? <FeatureEvidence edition={previewFeature} /> : null}
          {!feature && modelEstimatesAvailable ? (
            <>
              <SectionHeading eyebrow="MODEL SNAPSHOT" title="Why the model leans this way" />
              <article className="win-model-card">
                <div>
                  <span className="eyebrow">HOME WIN ESTIMATE</span>
                  <strong>{homeEdge}%</strong>
                  <small>±{percent(game.modelUncertainty)} uncertainty</small>
                </div>
                <div className="win-model-card__track" aria-hidden="true">
                  <span style={{ width: `${homeEdge}%` }} />
                </div>
                <p>
                  {home.shortName} carries the stronger strength rating and a modest
                  home-context edge. Weather and unverified availability are excluded rather than
                  invented.
                </p>
              </article>
            </>
          ) : null}

          {!feature && !modelEstimatesAvailable ? (
            <article className="win-model-card">
              <div>
                <span className="eyebrow">MATCHUP MODEL</span>
                <strong>Pending 2026 season data</strong>
              </div>
              <p>
                Win probabilities and matchup edges resume once in-season results accumulate.
                Schedules, results, and poll data below are live from the 2026 dataset.
              </p>
            </article>
          ) : null}

          {!feature && modelEstimatesAvailable && (
            <article className="metric-card">
              <div className="metric-card__header">
                <div><Monogram team={away} size="sm" /><strong>{away.abbreviation}</strong></div>
                <span>Original efficiency metrics</span>
                <div><strong>{home.abbreviation}</strong><Monogram team={home} size="sm" /></div>
              </div>
              <div className="metric-list">
                {metrics.map(([label, awayValue, homeValue]) => (
                  <div className="metric-row" key={label}>
                    <b>{awayValue}</b>
                    <div>
                      <span>{label}</span>
                      <div className="split-bar" role="img" aria-label={`${label}: ${away.shortName} ${awayValue}; ${home.shortName} ${homeValue}`}>
                        <i style={{ width: `${awayValue}%` }} />
                        <em style={{ width: `${homeValue}%` }} />
                      </div>
                    </div>
                    <b>{homeValue}</b>
                  </div>
                ))}
              </div>
            </article>
          )}

          {!feature && modelEstimatesAvailable && (
            <article className="mismatch-card">
              <div>
                <span className="eyebrow">POSITIONAL MATCHUPS</span>
                <h2>Where Sunday tilts</h2>
                <p>Color intensity is paired with labels and a text summary for accessibility.</p>
              </div>
              <div className="mismatch-grid" role="img" aria-label={`${home.shortName} has advantages in pass protection and secondary; ${away.shortName} has an advantage at receiver`}>
                {[
                  ["QB", 2], ["RB", -1], ["WR", -3], ["OL", 4], ["DL", 1], ["LB", 0], ["DB", 3], ["ST", -1],
                ].map(([label, edge]) => (
                  <div className={`edge edge--${Number(edge) > 1 ? "home" : Number(edge) < -1 ? "away" : "even"}`} key={label}>
                    <span>{label}</span>
                    <strong>{Number(edge) > 0 ? `+${edge} ${home.abbreviation}` : Number(edge) < 0 ? `${Math.abs(Number(edge))} ${away.abbreviation}` : "Even"}</strong>
                  </div>
                ))}
              </div>
            </article>
          )}
        </div>
        <aside className="game-sidebar">
          <article className="sidebar-card">
            <span className="eyebrow">GAMEDAY</span>
            <h2>{game.weather ? `${game.weather.temperature}° · ${game.weather.summary}` : "Weather unavailable"}</h2>
            <p>{game.weather ? `Wind ${game.weather.windMph} mph. Weather is not part of this dataset release.` : "A live weather provider is not configured."}</p>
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

function PlayoffPage() {
  const [forced, setForced] = useState<ForcedOutcomes>({});
  const [result, setResult] = useState(() => runPlayoffSimulation("saturday-2026", {}, 2_000));
  const [message, setMessage] = useState("Initial quick run · precision target not guaranteed");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const restored = normalizeForcedOutcomes(Object.fromEntries(params.entries()));
    if (Object.keys(restored).length === 0) return;
    setForced(restored);
    setResult(runPlayoffSimulation("saturday-2026", restored, 2_000));
    setMessage("Scenario restored from this URL · run the full simulation when ready");
  }, []);

  const run = () => {
    const next = runPlayoffSimulation("saturday-2026", forced, 20_000);
    setResult(next);
    setMessage(next.converged ? "Precision target reached" : `Bounded at ${next.iterations.toLocaleString()} runs · ±${(next.maxHalfWidth * 100).toFixed(2)} pts max sampling half-width`);
  };

  const share = async () => {
    const query = new URLSearchParams(Object.entries(forced)).toString();
    const url = `${window.location.origin}/playoff-predictor${query ? `?${query}` : ""}`;
    window.history.replaceState(null, "", url);
    if (!navigator.clipboard) {
      setMessage("Reproducible scenario URL is ready in the address bar");
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Reproducible scenario URL copied");
    } catch {
      setMessage("Reproducible scenario URL is ready in the address bar");
    }
  };

  return (
    <>
      <PageHeading
        eyebrow="PRIORITY 03 · SEEDED SIMULATION"
        title="You call the Sundays. The field moves."
        description={`${seasonRules.label}. Committee order is a clearly labeled approximation, never a claim about the real committee.`}
        actions={<Freshness provenance={teams[0].provenance} />}
      />
      <section className="simulator-layout content-section">
        <div className="scenario-builder">
          <div className="scenario-builder__header">
            <span className="eyebrow">FORCE OUTCOMES</span>
            <button type="button" onClick={() => setForced({})}>Clear all</button>
          </div>
          {scenarioGames.map((game) => {
            const away = teamFor(game.awayTeamId);
            const home = teamFor(game.homeTeamId);
            return (
              <fieldset className="scenario-game" key={game.id}>
                <legend>Week {game.week}</legend>
                {[away, home].map((team) => (
                  <label key={team.id}>
                    <input
                      type="radio"
                      name={game.id}
                      checked={forced[game.id] === team.id}
                      onChange={() => setForced((current) => ({ ...current, [game.id]: team.id }))}
                    />
                    <Monogram team={team} size="sm" />
                    <span><strong>{team.shortName}</strong><small>{team.record}</small></span>
                  </label>
                ))}
              </fieldset>
            );
          })}
          <button className="button button--gold button--full" type="button" onClick={run}>Run 20,000 simulations</button>
          <button className="button button--ghost button--full" type="button" onClick={share}>Copy scenario link</button>
          <p className="sim-message" role="status">{message}</p>
        </div>
        <div className="simulation-results">
          <div className="simulation-results__header">
            <div><span className="eyebrow">SIMULATION OUTPUT</span><h2>Projected field</h2></div>
            <span>{result.iterations.toLocaleString()} runs · seed {result.seed}</span>
          </div>
          <div className="field-list">
            {result.results.slice(0, 12).map((teamResult, index) => {
              const team = teamFor(teamResult.teamId);
              return (
                <div className="field-row" key={team.id}>
                  <b>{index + 1}</b>
                  <Monogram team={team} size="sm" />
                  <span><strong>{team.shortName}</strong><small>{team.conference}</small></span>
                  <div>
                    <span>Playoff <strong>{percent(teamResult.playoff)}</strong></span>
                    <span>Bye <strong>{percent(teamResult.bye)}</strong></span>
                    <span>Title <strong>{percent(teamResult.title)}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="bracket" role="img" aria-label="Accessible playoff bracket">
            <span className="eyebrow">BRACKET SNAPSHOT</span>
            <div>
              {result.results.slice(4, 12).map((entry, index) => (
                <div key={entry.teamId}><small>Seed {index + 5}</small><strong>{teamFor(entry.teamId).abbreviation}</strong></div>
              ))}
            </div>
            <p>Top four seeds receive byes under the 2026 twelve-team format. Full probabilities appear in the table above.</p>
          </div>
        </div>
      </section>
    </>
  );
}

function TeamsPage({ teamSlug }: { teamSlug?: string }) {
  const team = teamSlug ? getTeamBySlug(teamSlug) : undefined;
  if (team) return <TeamDetail team={team} />;

  return (
    <>
      <PageHeading
        eyebrow="SEASON-AWARE MEMBERSHIP"
        title="All 32 NFL teams for 2026."
        description="Conference affiliation, AP rank, record, and a strength index derived from published SOS ratings."
      />
      <section className="team-directory content-section">
        {teams.map((item) => (
          <a href={`/teams/${item.slug}`} key={item.id}>
            <Monogram team={item} />
            <span><small>{item.conference} · {item.subdivision}</small><strong>{item.name}</strong><em>{item.record}</em></span>
            <b>{item.strength}</b>
          </a>
        ))}
      </section>
    </>
  );
}

function TeamDetail({ team }: { team: Team }) {
  return <TeamHub {...getTeamHubData(team)} />;
}

function RankingsPage() { return <StatLeadersPage />; }

function NewsletterPage() {
  const [state, setState] = useState<"form" | "pending" | "confirmed" | "unsubscribed">("form");
  const [email, setEmail] = useState("");
  if (state === "unsubscribed") return <SimpleStatus title="You are unsubscribed in the development mail sink." copy="No live message was sent and no production email provider is connected." action={() => setState("form")} actionLabel="Start again" />;
  return (
    <>
      <PageHeading eyebrow="DEVELOPMENT MAIL SINK" title="The Sunday Brief, on your terms." description="A complete double-opt-in and preference flow with no live campaign delivery." />
      <section className="newsletter-page content-section">
        <form onSubmit={(event) => { event.preventDefault(); if (email) setState("pending"); }}>
          <label>Email address<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="fan@example.com" /></label>
          <fieldset><legend>Choose preferences</legend>
            {["Weekly scoreboard", "Portal alerts", "Playoff scenarios", "Coaching carousel", "Stadium & gameday"].map((item) => <label className="check-row" key={item}><input type="checkbox" defaultChecked={item === "Weekly scoreboard"} /><span>{item}</span></label>)}
          </fieldset>
          <label className="check-row"><input type="checkbox" required /><span>I agree to receive the selected development-mode emails. Unsubscribe is always available.</span></label>
          <button className="button button--gold" type="submit">Request confirmation</button>
        </form>
        <aside>
          <span className="eyebrow">DELIVERY STATE</span>
          {state === "pending" ? (
            <>
              <h2>Confirmation captured locally.</h2>
              <p>The development mail sink would send a confirmation link. No live provider is configured.</p>
              <button className="button button--light" type="button" onClick={() => setState("confirmed")}>Simulate confirmation</button>
            </>
          ) : state === "confirmed" ? (
            <>
              <h2>Preferences confirmed.</h2>
              <p>Your subscription is active only in this browser session.</p>
              <button className="button button--ghost" type="button" onClick={() => setState("unsubscribed")}>Unsubscribe</button>
            </>
          ) : (
            <>
              <h2>No production address stored.</h2>
              <p>Double opt-in, unsubscribe, preference segmentation, and suppression behavior are documented before provider activation.</p>
            </>
          )}
        </aside>
      </section>
    </>
  );
}

function CorrectionsPage() {
  const [submitted, setSubmitted] = useState(false);
  if (submitted) return <SimpleStatus title="Correction received." copy="Case CORR-2026-104 was created locally. No personal information was transmitted." action={() => setSubmitted(false)} actionLabel="Report another issue" />;
  return (
    <>
      <PageHeading eyebrow="TRUST WORKFLOW" title="See something wrong? Put it on the record." description="Corrections append a new version; they never silently rewrite historical predictions or source lineage." />
      <form className="correction-form content-section" onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }}>
        <label>Page or record ID<input name="record" defaultValue="Current page" maxLength={120} /></label>
        <label>Issue category<select><option>Score or schedule</option><option>Roster or transfer</option><option>Contract or coach</option><option>Stadium guide</option><option>Source or rights</option><option>Other</option></select></label>
        <label>What should we review?<textarea required minLength={20} maxLength={1200} placeholder="Describe the discrepancy and include a public source when possible." /></label>
        <label>Public source URL (optional)<input type="url" placeholder="https://..." /></label>
        <p>No sensitive medical details, private forum content, or paywalled material. High-risk identity, privacy, and rights issues are quarantined first. Data and site issues can also be reported to <a href="mailto:admin@dukefantasy.com">admin@dukefantasy.com</a>.</p>
        <button className="button button--gold" type="submit">Submit correction</button>
      </form>
    </>
  );
}

function MethodologyPage() {
  const cards = [
    ["Matchup concept", "A future production model would combine play value, pace, continuity, context, and uncertainty; no such trained model or validation artifact ships here."],
    ["Roster moves", "Transaction boards list verified roster moves with dates, positions, and source confidence. Destinations are never inferred and impact scores are not modeled."],
    ["Playoff simulation", "The implemented seeded Monte Carlo uses the 138-team field, bounded runs, validated ±6 forced-game adjustments, explicit precision, and an approximate committee order. It is not a season results engine."],
    ["Coaching concept", "Contract terms come from the 2026 head-coach contract compilation (dual-sourced where possible; private-school gaps stay null). Hot-seat context is not published and is never treated as a firing probability; buyout math runs only on user-supplied guarantee inputs."],
    ["DFS concept", "Floor, median, ceiling, volume, and availability projections would power the gated interface; none ship in this release. No trained projection model or backtest ships in this preview."],
  ];
  return (
    <AeoReferenceGuide
      guide={METHODOLOGY_AEO_GUIDE}
      headingLevel="h1"
      className="apex-citable apex-citable--page"
    >
      <section
        id="methodology-modules"
        className="method-grid content-section"
        aria-label="Model governance modules"
        data-aeo-interactive="true"
      >
        {cards.map(([title, copy], index) => <article id={index === 1 ? "portal" : index === 3 ? "coaching" : undefined} key={title}><span>0{index + 1}</span><h2>{title}</h2><p>{copy}</p><a href="/data-sources">Inspect source policy →</a></article>)}
      </section>
    </AeoReferenceGuide>
  );
}

function DesignSystemPage() {
  const tokens = [
    ["Night", "#07100D", "Primary field"],
    ["Press Box", "#10201A", "Raised surface"],
    ["Signal", "#F4C95D", "Primary action"],
    ["Field", "#9FD356", "Positive state"],
    ["Chalk", "#F1F5EC", "Primary text"],
    ["Fog", "#9BA9A1", "Secondary text"],
  ];
  return (
    <>
      <PageHeading
        eyebrow="LIVING PRODUCT LANGUAGE"
        title="Night Game Ledger"
        description="A compact system for dense Sunday information: high contrast, visible state, restrained motion, and utility before decoration."
      />
      <section className="design-system content-section">
        <article>
          <span className="eyebrow">COLOR TOKENS</span>
          <h2>One dark field, a disciplined signal palette.</h2>
          <div className="token-grid">
            {tokens.map(([name, value, use]) => (
              <div key={name}>
                <span className="token-swatch" style={{ background: value }} aria-hidden="true" />
                <strong>{name}</strong><code>{value}</code><small>{use}</small>
              </div>
            ))}
          </div>
        </article>
        <article>
          <span className="eyebrow">INTERACTION STATES</span>
          <h2>Actions say what will happen.</h2>
          <div className="component-row">
            <button className="button button--gold" type="button">Primary action</button>
            <a className="button button--ghost" href="/methodology">Secondary link</a>
            <button className="button button--ghost" type="button" disabled>Unavailable</button>
          </div>
          <p className="design-note">Keyboard focus is always visible. Disabled controls remain legible and pair with an explanation in product flows.</p>
        </article>
        <article>
          <span className="eyebrow">STATUS & PROVENANCE</span>
          <h2>State belongs next to the claim.</h2>
          <div className="component-row">
            <span className="provider-state provider-state--on">verified</span>
            <span className="provider-state provider-state--off">not configured</span>
            <span className="status status--live">demo state</span>
          </div>
          <p className="design-note">Dataset, modeled, verified, estimated, stale, and unavailable states never share the same visual treatment.</p>
        </article>
        <article>
          <span className="eyebrow">TYPE & SPACING</span>
          <h2 className="design-display">A scoreboard voice with editorial restraint.</h2>
          <p className="design-note">Display headlines compress; body copy breathes. The spacing scale is 4, 8, 12, 16, 24, 32, 48, and 72 pixels.</p>
        </article>
      </section>
    </>
  );
}

function DataSourcesPage() { return <ContentSourcesPage />; }

function PolicyPage({ kind }: { kind: string }) {
  const content: Record<string, { eyebrow: string; title: string; intro: string; sections: [string, React.ReactNode][] }> = {
    about: {
      eyebrow: "INDEPENDENCE STATEMENT",
      title: "Built for the Sunday task, not the scroll.",
      intro: `${brand.name} is a conference-neutral product concept for transparent utility, accessible models, and maintained gameday information.`,
      sections: [["What we value", "Speed, source visibility, corrections, calm monetization, and understandable uncertainty."], ["What we do not do", "No paywall bypasses, fabricated live states, unlicensed marks, guaranteed picks, autoplay, or commercial ranking disguised as editorial judgment."], ["Contact", <>General: <a href="mailto:hello@dukefantasy.com">hello@dukefantasy.com</a> · Social and community: <a href="mailto:socials@dukefantasy.com">socials@dukefantasy.com</a>.</>]],
    },
    privacy: {
      eyebrow: "PRIVACY POLICY",
      title: "Privacy policy",
      intro: "Effective November 18, 2026. What Duke Fantasy collects, why, and the choices you have.",
      sections: [
        ["Who runs Duke Fantasy", <>Duke Fantasy (dukefantasy.com) is operated by Oak and Main Developers LLC, 1223 Cleveland Ave, Suite 200, San Diego, CA 92103, USA. For anything on this page, or to exercise a privacy right, email <a href="mailto:privacy@dukefantasy.com">privacy@dukefantasy.com</a> or <a href="mailto:admin@oakandmain.dev">admin@oakandmain.dev</a>.</>],
        ["What stays in your browser", "There are no accounts. Your favourite teams (cfb-hub:favorites), your display mode (cfb-hub:mode) and the version of the analysis-mode notice you accepted (cfb-hub:disclosure-version) are saved in your browser's local storage on this device. The analysis-mode prompt asks you to confirm you are at least 21 and offers a broad region choice; that answer is not saved or sent to us, and we never ask for a birth date or precise location. Clearing this site's data removes these choices."],
        ["Analytics", "We use Google Analytics 4, loaded through Cloudflare Zaraz, to count page views. It records approximate location, device and browser type, the referring page and the pages you view, and sets first-party cookies holding a random identifier. Cloudflare Web Analytics also counts page views, without cookies. We do not use either to identify you and we do not sell this data. You can block cookies in your browser."],
        ["Newsletter", "The newsletter page is in development. It does not send or store your email address; anything you enter stays in this browser session."],
        ["Affiliate and partner links", <>Some links on the Watch page are ticket and travel referrals. If you follow one, the destination may learn you came from this site and may set its own cookies under its own policy. See our <a href="/affiliate-disclosure">affiliate disclosure</a>.</>],
        ["Hosting", "The site runs on Cloudflare, which processes your IP address and request details to deliver and protect the site, under its own privacy policy."],
        ["Email you send", "If you email us, for example to report a correction, we receive your address and what you write, and use it only to reply and fix the issue."],
        ["Your choices and rights", <>We hold no account or profile for you, so there is usually nothing of yours to show, correct or delete. Write to <a href="mailto:privacy@dukefantasy.com">privacy@dukefantasy.com</a> and we will tell you plainly what exists. Depending on where you live, including California, you may have rights to access, correct or delete personal data and to opt out of its sale or sharing. We do not sell or share personal information.</>],
        ["Children", "Duke Fantasy is not directed at children under 13, and analysis mode is for adults 21 and over. We do not knowingly collect personal information from children."],
        ["Changes", "When this policy changes, the effective date at the top changes with it."],
      ],
    },
    cookies: {
      eyebrow: "BROWSER STORAGE",
      title: "Cookies and browser storage",
      intro: "Effective November 18, 2026. The application stores a few choices in this browser, and analytics sets first-party cookies.",
      sections: [["Application preferences", "cfb-hub:favorites stores your selected teams. cfb-hub:mode and cfb-hub:disclosure-version store the optional analysis-mode choice and disclosure version."], ["Analytics", "Google Analytics 4 runs through Cloudflare Zaraz and sets first-party cookies holding a random identifier. Cloudflare Web Analytics counts page views without cookies. The privacy policy has the details."], ["Your controls", "You can remove saved preferences in your browser settings. Privacy questions can be sent to the published address privacy@dukefantasy.com."]],
    },
    contact: {
      eyebrow: "PUBLISHED CONTACTS",
      title: "Contact Duke Fantasy",
      intro: "Use the published addresses below for the relevant request.",
      sections: [["Privacy requests", <a key="privacy" href="mailto:privacy@dukefantasy.com">privacy@dukefantasy.com</a>], ["General questions", <a key="general" href="mailto:hello@dukefantasy.com">hello@dukefantasy.com</a>], ["Response time", "We answer privacy requests within 45 days, the time California law allows. We reply to other questions as soon as we can and do not promise a time."], ["Privacy rights requests", <>To use a privacy right, email <a href="mailto:privacy@dukefantasy.com">privacy@dukefantasy.com</a>. Say which right you mean: to see, correct or delete personal data, or to opt out of its sale or sharing. We hold no account or profile for you, so we will tell you plainly what exists. The <a href="/privacy">privacy policy</a> has the details.</>]],
    },
    terms: {
      eyebrow: "TERMS OF USE",
      title: "Terms of use",
      intro: "Effective November 18, 2026. These terms govern your use of Duke Fantasy (dukefantasy.com), operated by Oak and Main Developers LLC. By using the site you agree to them.",
      sections: [
        ["Information, not advice", "Scores, schedules, injury reports, projections and model outputs are for general information and entertainment. They can be wrong or out of date. They are not betting, financial or legal advice and do not guarantee any outcome. Check critical facts against the cited sources."],
        ["Analysis mode", <>The optional analysis mode, which shows market and DFS context, is for adults 21 and over. It does not offer wagering or confirm that betting or DFS is legal where you are. You are responsible for following the law where you live. If gambling is causing you harm, see our <a href="/responsible-gaming">responsible gaming</a> page.</>],
        ["Independence", "Duke Fantasy is independent. It is not affiliated with or endorsed by the NFL, its teams or any sportsbook. Team names and marks belong to their owners."],
        ["Affiliate links", "Some links are ticket and travel referrals, and we may earn a commission. Other sites are responsible for their own terms and offers, which may be unavailable in your area."],
        ["Use of the site", "You may read and share links to our pages for personal, non-commercial use. Do not copy substantial parts of the site or scrape it in a way that disrupts it."],
        ["No warranty and limits", "The site is provided \"as is\", without warranties of any kind. To the extent the law allows, Oak and Main Developers LLC is not liable for losses arising from your use of the site, including any decisions you make based on its content."],
        ["Governing law and contact", <>These terms are governed by the laws of the State of California, USA. Questions: Oak and Main Developers LLC, 1223 Cleveland Ave, Suite 200, San Diego, CA 92103, USA, <a href="mailto:admin@oakandmain.dev">admin@oakandmain.dev</a>.</>],
        ["Changes", "When these terms change, the effective date at the top changes with it."],
      ],
    },
    "affiliate-disclosure": {
      eyebrow: "COMMERCIAL TRANSPARENCY",
      title: "Affiliate disclosure",
      intro: "The Watch page includes ticket and travel referrals. Duke Fantasy may earn a commission on qualifying purchases through tracked links. A tracked destination establishes a referral path; it does not establish earnings or a commission rate.",
      sections: [["Travel referrals", "Configured travel destinations include EconomyBookings and Qeeq car searches through Travelpayouts. Check the destination and nearby relationship notice before following a commercial link."], ["How links are labeled", "Partner links carry sponsored/nofollow attributes and are labeled near the action. Tracked and pending states are labeled honestly — a pending link is marked as such."], ["Editorial firewall", "Commercial compensation will never determine model probabilities, editorial ranking, source verification, or correction outcomes."], ["Partner swaps", "If a partner is denied or retired, its links are removed or swapped without touching editorial content — the affiliate layer is a single configuration module."]],
    },
    "responsible-gaming": {
      eyebrow: "INFORMATIONAL MODELS ONLY",
      title: "Responsible gaming",
      intro: "The preview does not accept wagers, direct users to an operator, or guarantee a result.",
      sections: [["Optional mode", "Odds & DFS Mode requires a deliberate adult/coarse-jurisdiction attestation and can be turned off in one action."], ["Know the risk", "Probability and projection models are uncertain. Never chase losses or treat a projection as a promise."], ["Get help", "If gambling is causing harm to you or to someone close to you, call or text 1-800-GAMBLER (1-800-426-2537). The helpline is free and confidential, and it answers 24 hours a day, 7 days a week. It is run by the Council on Compulsive Gambling of New Jersey."]],
    },
  };
  const page = content[kind] ?? content.about;
  if (kind === "about") {
    return (
      <AeoReferenceGuide
        guide={ABOUT_AEO_GUIDE}
        headingLevel="h1"
        className="apex-citable apex-citable--page"
      >
        <section
          id="about-editorial-standards"
          className="policy-content content-section"
          aria-label="About Duke Fantasy editorial principles and contacts"
          data-aeo-interactive="true"
        >
          {page.sections.map(([title, copy]) => <article key={title}><h2>{title}</h2><p>{copy}</p></article>)}
        </section>
      </AeoReferenceGuide>
    );
  }
  return (
    <>
      <PageHeading eyebrow={page.eyebrow} title={page.title} description={page.intro} />
      <section className="policy-content content-section">
        {page.sections.map(([title, copy]) => <article key={title}><h2>{title}</h2><p>{copy}</p></article>)}
        {["privacy", "terms", "cookies", "about", "affiliate-disclosure"].includes(kind) ? null : <p className="legal-note">Generated draft language is not legal advice or final legal approval.</p>}
      </section>
    </>
  );
}

function CommercialPage({ kind }: { kind: "advertise" | "partnerships" | "media-kit" }) {
  const isAdvertise = kind === "advertise";
  const isKit = kind === "media-kit";
  return (
    <>
      <PageHeading
        eyebrow="PARTNERSHIP STUDIO"
        title={isAdvertise ? "Reach fans after the utility, never before it." : isKit ? "A trust-first media system." : "Build useful Sunday partnerships."}
        description="Display-ad and partnership inquiry features are staged. Existing ticket and travel referrals are described in the affiliate disclosure."
      />
      <section className="commercial-grid content-section">
        {[
          ["Scoreboard adjacency", "Reserved below primary utility, never disguised as a game card, with fixed dimensions to protect layout stability."],
          ["Gameday guides", "Contextual travel, parking, transit, ticket, and tourism opportunities subject to rights and destination review."],
          ["Newsletter studio", "Consent-based weekly, portal, playoff, coaching, and stadium segments with separate optional DFS content."],
          ["Research partnerships", "Provider, conference, event, and academic opportunities with commercial/editorial separation."],
        ].map(([title, copy]) => <article key={title}><span className="sponsor-placeholder">SPONSOR-SAFE ZONE</span><h2>{title}</h2><p>{copy}</p></article>)}
      </section>
      <section className="inquiry-band"><div><span className="eyebrow">NO LIVE SUBMISSION</span><h2>Partnership inquiry workflow is staged, not activated.</h2><p>Legal entity, inventory, rates, measurement, privacy, and approval owners must be configured first.{isKit ? <> Press and media inquiries: <a href="mailto:media@dukefantasy.com">media@dukefantasy.com</a>.</> : null}</p></div><a className="button button--light" href="/affiliate-disclosure">Read the commercial firewall</a></section>
    </>
  );
}

function CFPBracketPage() {
  return <><PageHeading eyebrow="NFL POSTSEASON" title="NFL playoff bracket" description="The NFL postseason has seven teams per conference. A verified seeding board with division and wild-card tiebreakers is not published yet." /><ConfirmedPlayoffClinches /><section className="content-section"><a href="/conferences">View current AFC and NFC division standings →</a></section></>;
}

function ConferenceHubPage({ slug }: { slug: string }) {
  const hub = getConferenceHub(slug);
  if (!hub) return <NotFoundPage />;
  return (
    <div className="apex-home" style={{ paddingTop: 32 }}>
      <div className="apex-container">
        <div className="apex-home-intro">
          <div>
            <span className="apex-eyebrow">CONFERENCE & DIVISION HUB · 2026 SEASON</span>
            <h1>{hub.name}</h1>
            <p>{hub.teams.length} teams · {hub.scheduledGames.filter((g) => g.status === "final").length} played · {hub.scheduledGames.filter((g) => g.status === "scheduled").length} scheduled</p>
          </div>
          <span className="apex-season-label"><span /><span className="apex-season-word">2026</span> SEASON</span>
        </div>
        {hub.topSPPlus.length > 0 ? (
          <div className="apex-lane">
            <div className="apex-lane-heading">
              <div><span className="apex-eyebrow">PRESEASON RATINGS</span><h2>Published ratings in the {hub.shortName}</h2></div>
              <a className="apex-text-link" href="/rankings">Full board →</a>
            </div>
            <div className="apex-rating-strip">
              {hub.topSPPlus.map(({ team, rank, overall }) => (
                <a key={team.id} href={`/teams/${team.slug}`} className="apex-rating-item">
                  <span>#{rank}</span>
                  <div><strong>{overall > 0 ? `+${overall.toFixed(1)}` : overall.toFixed(1)}</strong><small>{team.shortName}</small></div>
                </a>
              ))}
            </div>
          </div>
        ) : null}
        {hub.playoffContenders.length > 0 ? (
          <div className="apex-lane">
            <div className="apex-lane-heading"><div><span className="apex-eyebrow">PLAYOFF OUTLOOK</span><h2>Reported playoff odds</h2></div></div>
            <div className="apex-portal-grid" style={{ gridTemplateColumns: `repeat(${Math.min(hub.playoffContenders.length, 5)}, minmax(0, 1fr))` }}>
              {hub.playoffContenders.map(({ team, odds, outlet }) => (
                <a key={team.id} href={`/teams/${team.slug}`} className="apex-portal-card">
                  <div className="apex-portal-top"><Monogram team={team} /><div><h3>{team.shortName}</h3><span>{outlet}</span></div></div>
                  <div className="apex-portal-counts"><div><strong>{odds}</strong><span>playoff odds</span></div></div>
                </a>
              ))}
            </div>
          </div>
        ) : null}
        {hub.tvGamesThisWeek.length > 0 ? (
          <div className="apex-lane">
            <div className="apex-lane-heading">
              <div><span className="apex-eyebrow">ON TV</span><h2>Upcoming televised games</h2></div>
              <a className="apex-text-link" href="/watch">Full TV board →</a>
            </div>
            <div className="apex-horizontal">
              {hub.tvGamesThisWeek.map(({ game, network }) => (
                <a key={game.id} href={`/games/${game.id}`} className="apex-game-card">
                  <div className="apex-game-card-main">
                    <div className="apex-game-card-top"><span>{game.kickoffLabel}</span><span className="apex-badge apex-badge--gold">{network}</span></div>
                    <div className="apex-card-team"><Monogram team={teamFor(game.awayTeamId)} size="sm" /><span>{teamFor(game.awayTeamId).shortName}</span></div>
                    <div className="apex-card-team"><Monogram team={teamFor(game.homeTeamId)} size="sm" /><span>{teamFor(game.homeTeamId).shortName}</span></div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        ) : null}
        <div className="apex-lane">
          <div className="apex-lane-heading"><div><span className="apex-eyebrow">MEMBER PROGRAMS</span><h2>All {hub.teams.length} teams</h2></div></div>
          <div className="apex-portal-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))" }}>
            {hub.teams.map((team) => (
              <a key={team.id} href={`/teams/${team.slug}`} className="apex-portal-card">
                <div className="apex-portal-top"><Monogram team={team} /><div><h3>{team.shortName}</h3><span>{team.record}</span></div></div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function GenericDirectory({ kind, conferenceSlug }: { kind: "coaches" | "conferences"; conferenceSlug?: string }) {
  if (kind === "coaches") return <CoachingLedger coaches={coaches} teams={teams} />;
  const conferences = [...new Set(teams.map((team) => team.conference))].filter(
    (conference) =>
      !conferenceSlug || conference.toLowerCase().replaceAll(" ", "-") === conferenceSlug,
  );
  return (
    <>
      <PageHeading eyebrow="SEASON-AWARE STRUCTURE" title="Conference membership is data, not a constant." description="Conference affiliation is versioned to the 2026 dataset, not hardcoded." />
      <section className="conference-grid content-section">{conferences.map((conference) => {
        const members = teams.filter((team) => team.conference === conference);
        return <article key={conference}><span className="eyebrow">{members.length} members</span><h2>{conference}</h2><div>{members.map((team) => <a href={`/teams/${team.slug}`} key={team.id}>{team.shortName}<b>{team.record}</b></a>)}</div></article>;
      })}</section>
    </>
  );
}

function EmptyState({
  title,
  copy,
  href,
  action,
  icon = <CircleOff aria-hidden="true" />,
}: {
  title: string;
  copy: string;
  href?: string;
  action?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="empty-state__icon" aria-hidden="true">{icon}</span>
      <h2>{title}</h2>
      <p>{copy}</p>
      {href ? <a className="button button--ghost" href={href}>{action}</a> : null}
    </div>
  );
}

function SimpleStatus({ title, copy, action, actionLabel }: { title: string; copy: string; action: () => void; actionLabel: string }) {
  return <section className="simple-status"><span aria-hidden="true">✓</span><h1>{title}</h1><p>{copy}</p><button className="button button--gold" type="button" onClick={action}>{actionLabel}</button></section>;
}

function NotFoundPage() {
  return <EmptyState title="That route is not in the field." copy="The URL may be old, incomplete, or intentionally unavailable." href="/scores" action="Return to scores" />;
}

export function HubApp({
  path = "/",
  requestedWeek,
  homepageLead,
}: {
  path?: string;
  requestedWeek?: string | string[];
  homepageLead?: React.ReactNode;
}) {
  const [mode, setMode] = useState<Mode>("clean");
  const [modeDialogOpen, setModeDialogOpen] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  useEffect(() => {
    const storedMode = window.localStorage.getItem("cfb-hub:mode");
    const storedDisclosure = window.localStorage.getItem("cfb-hub:disclosure-version");
    const storedFavorites = window.localStorage.getItem("cfb-hub:favorites");
    queueMicrotask(() => {
      if (storedMode === "analysis" && storedDisclosure === disclosureVersion) setMode("analysis");
      if (storedFavorites) {
        try {
          setFavorites(new Set(JSON.parse(storedFavorites) as string[]));
        } catch {
          window.localStorage.removeItem("cfb-hub:favorites");
        }
      }
    });
  }, []);

  const enableAnalysis = () => {
    setMode("analysis");
    setModeDialogOpen(false);
    window.localStorage.setItem("cfb-hub:mode", "analysis");
    window.localStorage.setItem("cfb-hub:disclosure-version", disclosureVersion);
  };

  const enableClean = () => {
    setMode("clean");
    window.localStorage.setItem("cfb-hub:mode", "clean");
  };

  const toggleFavorite = (teamId: string) => {
    setFavorites((current) => {
      const next = new Set(current);
      if (next.has(teamId)) next.delete(teamId);
      else next.add(teamId);
      window.localStorage.setItem("cfb-hub:favorites", JSON.stringify([...next]));
      return next;
    });
  };

  const normalizedPath = `/${path.split("?")[0].split("#")[0].replace(/^\/+|\/+$/g, "")}`.replace("//", "/");
  const parts = normalizedPath.split("/").filter(Boolean);
  const root = parts[0] ?? "";
  let content: React.ReactNode;
  const common = { mode, favorites, onFavorite: toggleFavorite };

  if (!root) content = <BroadcastHomepage data={homepageData} cleanMode={mode === "clean"} onModeRequest={() => setModeDialogOpen(true)} marquee={homepageLead} />;
  else if (root === "scores") content = <ScoresPage key={String(requestedWeek)} {...common} requestedWeek={requestedWeek} />;
  else if (root === "schedule") content = <SchedulePage {...common} />;
  else if (root === "games" && parts[1]) content = <GamePage gameId={parts[1]} {...common} />;
  else if (root === "transfer-portal" || root === "transactions") content = <TransactionsPage teamSlug={parts[1]} />;
  else if (root === "playoff-predictor") content = <PlayoffPage />;
  else if (root === "playoff-bracket") content = <CFPBracketPage />;
  else if (root === "coaching-carousel") content = <CoachingLedger coaches={coaches} teams={teams} />;
  else if (root === "coaches") {
    content = parts[1] ? (
      <CoachingLedger coaches={coaches} teams={teams} initialCoachSlug={parts[1]} />
    ) : (
      <GenericDirectory kind="coaches" />
    );
  }
  else if (root === "dfs") {
    content = (
      <DfsHubPage />
    );
  }
  else if (root === "x-and-ys") content = <XAndYsPage teams={teams} />;
  else if (root === "injuries") content = <InjuryReportPage teams={teams} />;
  else if (root === "fantasy-desk") content = <FantasyDeskPage teams={teams} />;
  else if (root === "teams") content = <TeamsPage teamSlug={parts[1]} />;
  else if (root === "players" && parts[1]) {
    content = (
      <PlayerRecordPage
        slug={parts[1]}
        portalEvents={portalEvents}
        fantasyNotes={fantasyNotes}
        rosterPlayer={getRosterPlayerBySlug(parts[1])}
        teams={teams}
      />
    );
  }
  else if (root === "conferences" && parts[1]) content = <ConferenceHubPage slug={parts[1]} />;
  else if (root === "conferences") content = <GenericDirectory kind="conferences" />;
  else if (root === "stadiums") {
    const stadium = parts[1] ? getStadiumBySlug(parts[1]) : undefined;
    content = stadium ? (
      <StadiumDetail stadium={stadium} team={teamFor(stadium.teamId)} />
    ) : (
      <StadiumDirectory stadiums={stadiums} teams={teams} />
    );
  }
  else if (root === "watch") {
    content = (
      <WatchPage
        tvRows={tvRows}
        tvWeeks={tvWeeks}
        broadcastAsOf={broadcastAsOf}
        broadcastNote={broadcastNote}
        radioForTeam={radioForTeam}
        radioAsOf={radioAsOf}
        stadiums={stadiums}
        teams={teams}
      />
    );
  }
  else if (root === "rankings" || root === "stats") content = <RankingsPage />;
  else if (root === "search") {
    content = <SiteSearchPage teams={teams} coaches={coaches} searchPlayers={searchPlayers} />;
  }
  else if (root === "newsletter") content = <NewsletterPage />;
  else if (root === "methodology") content = <MethodologyPage />;
  else if (root === "data-sources") content = <DataSourcesPage />;
  else if (root === "corrections") content = <CorrectionsPage />;
  else if (["about", "privacy", "cookies", "contact", "terms", "affiliate-disclosure", "responsible-gaming"].includes(root)) content = <PolicyPage kind={root} />;
  else if (["advertise", "partnerships", "media-kit"].includes(root)) content = <CommercialPage kind={root as "advertise" | "partnerships" | "media-kit"} />;
  else if (root === "design-system") content = <DesignSystemPage />;
  else content = <NotFoundPage />;

  return (
    <FavoritesProvider favorites={favorites} onToggle={toggleFavorite}>
      <div className={root === "teams" && parts[1] ? "app-shell app-shell--team" : "app-shell"}>
        <BroadcastHeader
          teams={teams}
          activePath={normalizedPath}
          cleanMode={mode === "clean"}
          onCleanModeChange={(enabled) => enabled ? enableClean() : setModeDialogOpen(true)}
        />
        <ScoreTicker games={tickerGames} teams={teams} />
        <main id="main-content" className="route-frame" key={normalizedPath}>{content}</main>
        <BroadcastFooter />
        <ModeDialog open={modeDialogOpen} onClose={() => setModeDialogOpen(false)} onConfirm={enableAnalysis} />
      </div>
    </FavoritesProvider>
  );
}
