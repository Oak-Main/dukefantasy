import { inactiveReports, practiceReports, refreshWeek } from "./content-refresh.ts";
import { injuryResearch } from "./injury-report.ts";

/** Weeks 14 to 17 have hand-written pages; the rest follow the published data. A week is archived once the site has moved past it. */
export const injuryArchiveWeeks: readonly number[] = [...new Set([
  17, 16, 15, 14,
  ...(injuryResearch.week ? [injuryResearch.week] : []),
  ...inactiveReports.map((report) => report.week),
  ...practiceReports.map((report) => report.week),
])].filter((week) => week < refreshWeek).sort((a, b) => b - a);

export function injuryArchiveWeek(segment: string | undefined): number | null {
  const week = Number(/^week-(\d{1,2})$/.exec(segment ?? "")?.[1]);
  return injuryArchiveWeeks.includes(week) ? week : null;
}
