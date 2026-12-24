import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
const manifest = JSON.parse(readFileSync(new URL("../../data/content-refresh/current.json", import.meta.url), "utf8"));
const snapshot = JSON.parse(
  readFileSync(new URL(`../../data/content-refresh/${manifest.snapshot}`, import.meta.url), "utf8"),
);
const editorial = JSON.parse(readFileSync(new URL("../../data/content-refresh/current-editorial.json", import.meta.url), "utf8"));
const research = JSON.parse(readFileSync(new URL("../../data/injury-research/current.json", import.meta.url), "utf8"));
const deployment = JSON.parse(readFileSync(new URL("../../wrangler.deploy.jsonc", import.meta.url), "utf8"));
const homepageFixture = snapshot.schedule.find((game: { id: string }) => game.id === "401873095");
const expectHomepageCover =
  deployment.vars?.DUKEFANTASY_HOMEPAGE_FEATURE === "401873095" &&
  // The cover is gated on the kickoff instant as well as the fixture, so this
  // branch only applies while the game has not kicked off.
  Date.now() < Date.parse("2026-12-06T18:00:00Z") &&
  homepageFixture?.awaySlug === "san-francisco-49ers" &&
  homepageFixture.homeSlug === "new-york-giants" &&
  homepageFixture.status === "scheduled" &&
  Date.parse(homepageFixture.kickoffUtc) === Date.parse("2026-12-06T18:00:00Z") &&
  homepageFixture.broadcast === "FOX" &&
  homepageFixture.venue === "MetLife Stadium";

// The edition week is the week the desk, byes and television slate are about;
// the week in play is the first week whose games are not all final.
const editionWeek = editorial.week as number;
const weekInPlay = snapshot.season.currentWeek as number;
const firstIncomplete = snapshot.schedule.filter((game: { status: string }) => game.status !== "final").map((game: { week: number }) => game.week);
const completedWeek = firstIncomplete.length ? Math.min(...firstIncomplete) - 1 : snapshot.season.weeks;
const slateTeams = snapshot.schedule
  .filter((game: { week: number }) => game.week === weekInPlay)
  .flatMap((game: { awaySlug: string; homeSlug: string }) => [game.awaySlug, game.homeSlug]);

// The game page labels this report "archived" once the fixture is live or final,
// which is how HubApp renders it; the injury board always publishes the live record.
const fortyNinersGiants = snapshot.schedule.find((game: { id: string }) => game.id === "401873095");
const gamePageReportName = fortyNinersGiants?.status === "live" || fortyNinersGiants?.status === "final"
  ? "Archived pregame injury report: 49ers at Giants"
  : "Week 13 injury report: 49ers at Giants";
const coveredTeams = new Set(research.watch.map((row: { team_slug: string }) => row.team_slug));
const uncoveredTeam: string = snapshot.teams.find((team: { slug: string }) => !coveredTeams.has(team.slug))?.slug ?? "";

test("Week 13 game-day lists and dated designations appear across the game and injury board", async ({ page }) => {
  await page.goto("/games/401873095");
  const gameReport = page.getByRole("region", { name: gamePageReportName });
  const gameSanFrancisco = gameReport.getByRole("list", { name: "San Francisco 49ers game-day inactives" });
  const gameNewYork = gameReport.getByRole("list", { name: "New York Giants game-day inactives" });
  await expect(gameSanFrancisco.getByRole("listitem")).toHaveCount(5);
  await expect(gameNewYork.getByRole("listitem")).toHaveCount(6);
  await expect(gameReport.getByText("Brock Purdy — Removed from injury report")).toBeVisible();
  await expect(gameReport.getByText("Dec. 5, 2026")).toBeVisible();
  await expect(gameReport.getByRole("link", { name: "NFL Saturday update" })).toBeVisible();
  await expect(gameReport.getByText(/Friday status .*Questionable\. Did not travel/)).toBeVisible();
  await gameReport.getByRole("link", { name: "See the injury board" }).click();
  await expect(page).toHaveURL(/\/injuries#sf-nyg-status$/);

  const report = page.getByRole("region", { name: "Week 13 injury report: 49ers at Giants" });
  const sanFrancisco = report.getByRole("list", { name: "San Francisco 49ers game-day inactives" });
  const newYork = report.getByRole("list", { name: "New York Giants game-day inactives" });
  await expect(report.getByText("Cam Skattebo — Out")).toBeVisible();
  await expect(report.getByText("Malik Nabers — Questionable")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Week 8 review schedule" })).toBeVisible();
  const latestObservation = [
    "2026-12-22", // Dated Week 16 team announcements and practice reports.
    "2026-12-18",
    "2026-12-06",
    ...editorial.practiceReports.map((row: { date: string }) => row.date),
    ...research.watch.map((row: { designation_date?: string }) => row.designation_date).filter(Boolean),
    ...editorial.reserveStatuses.map((row: { asOf?: string }) => row.asOf).filter(Boolean),
  ].sort().at(-1);
  await expect(page.getByText(new RegExp(`Latest dated observation ${latestObservation}`))).toBeVisible();
  await expect(sanFrancisco.getByRole("listitem")).toHaveCount(5);
  await expect(newYork.getByRole("listitem")).toHaveCount(6);

  const filter = page.getByLabel("Filter by team", { exact: true });
  await expect(async () => {
    await filter.selectOption("new-york-giants");
    await expect(report.getByText("Brock Purdy — Removed from injury report")).toHaveCount(0);
  }).toPass();
  await expect(sanFrancisco).toHaveCount(0);
  await expect(newYork.getByRole("listitem")).toHaveCount(6);
  await expect(report.getByText("Cam Skattebo — Out")).toBeVisible();

  // The weekly report narrows with the same page filter as every other section.
  await filter.selectOption("green-bay-packers");
  await expect(report).toHaveCount(0);
  const weeklyCards = page.locator("#week-report .research-card");
  await expect(weeklyCards).toHaveCount(research.watch.filter((row: { team_slug: string }) => row.team_slug === "green-bay-packers").length);
  for (const card of await weeklyCards.allInnerTexts()) {
    expect(card).toContain("Green Bay");
  }

  expect(uncoveredTeam, "the archived report has a team without a published observation").not.toBe("");
  await filter.selectOption(uncoveredTeam);
  await expect(weeklyCards).toHaveCount(0);
  await expect(page.locator("#week-report")).toContainText(/No Week \d+ injuries published for this team\./);
});

test("Patriots Sunday designations remain separate from game-day inactives", async ({ page }) => {
  await page.goto("/games/401873139");
  const availability = page.locator("#week15-availability");
  await expect(availability.getByText(/TreVeyon Henderson.*Out.*downgraded Dec\. 20/)).toBeVisible();
  await expect(availability.getByText(/Drake Maye.*Out.*designated Dec\. 19/)).toBeVisible();
  await expect(availability.getByText(/Tommy DeVito.*Questionable.*designated Dec\. 19/)).toBeVisible();
  await expect(availability.getByRole("link", { name: "Patriots’ official injury report" })).toBeVisible();
  await expect(availability.getByText(/Tommy DeVito.*Active/)).toBeVisible();
  await expect(availability.getByText(/DeMario Douglas.*Active/)).toBeVisible();
  await expect(availability.getByText(/TreVeyon Henderson.*Remained on injured reserve/)).toBeVisible();
  await page.goto("/injuries");
  await expect(page.locator("#week15-availability").getByText(/TreVeyon Henderson.*Out/)).toBeVisible();
});

test("a final score labels the pregame 49ers–Giants report as archived", async ({ page }) => {
  await page.route("**/api/nfl-scoreboard", (route) => route.fulfill({
    json: { events: [{
      id: "401873095",
      utc: "2026-12-06T18:00:00Z",
      away: "San Francisco",
      home: "New York Giants",
      awayScore: 24,
      homeScore: 17,
      state: "final",
      statusLabel: "Final",
      venue: "MetLife Stadium",
    }] },
  }));
  await page.goto("/games/401873095");
  await expect(page.locator(".game-hero .status")).toHaveText("Final");
  const historicalReport = page.getByRole("region", { name: "Archived pregame injury report: 49ers at Giants" });
  await expect(historicalReport.getByText(/Friday status .*Questionable/)).toBeVisible();
  await expect(historicalReport.getByText("Dec. 5, 2026")).toBeVisible();
  await expect(page.getByRole("region", { name: "Week 13 injury report: 49ers at Giants", exact: true })).toHaveCount(0);
});

test("the settled Chiefs–Rams feature keeps the reviewed result and a separate final", async ({ page }) => {
  await page.goto("/games/401873096");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Final score: Kansas City Chiefs 17, Los Angeles Rams 10");
  await expect(page.locator(".game-hero .status")).toHaveText("Final");
  await expect(page.getByRole("link", { name: "Set your lineup" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Official game center" })).toHaveAttribute("href", "https://www.nfl.com/games/chiefs-at-rams-2026-reg-13");
  await page.goto("/games/401873094");
  await expect(page).toHaveTitle(/Carolina Panthers 38, Tampa Bay Buccaneers 20.*Final score/);
  await expect(page.locator(".game-hero .status")).toHaveText("Final");
});

const openGame = snapshot.schedule.find((game: { week: number; status: string }) => game.week === editionWeek && game.status !== "final");

test("current injury statuses appear on the desk, board and game page as one labeled source", async ({ page }, info) => {
  test.skip(!openGame, "every game in the edition week is final");
  const name = (slug: string) => snapshot.teams.find((team: { slug: string }) => team.slug === slug).name as string;
  const entry = (player: string, teamSlug: string, position: string, status: string, statusLabel: string) =>
    ({ player, teamSlug, position, status, statusLabel, injury: "Knee", asOf: "2026-12-23" });
  await page.route("**/api/nfl-scoreboard", (route) => route.fulfill({ json: { events: [] } }));
  await page.route("**/api/injuries", (route) => route.fulfill({ json: { checkedAt: "2026-12-24T11:40:00Z", entries: [
    entry("Test Runner", openGame.homeSlug, "RB", "IR", "Injured Reserve"),
    entry("Test Receiver", openGame.awaySlug, "WR", "OTHER", "Physically Unable to Perform"),
    entry("Test Tackle", openGame.homeSlug, "OT", "OUT", "Out"),
  ] } }));
  for (const path of ["/fantasy-desk", "/injuries", `/games/${openGame.id}`]) {
    await page.goto(path);
    const section = page.locator("#current-injuries");
    await expect(section).toContainText("only, not confirmed by a second source");
    await expect(section).toContainText("Last checked Dec 24, 6:40 AM ET");
    if (path === "/injuries") {
      const panel = section.locator("details", { hasText: name(openGame.homeSlug) });
      await expect(panel.locator("summary")).toContainText("3 listed");
      await panel.locator("summary").click();
    }
    const home = section.getByRole("list", { name: `${name(openGame.homeSlug)} injury statuses` });
    await expect(home.getByText("Test Runner")).toBeVisible();
    await expect(home).toContainText("Injured Reserve");
    await expect(home.getByText("Test Tackle")).toHaveCount(path === "/fantasy-desk" ? 0 : 1);
    await expect(section.getByText("Physically Unable to Perform")).toBeVisible();
    await expect(section).not.toContainText("Questionable");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const axe = await new AxeBuilder({ page }).include("#current-injuries").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(axe.violations).toEqual([]);
    await section.screenshot({ path: info.outputPath(`current-injuries-${path.split("/")[1]}.png`) });
  }
});

test("a failed injury feed says so and lists nobody", async ({ page }) => {
  test.skip(!openGame, "every game in the edition week is final");
  await page.route("**/api/injuries", (route) => route.fulfill({ status: 503, body: "" }));
  await page.goto("/fantasy-desk");
  const section = page.locator("#current-injuries");
  await expect(section).toContainText("Current statuses could not be loaded.");
  await expect(section.locator("li")).toHaveCount(0);
});

const routes = ["/", "/scores", "/schedule", "/watch", "/injuries", "/fantasy-desk", "/stats", "/data-sources"];

test("the Week 14 marquee keeps Rams–49ers across the live feed and reviewed final", async ({ page }) => {
  test.skip(editionWeek !== 14, "The Rams–49ers marquee belongs to Week 14");
  const fixture = snapshot.schedule.find((game: { id: string }) => game.id === "401873120");
  expect(fixture).toBeDefined();
  const isFinal = fixture.status === "final";
  let releaseFeed: () => void = () => {};
  const pendingFeed = new Promise<void>(resolve => { releaseFeed = resolve; });
  await page.route("**/api/nfl-scoreboard", async route => {
    await pendingFeed;
    await route.fulfill({ json: { events: [{
      id: "401873120",
      utc: "2026-12-13T21:25:00Z",
      away: "Los Angeles Rams",
      home: "San Francisco 49ers",
      awayScore: isFinal ? fixture.awayScore : 0,
      homeScore: isFinal ? fixture.homeScore : 7,
      state: isFinal ? "final" : "live",
      statusLabel: isFinal ? "Final" : "1st quarter",
      venue: "Levi's Stadium",
    }] } });
  });
  await page.goto("/");
  const marquee = page.locator(".apex-marquee");
  const feedResponse = page.waitForResponse(response => response.url().includes("/api/nfl-scoreboard"));
  try {
    await expect(marquee).toContainText(isFinal ? "Final" : "4:25 PM ET");
  } finally {
    releaseFeed();
  }
  await feedResponse;
  if (isFinal) {
    await expect(marquee).toContainText("Final");
    await expect(marquee).not.toContainText("Live · 1st quarter");
  } else {
    await expect(marquee).toContainText("Live · 1st quarter");
  }
  await expect(marquee).toContainText("FOX");
  await expect(marquee).toContainText("Levi's Stadium");
  await expect(marquee.getByRole("link", { name: "Matchup center" })).toHaveAttribute("href", "/games/401873120");
});

for (const path of routes) test(`Week ${editionWeek} identity, content, accessibility and visual capture: ${path}`, async ({ page }, info) => {
  await page.goto(path);
  const health = await page.request.get("/api/health");
  expect(health.status()).toBe(200);
  const identity = await health.json();
  expect(identity.nflWeek).toBe(editionWeek);
  expect(identity.contentVersion).toBe(manifest.sourceAsOf);
  expect(identity.contentRevision).toMatch(/^[a-f0-9]{64}$/);
  expect(identity.build.commit).toMatch(/^[a-f0-9]{40}$/);
  expect(identity.build.dirty).toBe(false);
  expect(identity.sourceCutoffUtc).toBe(manifest.cutoffUtc);
  expect(identity.sourceCutoffs).toEqual(manifest.sourceCutoffs);
  const main = page.locator("main#main-content");
  await expect(main).toBeVisible();
  await expect(page.locator("main:visible")).toHaveCount(1);
  const text = await main.innerText();
  if (path === "/" || path === "/fantasy-desk") {
    expect(text).not.toContain("[[COPY:");
    if (manifest.sourceAsOf === "2026-11-05") {
      expect(editorial.deskNote?.week).toBe(editionWeek);
      expect(editorial.deskNote?.asOf).toBe(manifest.sourceAsOf);
    }
    if (editorial.deskNote?.week === editionWeek && editorial.deskNote.asOf === manifest.sourceAsOf) {
      expect(text).toContain(editorial.deskNote.lead);
    } else {
      expect(text).toContain("Player decisions await the next desk review.");
    }
    expect(await page.title()).toContain(`Week ${editionWeek}`);
    for (const field of ['meta[name="description"]', 'meta[property="og:title"]', 'meta[property="og:description"]', 'meta[name="twitter:title"]']) {
      await expect(page.locator(field)).toHaveAttribute("content", new RegExp(`Week ${editionWeek}\\b`));
    }
    const structured = await page.locator('script[type="application/ld+json"]').evaluateAll(nodes => nodes.map(n => JSON.parse(n.textContent ?? "{}")));
    const entry = structured.find(node => node["@type"] === "WebPage");
    expect(entry?.name).toContain(`Week ${editionWeek}`);
    expect(entry?.about.name).toBe(`2026 NFL Week ${editionWeek}`);
    expect(entry?.dateModified).toBe(manifest.sourceAsOf);
  }
  if (path === "/") {
    // The page overlays the live scoreboard, so the slate can finish before the
    // next edition stores its last final.
    const liveFinals = new Set(await page.evaluate(async () => {
      const response = await fetch("/api/nfl-scoreboard");
      const feed = response.ok ? await response.json() : { events: [] };
      return (feed.events ?? []).filter((event: { state: string }) => event.state === "final").map((event: { id: string }) => String(event.id));
    }));
    const complete = snapshot.schedule.filter((game: { week: number }) => game.week === weekInPlay)
      .every((game: { id: string; status: string }) => game.status === "final" || liveFinals.has(game.id));
    if (expectHomepageCover) {
      const cover = main.getByRole("region", { name: "San Francisco 49ers at New York Giants" });
      await expect(cover).toBeVisible();
      await expect(main.locator(".apex-marquee")).toHaveCount(0);
      await expect(cover.getByRole("link", { name: "49ers–Giants matchup" })).toHaveAttribute("href", "/games/401873095");
      await expect(cover.getByRole("link", { name: "TNF · Chiefs at Rams" })).toHaveAttribute("href", "/games/401873096");
      await expect(cover.locator("time")).toContainText("10 a.m. PT / 1 p.m. ET");
      await expect(page.locator('.apex-ticker-game[href="/games/401873096"]')).toBeAttached();
    } else {
      await expect(main.locator(".feature-cover--homepage")).toHaveCount(0);
      if (complete) await expect(main.getByRole("heading", { name: `Week ${weekInPlay} complete` })).toBeVisible();
      else {
        const marqueeTeams = await main.locator('.apex-marquee a[href^="/teams/"]').evaluateAll(rows => rows.map(row => row.getAttribute("href")?.split("/").pop()));
        expect(marqueeTeams).toHaveLength(2);
        expect(marqueeTeams.every(slug => slateTeams.includes(slug))).toBe(true);
      }
    }
    expect(text).not.toMatch(/Week 7 complete/);
    await expect(main.getByRole("heading", { name: `Week ${editionWeek} Fantasy Desk` })).toBeVisible();
    expect(text).toMatch(/Current decision boards are not published/);
    if (!complete) {
      const headline = main.locator(expectHomepageCover ? ".feature-cover--homepage .team-hero strong" : "#marquee-title");
      const fullNameFits = () => headline.evaluateAll(headings => headings.length > 0 && headings.every(heading => {
        const range = document.createRange();
        range.selectNodeContents(heading);
        const box = heading.getBoundingClientRect();
        return [...range.getClientRects()].every(rect => rect.left >= box.left - 1 && rect.right <= box.right + 1);
      }));
      expect(await fullNameFits(), "Full marquee team names fit without clipped glyphs").toBe(true);
      const viewport = page.viewportSize();
      if (viewport && viewport.width === 390) {
        await page.setViewportSize({ width: 320, height: viewport.height });
        expect(await fullNameFits(), "Full marquee team names also fit at 320px").toBe(true);
        await page.setViewportSize(viewport);
      }
    }

    expect(text).not.toMatch(/Researched null|Early half-PPR redraft edition|transactions in the October 14–20 window/);
  } else if (path === "/scores") {
    await expect(page.getByRole("group", { name: "Select scoreboard week", exact: true }).getByRole("button", { name: `W${weekInPlay}`, exact: true })).toHaveAttribute("aria-pressed", "true");
    expect(text).toMatch(new RegExp(`Week ${weekInPlay}\\. \\d+ games shown`));
    await page.goto("/scores?week=7");
    await expect(page.getByRole("group", { name: "Select scoreboard week", exact: true }).getByRole("button", { name: "W7", exact: true })).toHaveAttribute("aria-pressed", "true");
    expect(await main.innerText()).toMatch(/Week 7\. 14 games shown/);
    await page.goto(path);
  } else if (path === "/schedule") {
    const ids = await main.locator('a[href^="/games/"]').evaluateAll(links => [...new Set(links.map(link => link.getAttribute("href")))]);
    expect(ids).toHaveLength(272);
  } else if (path === "/watch") {
    await expect(page.getByRole("group", { name: "Select a broadcast week", exact: true }).getByRole("button", { name: `Week ${weekInPlay}`, exact: true })).toHaveAttribute("aria-pressed", "true");
    expect(text).toMatch(/\d/);
    const links = await main.locator('#tv-board a.watch-team-line').evaluateAll(rows => rows.map(row => row.getAttribute("href")));
    expect(links.length).toBeGreaterThan(0);
    expect(links.every(href => slateTeams.includes(href?.split("/").pop()))).toBe(true);
  } else if (path === "/injuries") {
    expect(text).toMatch(/Injury desk · Week 16 and archives/i);
    expect(text).toMatch(/Week 15 team availability and injury updates/i);
    expect(text).toMatch(/Trevor Lawrence\s*·\s*Out/);
    expect(text).toMatch(/Quinn Ewers\s*·\s*Confirmed starter/);
    expect(text).toMatch(/Week 14 Sunday injury designations/i);
    expect(text).toMatch(/Week 13 injury report/i);
    expect(text).toMatch(/Week 13 injury report/);
    expect(text).toMatch(/Starters and key players/i);
    // The long-term ledger keeps its own October 20 review date.
    expect(text).toMatch(/2026-10-20/);
    expect(text).not.toMatch(/Verified weekly/i);
    expect(text).toMatch(/Official Week 13 in-game status: OUT/);
    expect(text).toMatch(/Verified game-day inactives/);
    expect(text).toMatch(/Historical Week 7 lists remain available/);
  } else if (path === "/fantasy-desk") {
    expect(text).toMatch(new RegExp(`Week ${editionWeek} waiver board not published`, "i"));
    expect(text).toMatch(new RegExp(`Week ${completedWeek} rookie usage not published`, "i"));
    expect(text).toMatch(/12-team, one-QB half-PPR/); expect(text).toMatch(/0 \/ 4/);
  } else if (path === "/stats") {
    expect(text).toMatch(/through Week 6/i); expect(text).toMatch(/Historical October 20/);
    expect(text).toMatch(/single-source research/); expect(text).not.toMatch(/1,989 yards/);
  } else if (path === "/data-sources") {
    await expect(main.getByRole("link", { name: "Week 7 final scores", exact: true })).toHaveAttribute("href", "/scores?week=7");
    expect(text).toMatch(/not all 32 teams recertified|No all-team recertification/);
    expect(text).toMatch(/Source as of Not published/i);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
  const axe = await new AxeBuilder({ page }).include("#main-content").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  await info.attach("axe", { body: JSON.stringify({ violations: axe.violations, incomplete: axe.incomplete }), contentType: "application/json" });
  expect(axe.violations).toEqual([]);
  await page.screenshot({ path: info.outputPath("current-edition.png") });
});

test("the analytics question appears only where it must, blocks nothing and saves the answer", async ({ page }, info) => {
  let region = { ask: false, choice: null as string | null };
  const answers: unknown[] = [];
  await page.route("**/api/analytics-choice", async (route) => {
    if (route.request().method() === "POST") {
      answers.push(route.request().postDataJSON());
      return route.fulfill({ json: route.request().postDataJSON() });
    }
    return route.fulfill({ json: region });
  });
  const question = page.getByRole("region", { name: "May we count your visit?" });
  const loaded = () => page.waitForResponse("**/api/analytics-choice");

  await Promise.all([loaded(), page.goto("/cookies")]);
  await expect(question).toHaveCount(0);
  await page.getByRole("button", { name: "Change my analytics choice" }).click();
  await question.getByRole("button", { name: "No", exact: true }).click();
  await expect(question).toHaveCount(0);

  region = { ask: true, choice: null };
  await page.goto("/watch");
  await expect(question).toBeVisible();
  const axe = await new AxeBuilder({ page }).include(".df-consent").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(axe.violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
  await page.screenshot({ path: info.outputPath("analytics-question.png") });
  await question.getByRole("button", { name: "Yes", exact: true }).click();
  await expect(question).toHaveCount(0);
  expect(answers).toEqual([{ choice: "no" }, { choice: "yes" }]);
});

test("the watch page tells shared-city teams apart and links to club websites", async ({ page }) => {
  await page.route("**/api/analytics-choice", (route) => route.fulfill({ json: { ask: false, choice: null } }));
  await page.goto("/watch");
  for (const [slug, name, site] of [
    ["los-angeles-chargers", "LA Chargers", "https://www.chargers.com/"],
    ["new-york-jets", "NY Jets", "https://www.newyorkjets.com/"],
  ]) {
    const option = page.locator(`option[value="${slug}"]`);
    await expect(option).toHaveText(name);
    await page.locator("select", { has: option }).selectOption(slug);
    await expect(page.getByRole("link", { name: "Open official team site" })).toHaveAttribute("href", site);
    await expect(page.getByRole("link", { name: "Visit the official team site" })).toHaveAttribute("href", site);
  }
});
