import type { ReactNode } from "react";
import { practiceReports, reserveStatuses } from "@/lib/content-refresh";
import type { BroadcastTeam } from "@/lib/homepage";
import { INJURY_METHOD, type InjuryStatus, inGameOutcome, injuryResearch, watchBoardRow } from "@/lib/injury-report";
import { DataBoardHero } from "./data-board-primitives";
import { EvidenceLinks } from "./evidence-links";
import { FortyNinersGiantsStatus } from "./49ers-giants-status";
import { GameDayInactiveLists } from "./game-day-inactive-lists";
import { InjuryArchiveLinks } from "./injury-archive-links";
import { Week14JacksonvilleAvailability } from "./week14-jacksonville-availability";
import { Week14SundayAvailability } from "./week14-sunday-availability";
import { Week15Availability } from "./week15-availability";
import { Week16Availability } from "./week16-availability";
import { Week17Availability } from "./week17-availability";
import { WeeklyInjuryReport } from "./weekly-injury-report";

function StatusPill({ status }: { status: InjuryStatus }) {
  const cls =
    status === "IR" ? "inj-pill--ir" : status === "OUT" ? "inj-pill--out" : status === "SUSPENSION" ? "inj-pill--susp" : "inj-pill--q";
  return <span className={`inj-pill ${cls}`}>{status === "IR" ? "IR" : status === "OUT" ? "OUT" : status === "SUSPENSION" ? "SUSP" : status === "DOUBTFUL" ? "DOUBTFUL" : "Q"}</span>;
}

function LikelihoodPill({ likelihood, confidence }: { likelihood: string | null; confidence: string | null }) {
  if (!likelihood) return <span className="inj-pill inj-pill--none">Not graded</span>;
  const cls =
    likelihood === "likely" ? "inj-pill--likely" : likelihood === "questionable" ? "inj-pill--q" : "inj-pill--out";
  return (
    <span className={`inj-pill ${cls}`}>
      {likelihood.toUpperCase()}
      {confidence ? <small> · {confidence} conf</small> : null}
    </span>
  );
}

function PracticeCell({ status }: { status: string | null }) {
  if (!status) return <span className="inj-practice inj-practice--none">—</span>;
  const cls = status === "FP" ? "inj-practice--fp" : status === "LP" ? "inj-practice--lp" : "inj-practice--dnp";
  return <span className={`inj-practice ${cls}`}>{status}</span>;
}

function InjuryTableCell({ label, headers, className, children }: {
  label: string;
  headers: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <td data-label={label} headers={headers} className={className}>
      <div className="inj-cell-value">{children}</div>
    </td>
  );
}

const byTeamThenPlayer = (a: { teamSlug: string; player: string }, b: { teamSlug: string; player: string }) =>
  a.teamSlug.localeCompare(b.teamSlug) || a.player.localeCompare(b.player);

function LongTermLedger({ teamBySlug }: { teamBySlug: ReadonlyMap<string, BroadcastTeam> }) {
  const ledgerRows = injuryResearch.ledger.toSorted(byTeamThenPlayer);
  return (
      <section className="apex-container db-section" aria-labelledby="inj-ledger-title">
        <div className="section-heading">
          <div>
            <span className="eyebrow">LONG-TERM LEDGER · IR OR 3+ WEEKS OUT</span>
            <h2 id="inj-ledger-title">Out for the long haul</h2>
            <p className="inj-watch-note">Full review as of {injuryResearch.asOf}. Statuses may have changed since then.</p>
          </div>
        </div>
        {ledgerRows.length ? (
          <details className="injury-archive-ledger">
          <summary>Show all {ledgerRows.length} players</summary>
          <section className="db-table-wrap" aria-label="Long-term injury table scroll area" tabIndex={0}>
            {/* biome-ignore lint/a11y/noRedundantRoles: retain table semantics when mobile CSS changes display. */}
            <table className="db-table inj-table" role="table" aria-labelledby="inj-ledger-title">
              <thead>
                <tr>
                  <th id="inj-ledger-player" scope="col">Player</th>
                  <th id="inj-ledger-team" scope="col">Team</th>
                  <th id="inj-ledger-position" scope="col">Pos</th>
                  <th id="inj-ledger-status" scope="col">Status</th>
                  <th id="inj-ledger-weeks" scope="col">Weeks out</th>
                  <th id="inj-ledger-detail" scope="col">Detail</th>
                  <th id="inj-ledger-sources" scope="col">Sources</th>
                </tr>
              </thead>
              <tbody>
                {ledgerRows.map((row) => {
                  const team = row.teamSlug ? teamBySlug.get(row.teamSlug) : undefined;
                  return (
                    <tr className="db-data-row" key={`${row.player}-${row.teamSlug}-${row.status}`}>
                      <InjuryTableCell label="Player" headers="inj-ledger-player">
                        <strong>{row.player}</strong>
                        {row.confidence ? <small className="inj-conf"> · {row.confidence} confidence</small> : null}
                      </InjuryTableCell>
                      <InjuryTableCell label="Team" headers="inj-ledger-team">{team?.shortName ?? row.teamSlug ?? "—"}</InjuryTableCell>
                      <InjuryTableCell label="Pos" headers="inj-ledger-position">{row.position ?? "—"}</InjuryTableCell>
                      <InjuryTableCell label="Status" headers="inj-ledger-status">
                        <StatusPill status={row.status} />
                      </InjuryTableCell>
                      <InjuryTableCell label="Weeks out" headers="inj-ledger-weeks">{row.weeksOut != null ? `${row.weeksOut}+` : row.status === "IR" ? "Indefinite" : "—"}</InjuryTableCell>
                      <InjuryTableCell label="Detail" headers="inj-ledger-detail" className="inj-detail">{row.injury ?? row.detail ?? "Not published"}</InjuryTableCell>
                      <InjuryTableCell label="Sources" headers="inj-ledger-sources">
                        <EvidenceLinks urls={row.sources} />
                      </InjuryTableCell>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
          </details>
        ) : (
          <p className="db-empty">No long-term injuries published.</p>
        )}
      </section>
  );
}

function WatchBoard({ teamBySlug }: { teamBySlug: ReadonlyMap<string, BroadcastTeam> }) {
  const watchRows = injuryResearch.watch.map(watchBoardRow).sort(byTeamThenPlayer);
  return (
      <section className="apex-container db-section" aria-labelledby="inj-watch-title">
        <div className="section-heading">
          <div>
            <span className="eyebrow">WEEK-TO-WEEK WATCH · PRACTICE STATUS & LIKELIHOOD</span>
            <h2 id="inj-watch-title">Game-time decisions, graded</h2>
          </div>
        </div>
          <p className="inj-watch-note">Official game designations are labeled separately from likelihood and carry their report date. An in-game status describes the remainder of that game, so it carries no practice participation and no forward likelihood and those cells stay blank rather than guessed. No designation does not confirm game-day active status. {INJURY_METHOD.sentiment}</p>
        {watchRows.length ? (
          <section className="db-table-wrap" aria-label="Weekly injury table scroll area" tabIndex={0}>
            {/* biome-ignore lint/a11y/noRedundantRoles: retain table semantics when mobile CSS changes display. */}
            <table className="db-table inj-table inj-table--watch" role="table" aria-labelledby="inj-watch-title">
              <thead>
                <tr>
                  <th id="inj-watch-player" scope="col">Player</th>
                  <th id="inj-watch-team" scope="col">Team</th>
                  <th id="inj-watch-position" scope="col">Pos</th>
                  <th id="inj-watch-mon" scope="col">Mon</th>
                  <th id="inj-watch-tue" scope="col">Tue</th>
                  <th id="inj-watch-wed" scope="col">Wed</th>
                  <th id="inj-watch-thu" scope="col">Thu</th>
                  <th id="inj-watch-fri" scope="col">Fri</th>
                  <th id="inj-watch-sat" scope="col">Sat</th>
                  <th id="inj-watch-likelihood" scope="col">Likelihood</th>
                  <th id="inj-watch-note" scope="col">Note</th>
                </tr>
              </thead>
              <tbody>
                {watchRows.map((row) => {
                  const team = row.teamSlug ? teamBySlug.get(row.teamSlug) : undefined;
                  const practice = row.practice;
                  return (
                    <tr className="db-data-row" key={`${row.player}-${row.teamSlug}-watch`}>
                      <InjuryTableCell label="Player" headers="inj-watch-player">
                        <strong>{row.player}</strong>
                        {row.injury ? <small className="inj-conf"> · {row.injury}</small> : null}
                      </InjuryTableCell>
                      <InjuryTableCell label="Team" headers="inj-watch-team">{team?.shortName ?? row.teamSlug ?? "—"}</InjuryTableCell>
                      <InjuryTableCell label="Pos" headers="inj-watch-position">{row.position ?? "—"}</InjuryTableCell>
                      <InjuryTableCell label="Mon" headers="inj-watch-mon"><PracticeCell status={practice?.mon ?? null} /></InjuryTableCell>
                      <InjuryTableCell label="Tue" headers="inj-watch-tue"><PracticeCell status={practice?.tue ?? null} /></InjuryTableCell>
                      <InjuryTableCell label="Wed" headers="inj-watch-wed"><PracticeCell status={practice ? practice.wed : null} /></InjuryTableCell>
                      <InjuryTableCell label="Thu" headers="inj-watch-thu"><PracticeCell status={practice ? practice.thu : null} /></InjuryTableCell>
                      <InjuryTableCell label="Fri" headers="inj-watch-fri"><PracticeCell status={practice ? practice.fri : null} /></InjuryTableCell>
                      <InjuryTableCell label="Sat" headers="inj-watch-sat"><PracticeCell status={practice ? practice.sat : null} /></InjuryTableCell>
                      <InjuryTableCell label="Likelihood" headers="inj-watch-likelihood">
                        <LikelihoodPill likelihood={row.likelihood} confidence={row.confidence} />
                      </InjuryTableCell>
                      <InjuryTableCell label="Note" headers="inj-watch-note" className="inj-detail">
                        {row.publishedStatus ? <p><strong>{`Official Week ${injuryResearch.week} ${row.designationPhase === "in_game" ? "in-game status" : "designation"}: ${row.publishedStatus.replaceAll("_", " ")}${row.designationPhase === "in_game" ? inGameOutcome(row.returnedToGame) : ""}`}</strong> · <time dateTime={row.designationDate ?? undefined}>{row.designationDate}</time></p> : null}
                        {row.note ?? "Not published"}
                        {row.sources.length || row.social.length ? (
                          <EvidenceLinks urls={[...row.sources, ...row.social]} />
                        ) : null}
                      </InjuryTableCell>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        ) : (
          <p className="db-empty">No week-to-week entries published.</p>
        )}
      </section>
  );
}

function PracticeReports({ week, teamBySlug }: { week: number; teamBySlug: ReadonlyMap<string, BroadcastTeam> }) {
  const reports = practiceReports.filter((report) => report.week === week);
  if (!reports.length) return null;
  const teams = [...new Set(reports.map((report) => report.team_slug))].sort();
  return (
    <section className="apex-container db-section" aria-labelledby="dated-practice-title">
      <h2 id="dated-practice-title">Practice reports</h2>
      <div className="injury-archive-teams">
        {teams.map((slug) => (
          <details className="research-card" key={slug}>
            <summary>{teamBySlug.get(slug)?.name ?? slug}</summary>
            {reports.filter((report) => report.team_slug === slug).map((report) => (
              <article key={report.player + report.date}>
                <h3>{report.player} · {report.participation}</h3>
                <p><time dateTime={report.date}>{report.date}</time> · {report.report_type === "estimated_walkthrough" ? "Estimated walkthrough" : "Practice report"} · {report.injury}</p>
                <p>{report.note}</p>
                <EvidenceLinks urls={report.sources} />
              </article>
            ))}
          </details>
        ))}
      </div>
    </section>
  );
}

/** Reports written for one finished week. They are kept as published and never read as current. */
export function InjuryArchivePage({ week, teams }: { week: number; teams: readonly BroadcastTeam[] }) {
  const teamBySlug = new Map(teams.map((team) => [team.slug, team]));
  const reports: Record<number, ReactNode> = {
    17: <Week17Availability />,
    16: <Week16Availability />,
    15: <Week15Availability />,
    14: <><Week14SundayAvailability /><Week14JacksonvilleAvailability /></>,
    13: <><WeeklyInjuryReport teams={teams} /><FortyNinersGiantsStatus onInjuryBoard /><WatchBoard teamBySlug={teamBySlug} /></>,
    7: <>
      <section className="apex-container db-section" aria-labelledby="reserve-status-title">
        <h2 id="reserve-status-title">Reserve and eligibility updates</h2>
        <p>Activation, PUP, NFI and suspension updates are dated separately from the injury watch and game-day inactive lists.</p>
        <div className="research-card-grid">{reserveStatuses.map(row => <article className="research-card" key={row.player + row.team_slug}>
          <h3>{row.player}</h3><p>{teamBySlug.get(row.team_slug)?.name ?? row.team_slug} · {row.status}</p>
          {row.asOf ? <p>Status checked <time dateTime={row.asOf}>{row.asOf}</time></p> : null}
          {row.note ? <p>{row.note}</p> : null}<EvidenceLinks urls={row.sources} />
        </article>)}</div>
      </section>
      <LongTermLedger teamBySlug={teamBySlug} />
    </>,
  };
  return (
    <div className="db-page inj-page">
      <DataBoardHero
        eyebrow="Injury archive"
        title={`Week ${week} injury reports`}
        description={`Archived from Week ${week} of the 2026 season. Nothing here describes a player’s status today.`}
        action={<a className="db-hero-link" href="/injuries">Current injury statuses</a>}
      />
      {reports[week]}
      <GameDayInactiveLists week={week} />
      <PracticeReports week={week} teamBySlug={teamBySlug} />
      <InjuryArchiveLinks current={week} />
    </div>
  );
}
