"use client";

import type { ReactNode } from "react";
import { featuredGame, weekGames, type HomepageData } from "@/lib/homepage";
import { applyLivePatch, patchGames } from "@/lib/live-scoreboard";
import type { CardGame } from "@/lib/types";
import { NextGamesInjuries } from "@/components/live-injury-board";
import { FinalsStrip } from "./finals-strip";
import { MarqueeGame } from "./marquee-game";
import { WeekScoreboard } from "./week-scoreboard";
import { useLiveScoreboard } from "./use-live-scoreboard";
import {
  GamedayLane,
  RankingsLane,
} from "./intelligence-lanes";

export function BroadcastHomepage({
  data,
  injuryWeek,
  marquee,
  guide,
}: {
  data: HomepageData;
  injuryWeek: readonly CardGame[];
  marquee?: ReactNode;
  guide: ReactNode;
}) {
  const { patches } = useLiveScoreboard();
  const scheduledSlate = weekGames(data.games, data.referenceDate);
  const slate = patchGames(scheduledSlate, patches);
  const slateWeek = slate[0]?.week;
  const slateComplete = slate.length > 0 && slate.every((game) => game.status === "final");
  // Keep the reviewed Week 14 marquee when a new edition includes its final.
  const reviewedMarquee = scheduledSlate.find((game) => game.week === 14 && game.id === "401873120");
  const selected = slateComplete ? undefined : reviewedMarquee ?? featuredGame(scheduledSlate, data.teams);
  const featured = selected && applyLivePatch(selected, patches.get(selected.id));
  const away = data.teams.find((team) => team.slug === featured?.awayTeamId);
  const home = data.teams.find((team) => team.slug === featured?.homeTeamId);
  const stadium =
    data.stadiums.find((venue) => venue.teamId === home?.slug) ??
    data.stadiums[0];
  const stadiumTeam = data.teams.find((team) => team.slug === stadium?.teamId);

  return (
    <div className="apex-home apex-container">
      <div className="apex-home-intro">
        <div>
          <h1 className="font-display text-balance">
            Every team. <span>Every angle.</span>
          </h1>
          <p>Your front-row seat to all {data.teams.length} NFL teams.</p>
        </div>
        <div className="apex-season-label">
          <span aria-hidden="true" />
          {data.referenceDate.slice(0, 4)}
          <span className="apex-season-word"> SEASON</span>
        </div>
      </div>
      {marquee ?? (featured && away && home ? (
        <MarqueeGame
          game={featured}
          away={away}
          home={home}
          venue={featured.venue}
        />
      ) : (
        <section className="apex-marquee" aria-label={slateComplete ? `Week ${slateWeek} final results` : "Marquee matchup"}>
          {slateComplete ? (
            <div className="apex-empty">
              <h2>Week {slateWeek} complete</h2>
              <p>All {slate.length} final results are published.</p>
              <a href={`/scores?week=${slateWeek}`}>Review Week {slateWeek} results →</a>
            </div>
          ) : (
            <p className="apex-empty">
              This week&apos;s marquee matchup is not published.
            </p>
          )}
        </section>
      ))}
      <WeekScoreboard
        games={slate}
        teams={data.teams}
        referenceDate={data.referenceDate}
      />
      <FinalsStrip games={slate} />
      <div className="apex-intelligence-grid">
        <RankingsLane
          standings={data.standings}
          teams={data.teams}
          datasetAsOf={data.datasetAsOf}
        />
        <NextGamesInjuries week={injuryWeek} />
      </div>
      <nav className="home-links" aria-label="More on Duke Fantasy">
        <a href="/scores"><strong>Scores</strong><span>Results for every week</span></a>
        <a href="/teams"><strong>Teams</strong><span>All 32 schedules and records</span></a>
        <a href="/fantasy-desk"><strong>Fantasy desk</strong><span>Injuries and lineup notes</span></a>
      </nav>
      <GamedayLane stadium={stadium} team={stadiumTeam} />
      <details className="home-guide">
        <summary>How this site works: scoring formats, sources and common questions</summary>
        {guide}
      </details>
      <p className="apex-data-note">
        Independent NFL intelligence · Dataset compiled through{" "}
        {data.datasetAsOf} ·{" "}
        <a href="/data-sources" className="underline underline-offset-4">
          Sources & data status
        </a>
      </p>
    </div>
  );
}
