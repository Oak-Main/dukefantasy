"use client";

import type { ReactNode } from "react";
import { byeTeams, deskLead, fantasyResearchAsOf, refreshWeek, transactions, transactionCoverage } from "@/lib/content-refresh";
import { featuredGame, weekGames, type HomepageData } from "@/lib/homepage";
import { applyLivePatch, patchGames } from "@/lib/live-scoreboard";
import { HOME_AEO_GUIDE } from "@/lib/aeo-content";
import { AeoReferenceGuide } from "@/components/AeoReferenceGuide";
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
  marquee,
}: {
  data: HomepageData;
  cleanMode: boolean;
  onModeRequest: () => void;
  marquee?: ReactNode;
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
        <section className="apex-lane research-card" aria-labelledby="weekly-desk-title">
          <h2 id="weekly-desk-title">Week {refreshWeek} Fantasy Desk</h2>
          <p>{deskLead}</p>
          {refreshWeek === 15 && (
            <p><a href="/games/401873132#week15-availability">Jacksonville: Trevor Lawrence out; Quinn Ewers confirmed to start.</a> Team announcement, Dec. 18.</p>
          )}
          {fantasyResearchAsOf ? <p>Half-PPR redraft research · Source date {fantasyResearchAsOf}. Check each board's week and availability.</p> : <p>Current decision boards are not published. Prior fantasy research remains archived; no current ownership or complete usage feed is available.</p>}
          <a href="/fantasy-desk">Review fantasy coverage & status →</a>
          <p>Byes: {byeTeams.map(slug => data.teams.find(team => team.slug === slug)?.name ?? slug).join(", ")}</p>
        </section>
      </div>
      <section className="research-card-grid" aria-label="Verified NFL research">
        <div className="research-card"><h2>NFL results & season leaders</h2><p>{data.games.filter(game => game.status === "final").length} completed games, 32 standings and the published yardage leaders. Each module retains its own source date.</p><a href="/scores">NFL scores →</a> <a href="/stats">Season leaders →</a></div>
        <div className="research-card"><h2>Verified roster moves</h2><p>{transactions.length} dated announcements. {transactionCoverage}</p><a href="/transactions">Read the transaction wire →</a></div>
      </section>
      <GamedayLane stadium={stadium} team={stadiumTeam} />
      <AeoReferenceGuide guide={HOME_AEO_GUIDE} />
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
