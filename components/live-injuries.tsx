"use client";

import { useEffect, useState } from "react";
import { games, getTeam } from "@/lib/cfb-dataset";
import { refreshWeek } from "@/lib/content-refresh";
import { type LiveInjuryEntry, type LiveInjuryResponse, type LiveInjuryStatus, teamInjuries } from "@/lib/live-injuries";
import type { Game } from "@/lib/types";
import { useLiveScoreboard } from "./broadcast/use-live-scoreboard";

const ESPN_PAGE = "https://www.espn.com/nfl/injuries";

const PILL: Record<LiveInjuryStatus, string> = {
  IR: "inj-pill--ir",
  OUT: "inj-pill--out",
  DOUBTFUL: "inj-pill--q",
  QUESTIONABLE: "inj-pill--q",
  SUSPENSION: "inj-pill--susp",
  OTHER: "inj-pill--none",
};

const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
});
const day = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric" });

function TeamList({ teamSlug, entries, fantasyOnly }: { teamSlug: string; entries: readonly LiveInjuryEntry[]; fantasyOnly: boolean }) {
  const team = getTeam(teamSlug);
  const rows = teamInjuries(entries, teamSlug, fantasyOnly);
  return (
    <div className="live-inj-team">
      <h3>{team.name}</h3>
      {rows.length ? (
        <ul aria-label={`${team.name} injury statuses`}>
          {rows.map((row) => (
            <li key={`${row.player}-${row.position}`}>
              <span><strong>{row.player}</strong>{row.position ? `, ${row.position}` : ""}</span>
              <span className={`inj-pill ${PILL[row.status]}`}>{row.statusLabel}</span>
              <small>
                {[row.injury, row.asOf ? day.format(new Date(`${row.asOf}T00:00:00Z`)) : null].filter(Boolean).join(" · ")}
              </small>
            </li>
          ))}
        </ul>
      ) : <p>None listed.</p>}
    </div>
  );
}

function useInjuryFeed(enabled: boolean) {
  const [feed, setFeed] = useState<LiveInjuryResponse | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    fetch("/api/injuries", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((body: LiveInjuryResponse) => setFeed(body))
      .catch(() => {
        if (!controller.signal.aborted) setFeed({ checkedAt: null, degraded: true, entries: [] });
      });
    return () => controller.abort();
  }, [enabled]);
  return feed;
}

function SourceLine({ feed, children }: { feed: LiveInjuryResponse | null; children?: React.ReactNode }) {
  return (
    <>
      <p>
        Source: <a href={ESPN_PAGE}>ESPN’s injury list</a> only, not confirmed by a second source.
        {feed?.checkedAt ? <> Last checked <time dateTime={feed.checkedAt}>{clock.format(new Date(feed.checkedAt))} ET</time>.</> : null}
        {children}
        {" "}Teams name inactive players about 90 minutes before kickoff.
      </p>
      <div aria-live="polite">
        {!feed ? <p>Loading current statuses.</p> : null}
        {feed?.degraded ? <p>Current statuses could not be loaded. Check <a href={ESPN_PAGE}>ESPN’s injury list</a> or your team’s report.</p> : null}
      </div>
    </>
  );
}

/** One team's list, for its team page. Shown on bye weeks too. */
export function TeamInjuries({ teamSlug }: { teamSlug: string }) {
  const feed = useInjuryFeed(true);
  return (
    <div className="live-inj">
      <h2>Current injury statuses</h2>
      <SourceLine feed={feed} />
      {feed && !feed.degraded ? <div className="live-inj-game"><TeamList teamSlug={teamSlug} entries={feed.entries} fantasyOnly={false} /></div> : null}
    </div>
  );
}

/**
 * ESPN's current statuses for this week's teams.
 *
 * `game`: one game page. `desk`: fantasy positions in games still to finish,
 * with the next game open.
 * `board`: every listed player, one closed panel per game.
 */
export function LiveInjuries({ view, gameId }: { view: "game" | "desk" | "board"; gameId?: string }) {
  const { patches } = useLiveScoreboard();
  const week = games.filter((game) => game.week === refreshWeek);
  const isOver = (game: Game) => (patches.get(game.id)?.state ?? game.status) === "final";
  const shown = view === "board" ? week
    : week.filter((game) => !isOver(game) && (view === "desk" || game.id === gameId));
  const hasGames = shown.length > 0;

  const feed = useInjuryFeed(hasGames);

  if (!hasGames) return null;
  const playing = new Set(week.flatMap((game) => [game.awayTeamId, game.homeTeamId]));
  const idle = view === "board" && feed ? [...new Set(feed.entries.map((entry) => entry.teamSlug))].filter((slug) => !playing.has(slug)).sort() : [];
  const lists = (game: Game) => feed && [game.awayTeamId, game.homeTeamId].map((slug) => (
    <TeamList key={slug} teamSlug={slug} entries={feed.entries} fantasyOnly={view === "desk"} />
  ));
  const listed = (game: Game) => feed ? [game.awayTeamId, game.homeTeamId]
    .reduce((sum, slug) => sum + teamInjuries(feed.entries, slug, view === "desk").length, 0) : 0;
  const matchup = (game: Game) => `${getTeam(game.awayTeamId).name} ${game.neutralSite ? "vs." : "at"} ${getTeam(game.homeTeamId).name}`;

  return (
    <section className={`${view === "game" ? "content-section" : "apex-container db-section"} live-inj`} id="current-injuries" aria-labelledby="current-injuries-title">
      <h2 id="current-injuries-title">{view === "desk" ? "Who’s out this week" : "Current injury statuses"}</h2>
      <SourceLine feed={feed}>
        {view === "desk" ? " Quarterbacks, backs, receivers, tight ends and kickers." : null}
      </SourceLine>
      {feed && !feed.degraded ? (
        view === "game" ? <div className="live-inj-game">{shown.map(lists)}</div> : (
          <div className="live-inj-grid">
            {shown.map((game, index) => (
              <details className="research-card" key={game.id} open={view === "desk" && index === 0}>
                <summary>{matchup(game)}<small> · {listed(game)} listed</small></summary>
                <div className="live-inj-game">{lists(game)}</div>
                <p><a href={`/games/${game.id}`}>{matchup(game)} game page</a></p>
              </details>
            ))}
            {idle.map((slug) => (
              <details className="research-card" key={slug}>
                <summary>{getTeam(slug).name}<small> · no game in Week {refreshWeek}</small></summary>
                <TeamList teamSlug={slug} entries={feed.entries} fantasyOnly={false} />
              </details>
            ))}
          </div>
        )
      ) : null}
    </section>
  );
}
