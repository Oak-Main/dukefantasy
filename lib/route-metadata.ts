import { lastCompletedWeek, refreshAsOf, refreshWeek, weekInPlay } from "./content-refresh.ts";

const injuryTitle = `NFL Injury Report: Week ${refreshWeek} Statuses by Team`;
const injuryDescription = `Who is out, doubtful and questionable in NFL Week ${refreshWeek}, by team and game, from ESPN's current injury list, with dated team announcements and an archive of earlier weeks.`;

export const routeSearchCopy: Record<string, { title: string; description: string }> = {
  "/": { title: `NFL Week ${refreshWeek} Schedule, Results & Fantasy Watch`, description: `Plan NFL Week ${refreshWeek} with kickoff times, TV networks, results, standings and sourced fantasy guidance. Latest verified update ${refreshAsOf}; module source dates vary.` },
  "/scores": { title: lastCompletedWeek ? `NFL Scores: Week ${lastCompletedWeek} Finals & Week ${weekInPlay} Games` : `NFL Scores: Week ${weekInPlay} Games`, description: `The Week ${weekInPlay} scoreboard includes Eastern kickoff times and verified results as games finish.` },
  "/schedule": { title: `2026 NFL Schedule & Week ${refreshWeek} TV Networks`, description: `The Week ${refreshWeek} slate includes dates, byes, TV networks and Eastern kickoff times. Later fixtures are subject to flex scheduling.` },
  "/fantasy-desk": { title: `Week ${refreshWeek} Fantasy Desk: Byes & Lineup Planning`, description: `Plan NFL Week ${refreshWeek} around byes and kickoff windows. Check dated injury reporting and the publication status of waiver, start/sit, rookie and trade boards.` },
  "/injuries": { title: injuryTitle, description: injuryDescription },
  "/dfs": { title: "NFL Fantasy Projections & Published-Pick Ledger", description: "How Duke Fantasy publishes and grades pregame picks. Accuracy metrics appear only when real published projections can be evaluated." },
  "/data-sources": { title: "NFL Data Sources, Verification & Freshness", description: "Source dates, collection times, corroboration standards and coverage limits for Duke Fantasy's NFL schedule, results, injuries and fantasy research." },
  "/transactions": { title: "NFL Transactions, October 14–28, 2026 (Archive)", description: "35 corroborated NFL roster announcements with individual dates and sources. Targeted coverage; pending physicals and practice windows remain distinct." },
  "/transfer-portal": { title: "Verified NFL Roster & Transaction Wire", description: "Corroborated NFL roster moves with dates, teams and publisher sources. Research coverage and held claims are disclosed." },
  "/stats": { title: "2026 NFL Yardage Leaders Through Week 6 (Archive)", description: "The top five NFL passing, rushing and receiving yardage leaders, checked against NFL and ESPN as of October 20, 2026." },
  "/rankings": { title: "2026 NFL Season Yardage Leaders", description: "Published NFL passing, rushing and receiving yardage leaders through Week 6, with dated NFL and ESPN sources." },
  "/about": { title: "About This Site", description: "Who runs Duke Fantasy, what the NFL site covers and the editorial standards it follows." },
  "/methodology": { title: "How NFL Data Is Checked", description: "How schedules, final scores, injuries and fantasy research are sourced, checked and labeled on Duke Fantasy." },
  "/corrections": { title: "Report a Correction", description: "Tell Duke Fantasy about a wrong score, schedule, roster or stadium detail and where to find the right one." },
  "/newsletter": { title: "Newsletter Preview", description: "A preview of the planned Duke Fantasy newsletter. It does not store or send email addresses yet." },
  "/privacy": { title: "Privacy Policy", description: "What Duke Fantasy collects, why, the analytics tools it runs and the choices you have." },
  "/cookies": { title: "Cookies & Browser Storage", description: "Which cookies and saved settings Duke Fantasy uses, and how to change your analytics choice." },
  "/terms": { title: "Terms of Use", description: "The terms that govern your use of Duke Fantasy, operated by Oak and Main Developers LLC." },
  "/contact": { title: "Contact", description: "Email addresses for general questions, privacy requests, corrections and press." },
  "/affiliate-disclosure": { title: "Affiliate Disclosure", description: "Which links on Duke Fantasy may earn a commission and how they are labeled." },
  "/responsible-gaming": { title: "Responsible Gaming", description: "How to turn off odds and DFS content on Duke Fantasy, and where to get free, confidential help with gambling." },
  "/advertise": { title: "Advertising", description: "The planned advertising placements on Duke Fantasy. Inquiries are not open yet." },
  "/partnerships": { title: "Partnerships", description: "The kinds of partnerships Duke Fantasy plans to consider. Inquiries are not open yet." },
  "/media-kit": { title: "Media Kit", description: "How Duke Fantasy plans to work with media, and the address for press questions." },
  "/design-system": { title: "Design System", description: "The colors, type and components used across Duke Fantasy." },
};

/**
 * Set by each published page, never by the layout: Next.js adds "noindex" to a
 * missing page, and a site-wide "index" would sit beside it. The Worker still
 * sends X-Robots-Tag: noindex until the launch gates pass.
 */
export const indexablePage = {
  index: true,
  follow: true,
  googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
} as const;
