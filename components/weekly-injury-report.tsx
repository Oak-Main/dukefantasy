"use client";

import { useMemo } from "react";
import type { BroadcastTeam } from "@/lib/homepage";
import { injuryResearch, inGameOutcome, weeklyInjuryReport, type WeeklyInjuryRow } from "@/lib/injury-report";
import { EvidenceLinks } from "./evidence-links";

/**
 * The week's verified injury report: every announcement two publisher families
 * carried, starters and key players first.
 *
 * It reads the published research module and nothing else, so an empty module
 * renders nothing rather than an empty board. The page's team filter reaches
 * every other section, so it narrows this one too; a team with no published row
 * keeps the section and says so rather than dropping the anchor the hero links to.
 */
export function WeeklyInjuryReport({ teams, teamFilter = "" }: { teams: readonly BroadcastTeam[]; teamFilter?: string }) {
  const teamBySlug = useMemo(() => new Map(teams.map((team) => [team.slug, team])), [teams]);
  const published = useMemo(() => weeklyInjuryReport(), []);
  if (!published.length) return null;
  const rows = teamFilter ? published.filter((row) => row.teamSlug === teamFilter) : published;

  const lead = rows.filter((row) => row.prominence === "starter" || row.prominence === "key");
  const rest = rows.filter((row) => row.prominence !== "starter" && row.prominence !== "key");

  const renderRow = (row: WeeklyInjuryRow) => {
    const team = teamBySlug.get(row.teamSlug);
    return (
      <article className="research-card" key={`${row.player}-${row.teamSlug}`}>
        <h3>
          {row.player}
          {row.position ? <small> · {row.position}</small> : null}
        </h3>
        <p>
          {team?.name ?? row.teamSlug}
          {row.injury ? ` · ${row.injury}` : ""}
        </p>
        {row.publishedStatus ? (
          <p>
            <strong>
              {`Official ${row.designationPhase === "in_game" ? "in-game status" : "designation"}: ${row.publishedStatus.replaceAll("_", " ")}${row.designationPhase === "in_game" ? inGameOutcome(row.returnedToGame) : ""}`}
            </strong>
            {row.designationDate ? (
              <>
                {" · "}
                <time dateTime={row.designationDate}>{row.designationDate}</time>
              </>
            ) : null}
          </p>
        ) : null}
        <p>{row.note ?? "No published note."}</p>
        {row.alsoInLedger && injuryResearch.asOf ? (
          <p className="inj-report-meta">
            Also in the long-term ledger, reviewed {injuryResearch.asOf}. Both records are published: the ledger
            describes that date, and this row describes this game.
          </p>
        ) : null}
        <p className="inj-report-meta">
          {row.prominence ? (
            <span className="db-position-tag">
              {row.prominence === "starter" ? "STARTER" : row.prominence === "key" ? "KEY PLAYER" : "DEPTH"}
            </span>
          ) : null}
          {row.gameId ? <a href={`/games/${row.gameId}`}>Game details</a> : null}
          {row.observedAt ? (
            <span>
              Observed <time dateTime={row.observedAt}>{row.observedAt.slice(0, 10)}</time>
            </span>
          ) : null}
        </p>
        <EvidenceLinks urls={row.sources} />
      </article>
    );
  };

  return (
    <section className="apex-container db-section" id="week-report" aria-labelledby="week-report-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">WEEK {injuryResearch.week} · VERIFIED REPORT</span>
          <h2 id="week-report-title">Week {injuryResearch.week} injury report</h2>
          <p className="inj-watch-note">
            Every announcement below was carried by two publisher families, and the links are the sources that were
            read. A designation describes the player on its own date, and an in-game status says whether the player
            came back into that game. A player who is not listed here was not reported injured — that is not a
            confirmation that he is healthy.
          </p>
        </div>
      </div>
      {lead.length ? (
        <>
          <h3 className="inj-report-group">Starters and key players</h3>
          <div className="research-card-grid">{lead.map(renderRow)}</div>
        </>
      ) : null}
      {rest.length ? (
        <>
          <h3 className="inj-report-group">Other reported injuries</h3>
          <div className="research-card-grid">{rest.map(renderRow)}</div>
        </>
      ) : null}
      {!rows.length ? (
        <p className="db-empty">No Week {injuryResearch.week} injuries published for this team.</p>
      ) : null}
    </section>
  );
}
