"use client";

import { type ReactNode, useEffect, useState } from "react";
import { type LiveInjuryEntry, type LiveInjuryResponse, type LiveInjuryStatus, keyInjuries, teamInjuries } from "@/lib/injury-list";
import type { CardGame } from "@/lib/types";
import { useLiveScoreboard } from "./broadcast/use-live-scoreboard";
import type { LivePatchMap } from "@/lib/live-scoreboard";
import { useSite, useTeamFor } from "./site-context";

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

const unfinished = (week: readonly CardGame[], patches: LivePatchMap) => week.filter((game) => (patches.get(game.id)?.state ?? game.status) !== "final");

function InjuryRow({ row, team }: { row: LiveInjuryEntry; team?: string }) {
  return (
    <li>
      <span><strong>{row.player}</strong>{[row.position, team].filter(Boolean).map((part) => `, ${part}`).join("")}</span>
      <span className={`inj-pill ${PILL[row.status]}`}>{row.statusLabel}</span>
      <small>{[row.injury, row.asOf ? day.format(new Date(`${row.asOf}T00:00:00Z`)) : null].filter(Boolean).join(" · ")}</small>
    </li>
  );
}

function TeamList({ teamSlug, entries, fantasyOnly }: { teamSlug: string; entries: readonly LiveInjuryEntry[]; fantasyOnly: boolean }) {
  const team = useTeamFor()(teamSlug);
  const rows = teamInjuries(entries, teamSlug, fantasyOnly);
  return (
    <div className="live-inj-team">
      <h3>{team.name}</h3>
      {rows.length ? (
        <ul aria-label={`${team.name} injury statuses`}>
          {rows.map((row) => (
            <InjuryRow key={`${row.player}-${row.position}`} row={row} />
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

function SourceLine({ feed, children }: { feed: LiveInjuryResponse | null; children?: ReactNode }) {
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

/** One closed panel. Its players are added when it opens, so a page of 16 games stays short. */
function Panel({ label, listed, startOpen = false, children }: { label: string; listed: string; startOpen?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <details className="research-card" open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>{label}<small> · {listed}</small></summary>
      {open ? children : null}
    </details>
  );
}

/**
 * ESPN's current statuses for this week's teams.
 *
 * `game`: one game page. `desk`: fantasy positions in games still to finish,
 * with the next game open. `board`: a team picker, then every listed player by
 * game.
 */
export function LiveInjuryBoard({ view, week, weekNumber }: { view: "game" | "desk" | "board"; week: readonly CardGame[]; weekNumber: number }) {
  const teamFor = useTeamFor();
  const { teams } = useSite();
  const { patches } = useLiveScoreboard();
  const [picked, setPicked] = useState("");
  const chosen = teams.get(picked);
  const shown = view === "board" ? week : unfinished(week, patches);
  const feed = useInjuryFeed(shown.length > 0);
  if (shown.length === 0) return null;

  const playing = new Set(week.flatMap((game) => [game.awayTeamId, game.homeTeamId]));
  const idle = view === "board" ? [...teams.keys()].filter((slug) => !playing.has(slug)).sort() : [];
  const entries = feed?.entries ?? [];
  const lists = (game: CardGame) => [game.awayTeamId, game.homeTeamId].map((slug) => (
    <TeamList key={slug} teamSlug={slug} entries={entries} fantasyOnly={view === "desk"} />
  ));
  const listed = (slugs: string[]) => slugs.reduce((sum, slug) => sum + teamInjuries(entries, slug, view === "desk").length, 0);
  const matchup = (game: CardGame) => `${teamFor(game.awayTeamId).name} ${game.neutralSite ? "vs." : "at"} ${teamFor(game.homeTeamId).name}`;

  return (
    <section className={`${view === "game" ? "content-section" : "apex-container db-section"} live-inj`} id="current-injuries" aria-labelledby="current-injuries-title">
      <h2 id="current-injuries-title">{view === "desk" ? "Who’s out this week" : view === "board" ? `Week ${weekNumber} injury statuses` : "Current injury statuses"}</h2>
      {view === "board" ? (
        <label className="live-inj-pick">
          <span>Team</span>
          <select value={picked} onChange={(event) => setPicked(event.target.value)}>
            <option value="">All teams, by game</option>
            {[...teams.values()].sort((a, b) => a.name.localeCompare(b.name)).map((team) => <option key={team.slug} value={team.slug}>{team.name}</option>)}
          </select>
        </label>
      ) : null}
      <SourceLine feed={feed}>
        {view === "desk" ? " Quarterbacks, backs, receivers, tight ends and kickers." : null}
      </SourceLine>
      {!feed || feed.degraded ? null : view === "game" ? <div className="live-inj-game">{shown.map(lists)}</div>
        : chosen ? (
          <div className="live-inj-game">
            <TeamList teamSlug={chosen.slug} entries={entries} fantasyOnly={false} />
            <p><a href={`/teams/${chosen.slug}`}>{chosen.name} schedule and results</a></p>
          </div>
        ) : (
          <div className="live-inj-grid">
            {shown.map((game, index) => (
              <Panel key={game.id} label={matchup(game)} listed={`${listed([game.awayTeamId, game.homeTeamId])} listed`} startOpen={view === "desk" && index === 0}>
                <div className="live-inj-game">{lists(game)}</div>
                <p><a href={`/games/${game.id}`}>{matchup(game)} game page</a></p>
              </Panel>
            ))}
            {idle.map((slug) => (
              <Panel key={slug} label={teamFor(slug).name} listed={`no game in Week ${weekNumber}`}>
                <TeamList teamSlug={slug} entries={entries} fantasyOnly={false} />
              </Panel>
            ))}
          </div>
        )}
    </section>
  );
}

/** Homepage summary: the next four games, up to three key players each. */
export function NextGamesInjuries({ week }: { week: readonly CardGame[] }) {
  const teamFor = useTeamFor();
  const { patches } = useLiveScoreboard();
  const next = unfinished(week, patches)
    .toSorted((a, b) => (a.kickoffUtc ?? a.date).localeCompare(b.kickoffUtc ?? b.date))
    .slice(0, 4);
  const feed = useInjuryFeed(next.length > 0);
  return (
    <section className="apex-lane live-inj home-injuries" aria-labelledby="home-injuries-title">
      <h2 id="home-injuries-title">Who’s out this week</h2>
      {next.length ? <>
        {next.map((game) => {
          const rows = keyInjuries(feed?.entries ?? [], [game.awayTeamId, game.homeTeamId]);
          return (
            <div className="live-inj-team" key={game.id}>
              <h3><a href={`/games/${game.id}`}>{teamFor(game.awayTeamId).shortName} {game.neutralSite ? "vs." : "at"} {teamFor(game.homeTeamId).shortName}</a></h3>
              {feed && !feed.degraded ? rows.length ? <ul>{rows.map((row) => <InjuryRow key={`${row.player}-${row.teamSlug}`} row={row} team={teamFor(row.teamSlug).abbreviation} />)}</ul> : <p>No fantasy players listed.</p> : null}
            </div>
          );
        })}
        <SourceLine feed={feed} />
      </> : <p>Every game this week is final.</p>}
      <p><a href="/injuries">Every team’s injury list</a></p>
    </section>
  );
}
