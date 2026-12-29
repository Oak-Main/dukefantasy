import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test, { after } from "node:test";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";

// Vinext 1.2 emits a native cloudflare:workers tracing import. Exercise the
// built Worker in workerd rather than stubbing that production runtime API.
const modulesRoot = fileURLToPath(new URL("../dist/server", import.meta.url));
const files = readdirSync(modulesRoot, { recursive: true }).filter(path => path.endsWith(".js"));
const runtimeOptions = {
  modulesRoot,
  modules: ["index.js", ...files.filter(path => path !== "index.js")].map(path => ({ type: "ESModule", path: join(modulesRoot, path) })),
  compatibilityDate: "2026-09-01",
  compatibilityFlags: ["nodejs_compat"],
  outboundService: async request => {
    assert.equal(request.url, "https://site.api.espn.com/apis/site/v2/sports/football/nfl/injuries");
    return new Response("Deterministic upstream-unavailable fixture", { status: 503 });
  },
  serviceBindings: { ASSETS: async () => new Response("Not found", { status: 404 }) },
};
const runtime = new Miniflare(convertV4MiniflareOptions(runtimeOptions));
after(() => runtime.dispose());
const worker = { fetch: request => runtime.dispatchFetch(request.url, new Request(request, { redirect: "manual" })) };

function currentSnapshot() {
  const manifest = JSON.parse(readFileSync(new URL("../data/content-refresh/current.json", import.meta.url), "utf8"));
  return JSON.parse(readFileSync(new URL(`../data/content-refresh/${manifest.snapshot}`, import.meta.url), "utf8"));
}

// Mirrors lib/eastern.ts: game dates are Eastern calendar days.
function easternDay(instant) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date(instant)).map(part => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

// Mirrors weekGames() in lib/homepage.ts with the home page's reference date
// (the Eastern day of the snapshot's generatedAt, lib/cfb-dataset.ts): the week
// of the first game on or after that day, else the last week published.
function homeSlate(snapshot) {
  // lib/nfl-generated.ts carries the same generatedAt; every dated snapshot has it.
  assert.ok(Number.isFinite(Date.parse(snapshot.generatedAt)), "the current snapshot has a valid generatedAt");
  const reference = easternDay(snapshot.generatedAt);
  const ordered = [...snapshot.schedule].sort((a, b) =>
    a.date.localeCompare(b.date) || (a.kickoffUtc ?? "").localeCompare(b.kickoffUtc ?? "") || a.id.localeCompare(b.id));
  const week = (ordered.find(game => game.date.slice(0, 10) >= reference) ?? ordered.at(-1))?.week;
  return ordered.filter(game => game.week === week);
}

const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function fetchRoute(path, init) {
  return worker.fetch(new Request(`http://localhost${path}`, {
    ...init,
    headers: { accept: "text/html", ...(init?.headers ?? {}) },
  }));
}

test("server-renders the finished home utility", async () => {
  const response = await fetchRoute("/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  assert.match(response.headers.get("x-content-revision") ?? "", /^[a-f0-9]{64}$/);
  assert.match(response.headers.get("x-source-revision") ?? "", /^[a-f0-9]{40}$/);
  assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/i);
  assert.match(response.headers.get("content-security-policy") ?? "", /frame-ancestors 'none'/);

  const html = await response.text();
  assert.match(html, /Every Sunday/);
  // The home page picks its slate by the snapshot's Eastern day, not by
  // season.currentWeek: on a Monday-night build the edition week is already
  // the next one while the slate on the page is the week that just finished.
  const slate = homeSlate(currentSnapshot());
  const slateWeek = slate[0]?.week;
  if (slate.length > 0 && slate.every((game) => game.status === "final")) {
    assert.match(html, new RegExp(`Week (?:<!-- -->)?${slateWeek}(?:<!-- -->)? complete`));
    assert.match(html, new RegExp(`All (?:<!-- -->)?${slate.length}(?:<!-- -->)? final results are published\\.`));
    assert.ok(html.includes(`href="/scores?week=${slateWeek}"`));
    assert.doesNotMatch(html, /This week&#x27;s marquee matchup is not published/);
  } else {
    assert.match(html, /GAME OF THE WEEK|MARQUEE MATCHUP/);
  }
  assert.match(html, /32/);
  assert.match(html, /NFL teams/);
  assert.match(html, /Who’s out this week/);
  assert.doesNotMatch(html.slice(html.indexOf("<main"), html.indexOf("</main>")), /href="\/(?:transactions|stats)"/, "October archives stay off the homepage");
  assert.doesNotMatch(html, /Researched null|transactions in the October 14–20 window/);
  assert.match(html, /Clean Mode/);
  assert.doesNotMatch(html, /feature-cover--homepage/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton|Your site is taking shape/i);
});

test("the reviewed Vikings–Patriots final renders without a live feed", async () => {
  const home = await (await fetchRoute("/")).text();
  const snapshot = currentSnapshot();
  if (homeSlate(snapshot).some(game => game.id === "401873109")) {
    const card = home.match(/<a class="apex-game-card__link" href="\/games\/401873109">([\s\S]*?)<\/a>/)?.[1];
    assert.ok(card);
    assert.match(card, /final/i);
    assert.match(card, /<strong>10<\/strong>.*<strong>9<\/strong>/s);
    assert.doesNotMatch(card, /8:15 PM ET/);
  }
  const game = await (await fetchRoute("/games/401873109")).text();
  assert.match(game, /<title>[^<]*Minnesota Vikings 10, New England Patriots 9[^<]*Final score[^<]*<\/title>/);
  assert.match(game, /Drake Maye as inactive before the December 10 game/);
});

test("the Worker can replace just the marquee with the 49ers-Giants cover", async () => {
  const preview = new Miniflare(convertV4MiniflareOptions({
    ...runtimeOptions,
    bindings: {
      DUKEFANTASY_HOMEPAGE_FEATURE: "401873095",
      // The cover leaves at kickoff, so the clock is frozen before it to keep
      // this branch exercised after 2026-12-06T18:00:00Z.
      DUKEFANTASY_HOMEPAGE_FEATURE_NOW: "2026-12-06T17:00:00Z",
    },
  }));
  try {
    const response = await preview.dispatchFetch("http://localhost/");
    assert.equal(response.status, 200);
    assert.match(response.headers.get("cache-control") ?? "", /\bno-store\b/);
    const html = await response.text();
    const cover = html.match(/<section class="feature-cover feature-cover--homepage"[\s\S]*?<\/section>/)?.[0];
    const fixture = currentSnapshot().schedule.find((game) => game.id === "401873095");
    if (
      fixture?.awaySlug !== "san-francisco-49ers" ||
      fixture.homeSlug !== "new-york-giants" ||
      fixture.status !== "scheduled" ||
      Date.parse(fixture.kickoffUtc ?? "") !== Date.parse("2026-12-06T18:00:00Z") ||
      fixture.broadcast !== "FOX" ||
      fixture.venue !== "MetLife Stadium"
    ) {
      assert.equal(cover, undefined, "a changed fixture leaves the normal homepage in place");
      return;
    }
    assert.ok(cover, "the cover is present in the initial HTML");
    assert.match(cover, /San Francisco 49ers at New York Giants/);
    assert.match(cover, /10 a\.m\. PT \/ 1 p\.m\. ET/);
    assert.match(cover, /MetLife Stadium[^<]*FOX/);
    assert.match(cover, /class="feature-cta__primary" href="\/games\/401873095"/);
    assert.match(cover, /class="feature-cta__secondary" href="\/games\/401873096"/);
    // The marquee carries the published feature illustration, not the neutral
    // stand-in it used before: one artwork and one caption on both routes. Above
    // 741px the band serves the panoramic slice of the same illustration.
    assert.match(cover, /\/images\/49ers-giants-hero-pano-1600\.avif/);
    assert.match(cover, /\/images\/49ers-giants-hero-portrait-800\.avif/);
    assert.doesNotMatch(cover, /saturday-lights/);
    assert.doesNotMatch(html, /class="apex-marquee apex-enter"/);
    assert.match(html, /class="apex-ticker-game" href="\/games\/401873096"/);
    assert.match(html, /<link rel="canonical" href="https:\/\/dukefantasy\.com"\/>/);

    // The panoramic treatment is the homepage cover's alone: the game page keeps
    // the 16:9 landscape set it has always served.
    const gameResponse = await preview.dispatchFetch("http://localhost/games/401873095");
    const gameHtml = await gameResponse.text();
    assert.match(gameHtml, /\/images\/49ers-giants-hero-3200\.avif/);
    assert.doesNotMatch(gameHtml, /49ers-giants-hero-pano/);

    const tnfResponse = await preview.dispatchFetch("http://localhost/games/401873096");
    const tnfHtml = await tnfResponse.text();
    assert.match(tnfHtml, /<section class="feature-cover">/);
    assert.match(tnfHtml, /\/images\/chiefs-rams-hero-portrait-800\.avif/);
    assert.doesNotMatch(tnfHtml, /feature-cover--homepage/);
  } finally {
    await preview.dispose();
  }
});

test("the homepage cover leaves at kickoff and the regular marquee returns", async () => {
  const preview = new Miniflare(convertV4MiniflareOptions({
    ...runtimeOptions,
    bindings: {
      DUKEFANTASY_HOMEPAGE_FEATURE: "401873095",
      DUKEFANTASY_HOMEPAGE_FEATURE_NOW: "2026-12-06T18:00:00Z",
    },
  }));
  try {
    const response = await preview.dispatchFetch("http://localhost/");
    assert.equal(response.status, 200);
    const html = await response.text();
    // The fixture gate alone could not do this: it reads the build-time
    // snapshot, which still says "scheduled" after the game has kicked off.
    assert.doesNotMatch(html, /feature-cover--homepage/);
    assert.match(html, /apex-marquee/);
  } finally {
    await preview.dispose();
  }
});

test("the 49ers–Giants feature cover ships in the initial HTML with its own accents", async () => {
  const html = (await (await fetchRoute("/games/401873095")).text()).replaceAll("<!-- -->", "");
  const cover = html.match(/<section class="feature-cover"[\s\S]*?<\/section>/)?.[0] ?? "";
  assert.ok(cover, "the cover is present in the initial HTML");
  assert.match(cover, /San Francisco 49ers/);
  assert.match(cover, /New York Giants/);
  assert.match(cover, /10:00[\s\u00a0]*a\.m\. PT/);
  assert.match(cover, /MetLife Stadium/);
  assert.match(cover, /\/images\/49ers-giants-hero-3200\.avif/);
  assert.match(cover, /\/images\/49ers-giants-hero-portrait-800\.avif/);
  assert.match(cover, /--cover-away-from:#aa0000/);
  assert.match(cover, /--cover-home-from:#3156a4/);
  assert.match(html, /id="sf-nyg-status"/);

  // The pregame modules leave with kickoff. Once the fixture is final the
  // primary action points at the result and the start/sit board is gone, so
  // these assertions follow the published status rather than the calendar.
  const fixture = currentSnapshot().schedule.find((game) => game.id === "401873095");
  if (fixture?.status === "final") {
    assert.match(html, /class="feature-cta__primary" href="#game-result"/);
    assert.doesNotMatch(html, /id="fantasy-calls"/);
  } else {
    assert.match(html, /class="feature-cta__primary" href="#fantasy-calls"/);
    assert.match(html, /class="feature-cta__secondary" href="https:\/\/www\.fox\.com\/sports\/football\/nfl\/watch-49ers-vs-giants-dec-06-2026"/);
    assert.match(html, /id="fantasy-calls"/);
  }

  // The Thursday cover supplies no accents, so it keeps the default colours.
  const tnf = (await (await fetchRoute("/games/401873096")).text()).replaceAll("<!-- -->", "");
  assert.doesNotMatch(tnf, /--cover-away-from/);
});

test("the Cowboys–Seahawks mirror cover ships without artwork, calls or a watch list", async () => {
  const html = (await (await fetchRoute("/games/401873108")).text()).replaceAll("<!-- -->", "");
  const cover = html.match(/<section class="feature-cover mirror-cover"[\s\S]*?<\/section>/)?.[0] ?? "";
  assert.ok(cover, "the mirror cover is present in the initial HTML");
  assert.match(cover, /Week 13 · Monday Night Football/);
  assert.match(cover, /5:15[\s\u00a0]*p\.m\. PT/);
  assert.match(cover, /Lumen Field/);

  // The stage is decorative: two tilted glass planes and their mirrored floor.
  assert.match(cover, /mirror-plane--away/);
  assert.match(cover, /mirror-plane--home/);
  assert.match(cover, /mirror-plane--reflection/);
  // The edition's own accents drive the planes; no illustration is requested.
  assert.match(cover, /--mirror-away-from:#041E42/);
  assert.match(cover, /--mirror-home-from:#002244/);

  // The contract is that this edition ships no cover artwork, so assert the
  // absence and not only the presence of the planes: no <picture>, no cover
  // figure, and no image inside the decorative stage. Every image left in the
  // cover is one of the game hero's own team monograms.
  assert.doesNotMatch(cover, /<picture/);
  assert.doesNotMatch(cover, /feature-cover__art/);
  const stage = cover.match(/<div class="mirror-cover__stage"[\s\S]*?<\/div>/)?.[0] ?? "";
  assert.ok(stage, "the decorative stage is present");
  assert.doesNotMatch(stage, /<img/);
  // The slice is lazy, so a nested div inside the stage would truncate it and
  // the no-image assertion above would pass over a shorter string than the
  // stage really is. Assert the stage's own parts inside the slice, and that
  // nothing in it opens another div.
  const stageInner = stage.replace(/^<div class="mirror-cover__stage"[^>]*>/, "");
  assert.doesNotMatch(stageInner, /<div/, "the stage stays span-only");
  for (const part of [
    "mirror-plane--away",
    "mirror-plane--home",
    "mirror-plane--reflection",
    "mirror-cover__beam--away",
    "mirror-cover__beam--home",
    "mirror-cover__horizon",
    "mirror-cover__floor",
    "mirror-cover__sheen",
    "mirror-cover__veil",
  ]) {
    assert.ok(stageInner.includes(part), `the stage slice still contains ${part}`);
  }
  const coverImages = [...cover.matchAll(/<img[^>]*>/g)].length;
  const heroMonograms = [...cover.matchAll(/monogram--img/g)].length;
  assert.ok(coverImages > 0, "the hero still renders its team monograms");
  assert.equal(coverImages, heroMonograms, "every image in the cover is a hero monogram, never cover artwork");

  // No calls and no watch list means no start/sit board, no watch-list heading
  // and no fantasy-desk link to render.
  assert.doesNotMatch(html, /id="fantasy-calls"/);
  assert.doesNotMatch(html, /feature-calls/);
  assert.doesNotMatch(html, /feature-drives/);

  const fixture = currentSnapshot().schedule.find((game) => game.id === "401873108");
  assert.ok(fixture, "Dallas?Seattle stays in the schedule");
  if (fixture.status === "final") {
    assert.match(html, /class="feature-cta__primary" href="#game-result"/);
    assert.match(html, /id="game-result"/);
    assert.match(html, /Dallas Cowboys 10, Seattle Seahawks 36/);
  } else {
    // With no calls to point at, the pregame action falls back to the notes.
    assert.match(html, /class="feature-cta__primary" href="#matchup-notes"/);
    assert.match(html, /id="matchup-notes"/);
    assert.match(html, /Latest verified check: 4:21 a\.m\. PT, Dec 7, 2026\./);
  }
});

test("both 49ers–Giants reports render the complete game-day lists and dated designations", async () => {
  for (const route of ["/games/401873095", "/injuries/week-13"]) {
    const html = (await (await fetchRoute(route)).text()).replaceAll("<!-- -->", "");
    const report = html.match(/<section[^>]+id="sf-nyg-status"[\s\S]*?<\/section>/)?.[0] ?? "";
    assert.match(report, /datetime="2026-12-04"/i);
    assert.match(report, /datetime="2026-12-05"/i);
    assert.match(report, /datetime="2026-12-06"/i);
    for (const [team, names] of [
      ["San Francisco 49ers", ["Kurtis Rourke", "Dominick Puni", "Khalid Kareem", "Deebo Samuel Sr.", "Ephesians Prysock"]],
      ["New York Giants", ["Abdul Carter", "J.C. Davis", "Theo Johnson", "Francis Mauigoa", "Cam Skattebo", "Tavierre Thomas"]],
    ]) {
      const list = report.match(new RegExp(`<ul aria-label="${team} game-day inactives">([\\s\\S]*?)</ul>`))?.[1] ?? "";
      assert.deepEqual([...list.matchAll(/<li>([^<]+)<\/li>/g)].map((match) => match[1]), names, `${route}: ${team}`);
    }
    assert.match(report, /Confirmed active by the team: Brock Purdy, Mike Evans, DeForest Buckner and Mac Jones/);
    assert.ok(report.includes('href="https://www.49ers.com/news/brock-purdy-mike-evans-active-vs-giants-week-13-inactives-sfvsnyg"'));
    assert.ok(report.includes('href="https://www.giants.com/news/inactives-week-13-san-francisco-49ers-malik-nabers-abdul-carter-francis-mauigoa-cam-skattebo-nfl"'));
    for (const status of ["Brock Purdy — Removed from injury report", "Deebo Samuel Sr. — Out", "Cam Skattebo — Out", "Malik Nabers — Questionable", "Abdul Carter — Questionable"]) {
      assert.ok(report.includes(status), `${route} includes ${status}`);
    }
    assert.doesNotMatch(report, /Brock Purdy — Questionable/);
    assert.match(report, /Friday status \(<time datetime="2026-12-04">Dec\. 4, 2026<\/time>\): Questionable\. Did not travel with the team Friday/i);
    assert.ok(report.includes('href="https://www.nfl.com/news/brock-purdy-rejoins-49ers-removed-from-injury-report-again-ahead-of-sunday-s-game-vs-giants"'));
    assert.ok(report.includes('href="https://www.49ers.com/news/brock-purdy-set-to-return-deebo-samuel-sr-out-vs-giants-practice-report-sfvsnyg"'));
    assert.ok(report.includes('href="https://www.giants.com/news/injury-report-statuses-new-york-giants-san-francisco-49ers-week-13-metlife-stadium-nfl"'));
  }
  const control = await (await fetchRoute("/games/401873096")).text();
  assert.doesNotMatch(control, /id="sf-nyg-status"/);
});

test("Chiefs–Rams publishes the final before a client reads the live feed", async () => {
  const html = await (await fetchRoute("/games/401873096")).text();
  const markup = html.replaceAll("<!-- -->", "");
  const result = "Kansas City Chiefs 17, Los Angeles Rams 10";
  assert.ok(markup.includes('<h1 class="sr-only">Final score: ' + result + "</h1>"));
  assert.ok(markup.includes("<title>" + result + " | Final score"));
  assert.match(markup, /class="status status--final">Final<\/span>/);
  for (const field of ["og:title", "twitter:title"]) assert.ok(markup.includes(field + '" content="' + result + " | Final score"));
  const structured = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));
  const event = structured.find(row => row["@type"] === "SportsEvent");
  assert.equal(event?.name, "Final score: " + result);
  assert.doesNotMatch(markup, />\s*(?:Set your lineup|Start\/sit calls for this game|Kansas City enters 8|Watch on Prime Video|Live feed not read yet)/);
});

test("a Monday final and updated team records render from the verified snapshot", async () => {
  const response = await fetchRoute("/games/401873009");
  assert.equal(response.status, 200);
  const html = await response.text();
  const hero = html.match(/class="game-hero__matchup"[\s\S]*?class="game-action-row"/)?.[0] ?? "";
  assert.match(html, /class="status status--final">Final<\/span>/);
  // The hero shows each team's current record from the edition's snapshot,
  // beside the final score of this Week 7 game, so both come from that file.
  const snapshot = currentSnapshot();
  const game = snapshot.schedule.find((entry) => entry.id === "401873009");
  assert.ok(game, "game 401873009 is in the current snapshot");
  assert.equal(game.status, "final");
  for (const [slug, score] of [[game.awaySlug, game.awayScore], [game.homeSlug, game.homeScore]]) {
    const team = snapshot.teams.find((entry) => entry.slug === slug);
    assert.ok(team?.record, `${slug} has a record in the current snapshot`);
    assert.match(hero, new RegExp(`${escapeRegExp(team.name)}</strong><em>${escapeRegExp(team.record)}</em>[\\s\\S]*?<b>${score}</b>`));
  }
});

test("Christmas finals, team records and independently confirmed playoff berths render together", async () => {
  const snapshot = currentSnapshot();
  for (const [id, awayScore, homeScore] of [["401873141", 19, 21], ["401873142", 24, 20], ["401873143", 13, 20]]) {
    const game = snapshot.schedule.find((entry) => entry.id === id);
    assert.equal(game?.status, "final");
    assert.equal(game.awayScore, awayScore);
    assert.equal(game.homeScore, homeScore);
    const response = await fetchRoute("/games/" + id);
    assert.equal(response.status, 200);
    const html = (await response.text()).replaceAll("<!-- -->", "");
    const hero = html.match(/class="game-hero__matchup"[\s\S]*?class="game-action-row"/)?.[0] ?? "";
    assert.match(html, /class="status status--final">Final<\/span>/);
    for (const [slug, score] of [[game.awaySlug, awayScore], [game.homeSlug, homeScore]]) {
      const team = snapshot.teams.find((entry) => entry.slug === slug);
      assert.ok(team?.record);
      assert.ok(hero.includes(team.record) && hero.includes("<b>" + score + "</b>"), slug);
    }
    if (id === "401873141") {
      assert.match(html, /Chicago clinched a playoff berth/);
      assert.match(html, /Detroit clinched a playoff berth/);
      assert.match(html, /bears-lions-clinch-playoff-berths-packers-loss/);
    }
    if (id === "401873142") {
      assert.match(html, /Christmas result alone did not secure the bye/);
      assert.doesNotMatch(html, /id="week16-stakes-title"/);
    }
    if (id === "401873143") {
      assert.match(html, /Jaxon Smith-Njigba caught nine passes for 121 receiving yards and one touchdown/);
      assert.match(html, /game-recap-rams-fall-to-seahawks-20-13-in-seattle/);
    }
  }
});

test("the score ticker leads with the latest kickoff among published finals", async () => {
  const finals = currentSnapshot().schedule.filter(game => game.status === "final");
  const latestKickoff = Math.max(...finals.map(game => Date.parse(game.kickoffUtc)).filter(Number.isFinite));
  assert.ok(Number.isFinite(latestKickoff));
  const latestIds = finals.filter(game => Date.parse(game.kickoffUtc) === latestKickoff).map(game => game.id);

  const response = await fetchRoute("/");
  assert.equal(response.status, 200);
  const html = await response.text();
  const first = html.match(/<a class="apex-ticker-game" href="\/games\/([^"]+)" aria-label="([^"]+)"/);
  assert.ok(first, "top ticker has a game");
  assert.ok(latestIds.includes(first[1]), "the most recent final should lead the ticker");
  assert.match(first[2], /, final, \d+ to \d+$/);
});

test("Black Friday final and upcoming controls use the right score and status labels", async () => {
  const snapshot = currentSnapshot();
  const final = snapshot.schedule.find(game => game.id === "401873083");
  assert.ok(final);
  assert.deepEqual(
    [final.status, final.awaySlug, final.awayScore, final.homeSlug, final.homeScore, final.broadcast],
    ["final", "denver-broncos", 5, "pittsburgh-steelers", 27, "Prime Video"],
  );
  const upcoming = snapshot.schedule.find(game => game.week >= final.week && game.status === "scheduled");

  const monday = snapshot.schedule.find(game => game.id === "401873094");
  assert.ok(monday);
  assert.deepEqual([monday.status, monday.awaySlug, monday.awayScore, monday.homeSlug, monday.homeScore],
    ["final", "carolina-panthers", 38, "tampa-bay-buccaneers", 20]);
  for (const game of upcoming ? [final, monday, upcoming] : [final, monday]) {
    const detail = await fetchRoute(`/games/${game.id}`);
    assert.equal(detail.status, 200);
    const detailHtml = await detail.text();
    const hero = detailHtml.match(/class="game-hero__matchup"[\s\S]*?class="game-action-row"/)?.[0] ?? "";
    const scores = await fetchRoute(`/scores?week=${game.week}`);
    assert.equal(scores.status, 200);
    const scoresHtml = await scores.text();
    const card = (scoresHtml.match(/<article class="game-card"[\s\S]*?<\/article>/g) ?? [])
      .find(article => article.includes(`href="/games/${game.id}"`));
    assert.ok(card, `Missing scoreboard card for ${game.id}`);
    if (game.broadcast) {
      assert.match(hero, new RegExp(escapeRegExp(game.broadcast)));
      assert.match(card, new RegExp(escapeRegExp(game.broadcast)));
    }

    if (game.status === "final") {
      assert.match(detailHtml, /class="status status--final">Final<\/span>/);
      assert.match(hero, /final score<\/h1>/);
      assert.doesNotMatch(hero, /game preview<\/h1>/);
      assert.match(card, /Final score<\/a>/);
      assert.doesNotMatch(card, /Preview<\/a>/);
      assert.match(detailHtml, /<title>[^<]*Final score/i);
      for (const html of [hero, card]) assert.match(html, new RegExp(`<b>${game.awayScore}</b>[\\s\\S]*?<b>${game.homeScore}</b>`));
    } else {
      assert.match(detailHtml, /class="status status--scheduled"/);
      assert.match(hero, /game preview<\/h1>/);
      assert.match(card, /Preview<\/a>/);
      assert.doesNotMatch(card, /<b>\d+<\/b>/);
    }
  }
});

test("www canonicalizes to the apex domain without losing the request target", async () => {
  const response = await worker.fetch(
    new Request("https://www.dukefantasy.com/scores?week=1"),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );

  assert.equal(response.status, 308);
  assert.equal(response.headers.get("location"), "https://dukefantasy.com/scores?week=1");
  assert.match(response.headers.get("strict-transport-security") ?? "", /includeSubDomains/);
});

test("critical product routes render dataset-backed content", async () => {
  const editorial = JSON.parse(readFileSync(new URL("../data/content-refresh/current-editorial.json", import.meta.url), "utf8"));
  const routes = [
    ["/scores", /The slate, without the scavenger hunt/],
    ["/scores", /Select scoreboard week/],
    ["/teams", /All 32 NFL teams/],
    ["/teams/kansas-city-chiefs", /Kansas City/],
    ["/teams/kansas-city-chiefs", /Chiefs/],
    ["/teams/kansas-city-chiefs", /\/logos\/kansas-city-chiefs\.png/],
    ["/conferences", /AFC|NFC/],
    ["/conferences/afc-east", /AFC East/],
    ["/conferences/nfc-west", /49ers|NFC West/],
    ["/schedule", /Week|NFL/i],
    ["/games/401872657", /Netflix/],
    ["/games/401872657", /49ers|Rams/],
    ["/dfs", /picks you can audit/i],
    ["/dfs", new RegExp(`Week <!-- -->${editorial.week}<!-- --> projections are not published`, "i")],
    ["/fantasy-desk", /Paused until each has a dependable weekly source/],
    ["/transactions", /Tanner Hudson/],
    ["/stats", /Matthew Stafford/],
    ["/data-sources", /Source as of/],
    ["/injuries/week-7", /2026-10-19/],
    ["/injuries/week-7", /PUP, NFI/],
    ["/dfs", /verification guide/i],
    ["/x-and-ys", /The offense, decoded/],
    ["/x-and-ys", /Wide Zone Tree/],
    ["/x-and-ys", /Mesh/],
    ["/x-and-ys", /Weekly film reviews are not published/i],
    ["/injuries", /The injury report, on the record/],
    ["/injuries", new RegExp(`Week (?:<!-- -->)?${editorial.week}(?:<!-- -->)? injury statuses`)],
    ["/injuries/week-7", /LONG-TERM LEDGER/],
    ["/injuries/week-13", /GAME-TIME DECISIONS|week-to-week watch/i],
    ["/injuries/week-8", /Practice reports/],
    ["/api/injuries", /"source": ?"ESPN NFL injuries feed"/],
    ["/watch", /DUKE FANTASY BROADCAST DESK/],
    ["/watch", /televised games/],
    ["/watch", /TicketNetwork/],
    ["/watch", /TicketSmarter/],
    ["/search", /Try a team, a city or a conference/],
    ["/", /hello@dukefantasy\.com/],
    ["/", /privacy@dukefantasy\.com/],
    ["/privacy", /privacy@dukefantasy\.com/],
    ["/media-kit", /media@dukefantasy\.com/],
    ["/corrections", /admin@dukefantasy\.com/],
    ["/about", /socials@dukefantasy\.com/],
  ];

  for (const [path, pattern] of routes) {
    const response = await fetchRoute(path);
    assert.equal(response.status, 200, path);
    assert.match(await response.text(), pattern, path);
  }
});

test("Detroit game-day statuses and Dec. 11 designations are available on both routes", async () => {
  for (const route of ["/injuries/week-14", "/games/401873117"]) {
    const response = await fetchRoute(route);
    assert.equal(response.status, 200, route);
    const html = await response.text();
    const availability = html.match(/<section[^>]*id="week14-sunday"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(availability, route);
    assert.match(availability, /dateTime="2026-12-13"/i);
    assert.match(availability, /Jahmyr Gibbs[^<]*(?:<!-- -->[^<]*)*<strong>Inactive<\/strong>/);
    assert.match(availability, /Isiah Pacheco[^<]*(?:<!-- -->[^<]*)*<strong>Active<\/strong>/);
    assert.match(availability, /Penei Sewell[^<]*(?:<!-- -->[^<]*)*<strong>Out \(injured reserve\)<\/strong>/);
    assert.match(availability, /inactives-lions-vs-titans-moore-gibbs-wagner/);
    assert.match(availability, /game-inactives-week-14-titans-at-lions/);
    assert.match(availability, /lions-vs-titans-injury-report-dec-11/);
    assert.match(availability, /Jahmyr Gibbs[^<]*(?:<!-- -->[^<]*)*<strong>Questionable<\/strong>/);
  }
});

test("Rams–49ers game-day statuses retain the Dec. 11 designations on both routes", async () => {
  for (const route of ["/injuries/week-14", "/games/401873120"]) {
    const response = await fetchRoute(route);
    assert.equal(response.status, 200, route);
    const html = (await response.text()).replaceAll("<!-- -->", "");
    const availability = html.match(/<section[^>]*id="week14-sunday"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(availability, route);
    assert.match(availability, /dateTime="2026-12-13"/i);
    assert.match(availability, /dateTime="2026-12-11"/i);
    assert.match(availability, /Myles Garrett · <strong>Not listed inactive<\/strong>/);
    assert.match(availability, /Mike Evans · <strong>Active<\/strong>/);
    assert.match(availability, /Deebo Samuel Sr\. · <strong>Active<\/strong>/);
    for (const name of ["Myles Garrett", "Mike Evans", "Deebo Samuel"]) {
      assert.match(availability, new RegExp(`${name} · <strong>Questionable</strong>`));
    }
    assert.match(availability, /josh-wallace-and-omar-speights-among-rams-inactives-for-week-14-2026-at-49ers/);
    assert.match(availability, /deebo-samuel-sr-puni-active-vs-rams-week-14-inactives-larvssf/);
  }
});

test("Buffalo and Green Bay publish sourced Dec. 13 statuses alongside Dec. 11 on both routes", async () => {
  for (const route of ["/injuries/week-14", "/games/401873122"]) {
    const response = await fetchRoute(route);
    assert.equal(response.status, 200, route);
    const html = (await response.text()).replaceAll("<!-- -->", "");
    const report = html.match(/<section[^>]*id="week14-sunday"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(report, route);
    assert.match(report, /dateTime="2026-12-13"/i);
    assert.match(report, /Gregory Rousseau · <strong>Inactive<\/strong>/);
    assert.match(report, /Josh Jacobs · <strong>Not listed inactive<\/strong>/);
    assert.match(report, /buffalo-bills-inactives-at-packers-snf-week-14/);
    assert.match(report, /packers-bills-week-14-inactives-dec-13-2026/);
    assert.match(report, /dateTime="2026-12-11"/i);
    assert.match(report, /Gregory Rousseau · <strong>Out<\/strong>/);
    assert.match(report, /Josh Jacobs · <strong>Questionable<\/strong>/);
    assert.match(report, /<time dateTime="2026-12-13">Dec\. 13<\/time> in-game injury/i);
    assert.match(report, /Tucker Kraft left with a knee injury and was ruled out for the rest of the game/);
    assert.match(report, /LaFleur said it did not appear to be an ACL tear\. Week 15 availability is pending/);
    assert.match(report, /game-recap-5-takeaways-from-packers-loss-to-bills-week-14-2026/);
  }
});

test("Week 15 final and dated team announcements agree across the home, game and injury pages", async () => {
  const main = (await (await fetchRoute("/")).text()).replaceAll("<!-- -->", "");
  // The pregame line retired from the home page once the game went final.
  assert.doesNotMatch(main, /Quinn Ewers confirmed to start/);
  const sf = (await (await fetchRoute("/games/401873124")).text()).replaceAll("<!-- -->", "");
  assert.match(sf, /San Francisco 49ers 31, Los Angeles Chargers 21/);
  const sfCard = sf.match(/<section[^>]+id="week15-availability"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? "";
  assert.match(sfCard, /Dec\. 17<\/time> game-day status/);
  assert.match(sfCard, /Mike Evans · <strong>Active<\/strong>/);
  assert.match(sfCard, /Deebo Samuel Sr\. · <strong>Active<\/strong>/);
  assert.match(sfCard, /Dec\. 18<\/time> postgame injury update/);
  assert.match(sfCard, /Left Achilles tendinitis/);
  assert.match(sfCard, /Week 16 availability is pending/);
  const jax = (await (await fetchRoute("/games/401873132")).text()).replaceAll("<!-- -->", "");
  const jaxCard = jax.match(/<section[^>]+id="week15-availability"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? "";
  assert.match(jaxCard, /Trevor Lawrence · <strong>Out<\/strong> \(concussion\)/);
  assert.match(jaxCard, /Quinn Ewers · <strong>Confirmed starter<\/strong>/);
  assert.doesNotMatch(jaxCard, /Mike Evans/);
  const seattle = (await (await fetchRoute("/games/401873125")).text()).replaceAll("<!-- -->", "");
  assert.match(seattle, /Seattle Seahawks 25, Philadelphia Eagles 17/);
  const bills = (await (await fetchRoute("/games/401873126")).text()).replaceAll("<!-- -->", "");
  assert.match(bills, /Buffalo clinches the AFC East/);
  assert.match(bills, /34–28 victory over Chicago/);
  assert.match(bills, /buffalo-bills-clinch-2026-afc-east-title/);
  assert.match(bills, /nfl.com\/games\/bears-at-bills-2026-reg-15/);
});

test("Dec. 20 Patriots injury designations and game-specific official TV listing render without starter inference", async () => {
  const matchup = (await (await fetchRoute("/games/401873139")).text()).replaceAll("<!-- -->", "");
  const injuries = (await (await fetchRoute("/injuries/week-15")).text()).replaceAll("<!-- -->", "");
  for (const html of [matchup, injuries]) {
    const card = html.match(/<section[^>]+id="week15-availability"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? "";
    assert.match(card, /dateTime="2026-12-20">Dec\. 20<\/time>/i);
    assert.match(card, /TreVeyon Henderson · <strong>Out<\/strong>/);
    assert.match(card, /Drake Maye · <strong>Out<\/strong>/);
    assert.match(card, /Tommy DeVito · <strong>Questionable<\/strong>/);
    assert.match(card, /not the official game-day inactive list or a starting-quarterback announcement/);
    assert.match(card, /week-15-injury-report-patriots-at-chiefs/);
    assert.match(card, /nfl-week-15-injury-report-2026-season/);
  }
  assert.match(matchup, /ABC, ESPN/);
  for (const html of [matchup, injuries]) {
    assert.match(html, /Tommy DeVito · <strong>Active<\/strong>/);
    assert.match(html, /DeMario Douglas · <strong>Active<\/strong>/);
    assert.match(html, /Drake Maye · <strong>Inactive<\/strong>/);
    assert.match(html, /TreVeyon Henderson · <strong>Remained on injured reserve<\/strong>/);
    assert.match(html, /Caleb Lomu · <strong>Placed on injured reserve<\/strong>/);
  }
  const unrelated = await (await fetchRoute("/games/401873138")).text();
  assert.doesNotMatch(unrelated, /TreVeyon Henderson ·/);
});

test("the injury page is current, and each earlier week keeps its own archive page", async () => {
  const current = await (await fetchRoute("/injuries")).text();
  const main = current.slice(current.indexOf('<main id="main-content"'), current.indexOf("</main>"));
  for (const id of ["week15-availability", "week14-sunday", "week-report", "inj-ledger-title", "inj-watch-title"]) {
    assert.doesNotMatch(main, new RegExp(`id="${id}"`));
  }
  for (const week of [15, 14, 13, 8, 7]) assert.match(main, new RegExp(`href="/injuries/week-${week}"`));
  assert.ok((main.match(/<[a-z]/g) ?? []).length < 1500);
  for (const [week, ids] of Object.entries({
    15: ["week15-availability"],
    14: ["week14-sunday", "week14-jacksonville"],
    13: ["week-report", "sf-nyg-status", "inj-watch-title"],
    7: ["reserve-status-title", "inj-ledger-title", "dated-practice-title"],
  })) {
    const archive = await (await fetchRoute(`/injuries/week-${week}`)).text();
    for (const id of ids) assert.match(archive, new RegExp(`id="${id}"`), `week ${week}`);
    assert.match(archive, /Nothing here describes a player’s status today/);
  }
  for (const path of ["/injuries/week-1", `/injuries/week-${currentSnapshot().season.currentWeek}`, "/injuries/week-7/extra", "/injuries/chiefs"]) {
    assert.equal((await fetchRoute(path)).status, 404, path);
  }
});

test("injury archive tables server-render complete mobile labels and scoped column relationships", async () => {
  const html = `${await (await fetchRoute("/injuries/week-7")).text()}${await (await fetchRoute("/injuries/week-13")).text()}`;
  const structures = [
    ["inj-ledger-title", ["Player", "Team", "Pos", "Status", "Weeks out", "Detail", "Sources"]],
    ["inj-watch-title", ["Player", "Team", "Pos", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Likelihood", "Note"]],
  ];
  assert.match(html, /<section class="db-table-wrap" aria-label="Long-term injury table scroll area" tabindex="0"/);
  assert.match(html, /<section class="db-table-wrap" aria-label="Weekly injury table scroll area" tabindex="0"/);
  assert.doesNotMatch(html, /class="db-table-wrap" aria-labelledby="inj-(ledger|watch)-title"/);
  for (const [heading, labels] of structures) {
    const table = html.match(new RegExp(`<table[^>]*aria-labelledby="${heading}"[^>]*>([\\s\\S]*?)</table>`))?.[1];
    assert.ok(table, `${heading}: named table available without JavaScript`);
    const headers = [...table.matchAll(/<th\b([^>]*)>([^<]*)<\/th>/g)];
    assert.deepEqual(headers.map(header => header[2]), labels);
    const rows = [...table.matchAll(/<tr class="db-data-row">([\s\S]*?)<\/tr>/g)];
    assert.ok(rows.length > 0, `${heading}: published rows remain visible`);
    for (const [rowIndex, row] of rows.entries()) {
      const cells = [...row[1].matchAll(/<td\b([^>]*)>([\s\S]*?)<\/td>/g)];
      assert.equal(cells.length, labels.length, `${heading}/${rowIndex}: column count`);
      cells.forEach((cell, index) => {
        const id = headers[index][1].match(/\bid="([^"]+)"/)?.[1];
        assert.match(headers[index][1], /\bscope="col"/);
        assert.ok(id, "column has a stable ID");
        assert.ok(cell[1].includes(`headers="${id}"`), `${heading}/${rowIndex}/${index}: header association`);
        assert.ok(cell[1].includes(`data-label="${labels[index]}"`), `${heading}/${rowIndex}/${index}: visible mobile label`);
        assert.match(cell[2], /^<div class="inj-cell-value">[\s\S]*<\/div>$/, "label stays beside the complete cell value");
      });
    }
  }
});

test("dated practice cards distinguish practice reports from walkthrough estimates", async () => {
  const response = await fetchRoute("/injuries/week-7");
  assert.equal(response.status, 200);
  const html = (await response.text()).replaceAll("<!-- -->", "");
  const dated = html.match(/<section[^>]+aria-labelledby="dated-practice-title"[\s\S]*?<\/section>/)?.[0] ?? "";
  const cards = [...dated.matchAll(/<article\b[\s\S]*?<\/article>/g)].map(match => match[0]);
  const hall = cards.find(card => card.includes("Breece Hall") && card.includes("2026-10-21"));
  const edwards = cards.find(card => card.includes("T.J. Edwards") && card.includes("2026-10-21"));
  assert.ok(hall, "corroborated Wednesday practice card renders");
  assert.match(hall, /Practice report/);
  assert.doesNotMatch(hall, /Estimated walkthrough/);
  assert.ok(edwards, "dated Bears walkthrough card renders");
  assert.match(edwards, /Estimated walkthrough/);
});

test("game pages print the Eastern game day whatever zone the renderer runs in", async () => {
  // Sunday Night Football (Ravens at Falcons) is Sunday 2026-10-11 in the East.
  // A bare `new Date("2026-10-11")` is UTC midnight, which is Saturday evening
  // in Los Angeles; the planner card used to print "Sat, Oct 10" there.
  const original = process.env.TZ;
  process.env.TZ = "America/Los_Angeles";
  try {
    const response = await fetchRoute("/games/401872993");
    assert.equal(response.status, 200);
    const html = (await response.text()).replaceAll("<!-- -->", "");
    assert.match(html, /Sun · 2026-10-11 · 8:20 PM ET/, "the game header carries the Eastern kickoff");
    assert.match(html, /Sun, Oct 11/, "the planner card names the Eastern game day");
    assert.doesNotMatch(html, /Sat, Oct 10/);
  } finally {
    if (original === undefined) delete process.env.TZ;
    else process.env.TZ = original;
  }
});

test("spoofed admin-identity headers never reach the app (NF-1)", async () => {
  const response = await fetchRoute("/admin", {
    headers: { "oai-authenticated-user-email": "operator@dukefantasy.com" },
  });
  assert.equal(response.status, 200);
  const html = await response.text();
  // The console must render its unauthenticated state — a spoofed identity
  // header can never authorize it.
  assert.ok(!/operator@dukefantasy\.com/.test(html), "spoofed email leaked into the admin page");
});

test("health and readiness endpoints disclose dataset state", async () => {
  const health = await fetchRoute("/api/health", { headers: { accept: "application/json" } });
  assert.equal(health.status, 200);
  const healthData = await health.json();
  assert.equal(healthData.dataEnvironment, "dataset");
  const manifest = JSON.parse(readFileSync(new URL("../data/content-refresh/current.json", import.meta.url), "utf8"));
  assert.deepEqual(healthData.sourceCutoffs, manifest.sourceCutoffs);
  const injury = await (await fetchRoute("/api/injuries")).json();
  assert.equal(injury.degraded, true);
  assert.equal(injury.checkedAt, null);
  assert.equal(injury.count, 0);
  assert.deepEqual(injury.entries, []);

  const readiness = await fetchRoute("/api/readiness", { headers: { accept: "application/json" } });
  const data = await readiness.json();
  assert.equal(data.readyForPreview, true);
  assert.equal(data.readyForProductionLiveData, false);
  assert.match(readiness.headers.get("cache-control") ?? "", /no-store/i);
  assert.ok(data.productionGates.length >= 10);
  assert.ok(data.productionGates.some((gate) => gate.id === "LIVE_MODE" && gate.status === "blocked"));
});

test("the retired playoff predictor leads to the bracket page and leaves no college format behind", async () => {
  for (const path of ["/playoff-predictor", "/playoff-predictor/", "/playoff-predictor?scenario-1=clemson"]) {
    const response = await fetchRoute(path);
    assert.equal(response.status, 308, path);
    assert.equal(new URL(response.headers.get("location"), "https://dukefantasy.com").pathname, "/playoff-bracket", path);
  }
  const oldStadium = await fetchRoute("/stadiums/los-angeles-rams-los-angeles-memorial-coliseum");
  assert.equal(oldStadium.status, 308);
  assert.match(oldStadium.headers.get("location"), /\/stadiums\/los-angeles-rams-sofi-stadium$/);
  assert.equal((await fetchRoute("/api/simulate", { method: "POST", body: "{}" })).status, 404);
  assert.doesNotMatch(await (await fetchRoute("/sitemap.xml")).text(), /playoff-predictor/);
  for (const path of ["/playoff-bracket", "/methodology"]) {
    assert.doesNotMatch(await (await fetchRoute(path)).text(), /committee|twelve-team|12-team bracket|138-team/i, path);
  }
});

test("an official in-game status replaces a likelihood badge instead of inventing one", async () => {
  const injury = JSON.parse(readFileSync(new URL("../data/injury-research/current.json", import.meta.url), "utf8"));
  const official = injury.watch.find(
    (row) => row.published_status === "OUT" && row.designation_phase === "in_game" && row.returned_to_game === "did_not_return",
  );
  assert.ok(official, "the published report carries an official in-game OUT that did not return");
  const response = await fetchRoute("/injuries/week-13");
  assert.equal(response.status, 200);
  const html = await response.text();
  const table = html.match(/<table[^>]*aria-labelledby="inj-watch-title"[^>]*>([\s\S]*?)<\/table>/)?.[1] ?? "";
  const row = [...table.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/g)].map((match) => match[0]).find((row) => row.includes(official.player));
  assert.ok(row, `${official.player} watch row renders`);
  const text = row.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  assert.match(text, /Official Week 13 in-game status: OUT · did not return/);
  assert.match(text, new RegExp(official.designation_date));
  // An in-game status describes the remainder of that game, so it carries no
  // practice participation and no forward likelihood. The board grades nothing
  // rather than guessing, and never relabels the scope.
  assert.match(row, /inj-pill--none[^>]*>Not graded/);
  assert.doesNotMatch(row, /inj-pill--(?:likely|q|out)\b/);
  assert.doesNotMatch(text, /remainder of this game/);
});

test("each game's published inactive list is available on the exact matchup", async () => {
  const editorial = JSON.parse(readFileSync(new URL("../data/content-refresh/current-editorial.json", import.meta.url), "utf8"));
  const report = editorial.inactives.at(-1);
  const html = (await (await fetchRoute(`/games/${report.gameId}`)).text()).replaceAll("<!-- -->", "");
  const section = html.match(/<section[^>]+id="inactives"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? "";
  assert.match(section, /Verified game-day inactives/);
  assert.match(section, /Complete team list/);
  const escapeHtml = value => value.replace(/[&"'<>]/g, char => ({
    "&": "&amp;", '"': "&quot;", "'": "&#x27;", "<": "&lt;", ">": "&gt;",
  })[char]);
  assert.ok(section.includes(escapeHtml(report.sources[0])));
  if (report.players.length) assert.ok(section.includes(escapeHtml(report.players[0].name)));
  assert.ok(section.includes(report.checkedAt));
});

test("Week 8 watch never relabels historical in-game OUT as a current designation", async () => {
  const response = await fetchRoute("/injuries/week-13");
  const html = await response.text();
  const watch = html.match(/id="inj-watch-title"[\s\S]*/)?.[0] ?? "";
  assert.doesNotMatch(watch, /Britain Covey|remainder of this game/);
  const archive = JSON.parse(readFileSync(new URL("../data/injury-research/archive/week7-through-2026-10-26.json", import.meta.url), "utf8"));
  const covey = archive.watch.find(row => row.player === "Britain Covey");
  assert.equal(covey.designation_phase, "in_game");
  assert.equal(covey.status_scope, "remainder_of_game");
  assert.equal(covey.designation_week, 7);
});

test("the Week 7 archive keeps the full review date and each later reserve observation", async () => {
  const editorial = JSON.parse(readFileSync(new URL("../data/content-refresh/current-editorial.json", import.meta.url), "utf8"));
  const injury = JSON.parse(readFileSync(new URL("../data/injury-research/current.json", import.meta.url), "utf8"));
  const reinstatement = editorial.reserveStatuses.find(row => row.player === "Montez Sweat");
  assert.ok(reinstatement?.asOf, "the published reserve observation has its own verification date");
  const response = await fetchRoute("/injuries/week-7");
  assert.equal(response.status, 200);
  const text = (await response.text()).replaceAll("<!-- -->", "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  assert.equal(text.match(/Full review as of (\d{4}-\d{2}-\d{2})/)?.[1], injury.as_of);
  assert.ok(text.includes(`Status checked ${reinstatement.asOf}`));
});

test("a formal no-designation record keeps its practice history and the live board never invents a grade", async () => {
  // The Week 13 sweep publishes in-game announcements only, so no pregame
  // clearance exists to render. The record stays in the Week 8 archive, the
  // mapping itself is proven against it in tests/domain.test.ts, and the live
  // board is checked for the same never-guess rule on its own rows.
  const archive = JSON.parse(readFileSync(new URL("../data/injury-research/archive/week8-through-2026-10-28.json", import.meta.url), "utf8"));
  const cleared = archive.watch.find(row => row.published_status === "NO_DESIGNATION" && Object.values(row.practice ?? {}).some(status => status === "LP" || status === "DNP"));
  assert.ok(cleared, "the archived Week 8 report keeps a cleared record with earlier limited/missed participation");
  assert.equal(cleared.designation_week, 8);

  const injury = JSON.parse(readFileSync(new URL("../data/injury-research/current.json", import.meta.url), "utf8"));
  const ungraded = injury.watch.filter(row => row.likelihood == null);
  assert.ok(ungraded.length > 0, "the published report has rows that carry no availability call");
  const response = await fetchRoute("/injuries/week-13");
  assert.equal(response.status, 200);
  const html = await response.text();
  const table = html.match(/<table[^>]*aria-labelledby="inj-watch-title"[^>]*>([\s\S]*?)<\/table>/)?.[1] ?? "";
  const rows = [...table.matchAll(/<tr class="db-data-row">([\s\S]*?)<\/tr>/g)].map(match => match[0]);
  for (const entry of ungraded) {
    const row = rows.find(row => row.includes(entry.player));
    assert.ok(row, `${entry.player} remains on the sourced watch`);
    assert.match(row, /inj-pill--none[^>]*>Not graded/, `${entry.player} must not be graded without a published call`);
  }
});

test("Week 7 archive query renders Week 7 finals before hydration", async () => {
  const html = (await (await fetchRoute("/scores?week=7")).text()).replaceAll("<!-- -->", "");
  assert.match(html, /data-week="7" aria-pressed="true"/);
  assert.match(html, /Week 7\. 14 games shown/);
});

// Miniflare's loopback sets Host to 127.0.0.1:<port>; send the host and scheme
// dukefantasy.com requests carry so the layout resolves the production origin.
const productionHost = { "x-forwarded-host": "dukefantasy.com", "x-forwarded-proto": "https" };

test("metadata stays in the document head for browsers and crawlers", async () => {
  const userAgents = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0 Safari/537.36",
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  ];
  for (const userAgent of userAgents) {
    for (const path of ["/", "/scores", "/teams/kansas-city-chiefs", "/injuries"]) {
      const html = await (await fetchRoute(path, { headers: { ...productionHost, "user-agent": userAgent } })).text();
      const head = html.slice(0, html.indexOf("</head>"));
      assert.match(head, /<title>[^<]+<\/title>/, path);
      assert.match(head, /<meta name="description"/, path);
      assert.match(head, /<link rel="canonical" href="https:\/\/dukefantasy\.com/, path);
    }
  }
});

test("pages render their content inline, not behind a streamed loading fallback", async () => {
  for (const path of ["/", "/scores", "/teams/kansas-city-chiefs", "/injuries"]) {
    const html = await (await fetchRoute(path)).text();
    assert.doesNotMatch(html, /<div hidden id="S:/, path);
    assert.doesNotMatch(html, /class="route-skeleton"/, path);
  }
});

test("unknown paths return 404 with the not-found page", async () => {
  const unknown = [
    "/no-such-page-xyz", "/teams/not-a-team", "/games/999", "/coaches/not-a-coach", "/stadiums/not-a-stadium",
    "/conferences/not-a-conference", "/players/not-a-player", "/api/nope", "/feeds/nope", "/_next/nope",
    "/_vinext/nope", "/signin-with-chatgpt",
  ];
  // Match the rendered heading: every page's RSC payload also carries the
  // not-found boundary's text.
  const notFoundHeading = /<h1>That route is not in the field\.<\/h1>/;
  for (const path of unknown) {
    const response = await fetchRoute(path);
    assert.equal(response.status, 404, path);
    assert.match(await response.text(), notFoundHeading, path);
  }
  assert.doesNotMatch(await (await fetchRoute("/teams/kansas-city-chiefs")).text(), notFoundHeading);
});

test("image endpoints never redirect to another origin", async () => {
  const sources = ["/a/..//evil.example", "%2Fa%2F..%2F%2Fevil.example", "/a/..%5C%5Cevil.example", "/a/%2e%2e//evil.example", "//evil.example"];
  for (const endpoint of ["/_next/image", "/_vinext/image"]) {
    for (const source of sources) {
      const response = await fetchRoute(`${endpoint}?url=${source}&w=640&q=75`, { headers: { ...productionHost, accept: "image/webp,*/*" } });
      const location = response.headers.get("location");
      assert.ok(!location || new URL(location, "https://dukefantasy.com").origin === "https://dukefantasy.com", `${endpoint} ${source} -> ${location}`);
      assert.ok(response.status >= 400 && response.status < 500, `${endpoint} ${source} -> ${response.status}`);
    }
  }
});


test("policy routes render their own content and the app ships no gtag snippet", async () => {
  for (const [path, heading] of [
    ["/cookies", /Cookies and browser storage/],
    ["/contact", /Contact Duke Fantasy/],
    ["/privacy", /Oak and Main Developers LLC/],
    ["/terms", /governed by the laws of the State of California/],
  ]) {
    const response = await fetchRoute(path);
    assert.equal(response.status, 200, path);
    const body = await response.text();
    assert.match(body, heading, path);
    assert.doesNotMatch(body, /googletagmanager\.com\/gtag|gtag\('config'/, path);
  }
  const disclosure = await (await fetchRoute("/affiliate-disclosure")).text();
  assert.match(disclosure, /EconomyBookings/);
  assert.match(disclosure, /Qeeq/);
  assert.doesNotMatch(disclosure, /TRACKED AND EARNING|12.5-14.5%/);
});

test("corroborated matchup facts and discovery render before hydration", async () => {
  const response = await fetchRoute("/games/401873122", { headers: productionHost });
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>Buffalo Bills 40, Green Bay Packers 37 \| Final score · December 13, 2026/);
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)]
    .map(([, value]) => JSON.parse(value));
  const event = schemas.find(schema => schema["@type"] === "SportsEvent");
  assert.ok(event);
  assert.match(event.description, /December 13, 2026.*Buffalo Bills 40, Green Bay Packers 37/);
  assert.match(html, /aria-label="Verified matchup facts"/);
  assert.match(html, /href="https:\/\/www.nfl.com\/games\/bills-at-packers-2026-reg-14"/);
  assert.match((await (await fetchRoute("/scores?week=14", { headers: productionHost })).text()), /<title>NFL Week 14 Scores &amp; Schedule/);
  assert.match((await (await fetchRoute("/sitemap.xml", { headers: productionHost })).text()), /https:\/\/dukefantasy.com\/games\/401873122/);
});

test("the Dec. 14 Jacksonville final remains in its matchup and archive as the ticker rolls forward", async () => {
  const response = await fetchRoute("/games/401873123", { headers: productionHost });
  assert.equal(response.status, 200);
  const html = (await response.text()).replaceAll("<!-- -->", "");
  const score = "Pittsburgh Steelers 9, Jacksonville Jaguars 27";
  const date = "December 14, 2026";
  assert.ok(html.includes(`<title>${score} | Final score · ${date}`));
  assert.ok(html.includes(`<meta name="description" content="NFL Week 14 final on ${date}: ${score}`));
  const facts = html.match(/<section[^>]+aria-label="Verified matchup facts"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(facts?.includes(`${date}: ${score}`));
  assert.match(facts, /https:\/\/www\.nfl\.com\/games\/steelers-at-jaguars-2026-reg-14/);
  const archive = (await (await fetchRoute("/scores?week=14", { headers: productionHost })).text()).replaceAll("<!-- -->", "");
  const recentFinals = currentSnapshot().schedule
    .filter(game => game.status === "final")
    .sort((a, b) => b.date.localeCompare(a.date) ||
      (b.kickoffUtc ?? "").localeCompare(a.kickoffUtc ?? ""))
    .slice(0, 4);
  const isRecent = recentFinals.some(game => game.id === "401873123");
  assert.equal(/href="\/games\/401873123" aria-label="Pittsburgh at Jacksonville, final, 9 to 27"/.test(archive), isRecent);
  const archived = [...archive.matchAll(/<article class="game-card">([\s\S]*?)<\/article>/g)]
    .find(([, row]) => row.includes('href="/games/401873123"'));
  assert.ok(archived, "the historical game remains in the Week 14 archive");
  assert.match(archived[1], /class="status status--final">Final/);
  assert.match(archived[1], /<strong>Pittsburgh<\/strong>[\s\S]*?<b>9<\/b>[\s\S]*?<strong>Jacksonville<\/strong>[\s\S]*?<b>27<\/b>/);
});

test("Jacksonville's dated game-day list and earlier injury report server-render on both surfaces", async () => {
  for (const path of ["/games/401873123", "/injuries/week-14"]) {
    const response = await fetchRoute(path);
    assert.equal(response.status, 200, path);
    const html = (await response.text()).replaceAll("<!-- -->", "");
    const section = html.match(/<section[^>]*id="week14-jacksonville"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(section, path);
    const [gameDay, earlier] = section.split('<time dateTime="2026-12-12">');
    assert.match(gameDay, /<time dateTime="2026-12-14">Dec\. 14<\/time> game-day inactives/);
    assert.deepEqual([...gameDay.matchAll(/<li>(.*?) · <strong>Inactive<\/strong>/g)].map(([, name]) => name),
      ["Parker Washington", "CJ Williams", "Jalen Huskey", "Chris Rodriguez Jr.", "Kaevon Merriweather", "Bryan Thomas Jr.", "Albert Regis"]);
    assert.match(gameDay, /Bhayshul Tuten and J\.K\. Dobbins were active/);
    assert.match(gameDay, /in-and-out-2026-week-14-tuten-active-washington-inactive-for-jaguars-vs-steelers/);
    assert.match(earlier, /Parker Washington · <strong>Out<\/strong>/);
    assert.match(earlier, /Bhayshul Tuten · <strong>Questionable<\/strong>/);
    assert.doesNotMatch(section, /Week 15|in-game injury/);
  }
});


function week16ReportRoutes() {
  return currentSnapshot().season.currentWeek > 16 ? ["/injuries/week-16"] : ["/injuries", "/fantasy-desk"];
}

test("Week 16 team announcements are dated and scoped to their exact games", async () => {
  const rams = (await (await fetchRoute("/games/401873143")).text()).replaceAll("<!-- -->", "");
  const cards = (await (await fetchRoute("/games/401873148")).text()).replaceAll("<!-- -->", "");
  const patriots = (await (await fetchRoute("/games/401873139")).text()).replaceAll("<!-- -->", "");
  const injuries = (await (await fetchRoute(week16ReportRoutes()[0])).text()).replaceAll("<!-- -->", "");
  assert.match(rams, /Davante Adams · Ruled out for Friday’s Seahawks game \(hamstring\)/);
  assert.doesNotMatch(rams, /plan to open his 21-day practice window/);
  assert.doesNotMatch(rams, /Carson Beck · Announced/);
  assert.match(cards, /Carson Beck · Announced as Arizona’s starting quarterback/);
  assert.match(cards, /day-to-day with an abdominal injury/);
  assert.doesNotMatch(cards, /Davante Adams · Ruled out/);
  assert.doesNotMatch(patriots, /id="week16-availability"/);
  assert.match(injuries, /id="week16-availability"/);
  const eagles = (await (await fetchRoute("/games/401873140")).text()).replaceAll("<!-- -->", "");
  assert.match(eagles, /Houston inactives · Jaden Crumedy, Tank Dell/);
  assert.match(eagles, /Byron Young were on injured reserve/);
  assert.ok(eagles.indexOf("Houston inactives") < eagles.indexOf("Tanner McKee · Named"));
  const bills = await (await fetchRoute("/games/401873142")).text();
  assert.match(bills, /Greg Rousseau was active/);
  assert.doesNotMatch(bills, /Houston inactives/);
  const jaguars = await (await fetchRoute("/games/401873154")).text();
  assert.match(jaguars, /Trevor Lawrence cleared concussion protocol/);
  assert.doesNotMatch(jaguars, /Greg Rousseau was active/);
  assert.match(eagles, /Tanner McKee · Named Philadelphia’s starting quarterback/);
  assert.match(eagles, /not the official game-day inactive list/);
  const bears = (await (await fetchRoute("/games/401873141")).text()).replaceAll("<!-- -->", "");
  assert.match(bears, /Josh Jacobs, Packers · No game status; the team says he will be available/);
  assert.match(bears, /Dillon Thieneman, Bears · Questionable \(concussion\)\. Dec\. 22 practice: did not participate/);
  assert.match(bears, /not the official game-day inactive list/);
  assert.doesNotMatch(bears, /Tanner McKee · Named/);
  for (const name of ["Tanner McKee", "Josh Jacobs, Packers", "Davante Adams", "Carson Beck"]) assert.ok(injuries.includes(name), name);
});

test("Christmas Week 16 availability uses final designations and preserves roster distinctions", async () => {
  const routes = ["/games/401873145", "/games/401873146", "/games/401873153", ...week16ReportRoutes()];
  const pages = await Promise.all(routes.map(async route => {
    const html = (await (await fetchRoute(route)).text()).replaceAll("<!-- -->", "");
    return html.match(/<section[^>]*id="week16-availability"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? "";
  }));
  const [colts, falcons, chiefs, ...weeklyPages] = pages;
  for (const section of pages) {
    assert.match(section, /dateTime="2026-12-25"/i);
  }
  assert.match(colts, /Chase Brown, Bengals · Questionable \(ankle\)/);
  assert.match(colts, /Oren Burks, Bengals · Activated from Reserve\/Injured; remains questionable/);
  assert.match(colts, /Kyle Dugger, Bengals · Placed on Reserve\/Injured/);
  assert.match(colts, /Akeem Davis-Gaither, Colts · Activated from Reserve\/Injured.*removed his questionable designation/);
  assert.doesNotMatch(colts, /Bijan Robinson · Out/);
  assert.match(falcons, /Bijan Robinson · Out \(knee\)/);
  assert.match(falcons, /Drake London · Out \(concussion\)/);
  assert.doesNotMatch(falcons, /Chase Brown, Bengals/);
  for (const name of ["Mike Evans", "Deebo Samuel Sr.", "Dominick Puni", "Deommodore Lenoir"]) {
    assert.ok(chiefs.includes(name + " · Out"), name);
  }
  assert.match(chiefs, /Isaac Guerendo · Questionable.*must be activated/);
  assert.match(chiefs, /Dre Greenlaw · Questionable/);
  for (const section of weeklyPages) {
    assert.match(section, /Bijan Robinson · Out/);
    assert.match(section, /Chase Brown, Bengals · Questionable/);
    assert.match(section, /Mike Evans · Out/);
  }
});

test("Week 16 shows the league's Monday simulcast and pregame clinching scenarios", async () => {
  const lions = await (await fetchRoute("/games/401873155")).text();
  assert.match(lions, /ESPN\/ABC/);
  const broncos = await (await fetchRoute("/games/401873142")).text();
  // The scenarios are pregame only, so they leave the page once the game starts.
  const scheduled = currentSnapshot().schedule.find(game => game.id === "401873142").status === "scheduled";
  assert.equal(/id="week16-stakes-title"/.test(broncos), scheduled);
  assert.doesNotMatch(await (await fetchRoute("/games/401873141")).text(), /id="week16-stakes-title"/);
});

test("Week 16 Saturday finals, game-day inactives and later injury designations render on their own routes", async () => {
  const routes = ["/games/401873145", "/games/401873147", "/games/401873153", ...week16ReportRoutes()];
  const [bengals, commanders, chiefs, ...weeklyPages] = await Promise.all(routes.map(async route => {
    return (await (await fetchRoute(route)).text()).replaceAll("<!-- -->", "");
  }));
  assert.match(bengals, /Samaje Perine totaled 166 scrimmage yards and two touchdowns/);
  assert.match(bengals, /Chase Brown — inactive/);
  assert.match(commanders, /Jayden Daniels completed 13 of 19 passes for 218 yards/);
  assert.match(commanders, /Carson Wentz — emergency third QB/);
  assert.doesNotMatch(commanders, /Minnesota clinched/);
  for (const page of [chiefs, ...weeklyPages]) {
    assert.match(page, /Isaac Guerendo · Downgraded to out/);
    assert.match(page, /Dre Greenlaw · Questionable/);
  }
  for (const page of weeklyPages) {
    assert.match(page, /Ikem Ekwonu, Panthers · Activated from Reserve\/PUP.*remains questionable/);
    assert.match(page, /Amon-Ra St\. Brown, Lions · Questionable/);
  }
});

test("Week 16 Sunday finals, selected box scores, actual clinches and the dated Sunday archive", async () => {
  const week = currentSnapshot().schedule.filter(game => game.week === 16);
  for (const [id, away, home] of [["401873144",16,6],["401873146",26,9],["401873148",16,41],["401873149",20,23],["401873150",22,20],["401873151",0,34],["401873152",10,16],["401873153",9,20],["401873154",30,24]]) {
    const game = week.find(g => g.id === id);
    assert.deepEqual([game.status, game.awayScore, game.homeScore], ["final", away, home]);
    const html = (await (await fetchRoute("/games/" + id)).text()).replaceAll("<!-- -->", "");
    assert.match(html, /status--final/);
  }
  const sundayArchive = JSON.parse(readFileSync(new URL("../data/content-refresh/2026-12-28/snapshot.json", import.meta.url), "utf8"));
  const archivedMonday = sundayArchive.schedule.find(game => game.id === "401873155");
  assert.deepEqual([archivedMonday.status, archivedMonday.awayScore, archivedMonday.homeScore], ["scheduled", null, null]);
  if (currentSnapshot().compiledAt === sundayArchive.compiledAt) {
    const monday = week.find(game => game.id === "401873155");
    assert.deepEqual([monday.status, monday.awayScore, monday.homeScore], ["scheduled", null, null]);
  }
  const routes = ["/games/401873144","/games/401873151","/games/401873153","/games/401873154","/games/401873155",week16ReportRoutes().at(-1)];
  const [car,den,kc,jax,det,desk] = await Promise.all(routes.map(async route => (await (await fetchRoute(route)).text()).replaceAll("<!-- -->", "")));
  assert.match(car, /lost two fumbles/);
  assert.match(car, /15\.7 non-PPR, 16\.7 half-PPR or 17\.7 full-PPR/);
  assert.match(car, /Will Howard started Week 16/);
  assert.match(car, /plans to start Allar against Tennessee in Week 17/);
  assert.match(den, /Denver clinched a playoff berth/);
  assert.doesNotMatch(den, /Denver clinched the AFC West/);
  assert.match(kc, /did not clinch the NFC’s No\. 1 seed/);
  assert.match(jax, /made all three field goals/);
  assert.match(jax, /already clinched the AFC South in Week 15/);
  assert.match(det, /Detroit clinched a playoff berth/);
  assert.match(det, /Amon-Ra St\. Brown, Lions · Questionable/);
  assert.match(desk, /Trevor Lawrence returned and played against Dallas/);
});

test("Week 16 Monday final, scoreboard counts and both official inactive lists are archived", async () => {
  const week = currentSnapshot().schedule.filter(game => game.week === 16);
  const monday = week.find(game => game.id === "401873155");
  assert.deepEqual([monday.status, monday.awayScore, monday.homeScore], ["final", 10, 17]);
  assert.equal(week.filter(game => game.status === "final").length, 16);
  const board = (await (await fetchRoute("/scores?week=16")).text()).replaceAll("<!-- -->", "");
  assert.match(board, /<span>16<\/span><small>FINAL<\/small>/);
  assert.match(board, /<span>0<\/span><small>SCHEDULED<\/small>/);
  const game = (await (await fetchRoute("/games/401873155")).text()).replaceAll("<!-- -->", "");
  assert.match(game, /status--final/);
  assert.match(game, /Jahmyr Gibbs carried 25 times for 94 yards and a rushing touchdown/);
  assert.match(game, /four passes for 10 yards and a receiving touchdown, and lost one fumble/);
  assert.match(game, /Amon-Ra St\. Brown caught five passes for 104 yards/);
  assert.match(game, /Jameis Winston finished the game/);
  assert.match(game, /Both division titles remained open/);
  assert.match(game, /first 2027 Pro Bowl selection/);
  const archive = (await (await fetchRoute("/injuries/week-16")).text()).replaceAll("<!-- -->", "");
  for (const page of [game, archive]) {
    const lists = page.match(/<section[^>]*id="inactives"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? "";
    for (const player of ["Paulson Adebo", "Deonte Banks", "J.C. Davis", "Thomas Fidone II", "Darnell Mooney", "Jon Runyan Jr.", "Dominic Zvada", "Keith Abney II", "Devin Cochran", "Blake Miller", "Isiah Pacheco", "Ennis Rakestraw Jr.", "Isaac TeSlaa", "Tyrus Wheat"]) {
      assert.ok(lists.includes(`${player} — inactive`), player);
    }
  }
});

test("Week 17 schedule and dated health notices keep pending statuses distinct", async () => {
  const week = currentSnapshot().schedule.filter(game => game.week === 17);
  for (const [id, kickoff, network] of [["401873156", "2027-01-01T01:15Z", "Prime Video"], ["401873160", "2027-01-02T21:30Z", "NBC"], ["401873158", "2027-01-03T01:00Z", "Peacock"], ["401873169", "2027-01-03T21:25Z", "FOX"], ["401873157", "2027-01-04T01:20Z", "NBC"]]) {
    const game = week.find(row => row.id === id);
    assert.equal(Date.parse(game.kickoffUtc), Date.parse(kickoff));
    assert.equal(game.broadcast.toLowerCase(), network.toLowerCase());
  }
  const current = currentSnapshot().season.currentWeek === 17;
  const injuries = (await (await fetchRoute(current ? "/injuries" : "/injuries/week-17")).text()).replaceAll("<!-- -->", "");
  assert.match(injuries, /head coach Jesse Minter confirmed|Head coach Jesse Minter confirmed/);
  assert.match(injuries, /will not practice this week/);
  assert.match(injuries, /Smith remains the starter if healthy/);
  assert.match(injuries, /Lamb entered concussion protocol/);
  assert.match(injuries, /No diagnosis or Week 17 starter change had been confirmed/);
  if (current) {
    assert.doesNotMatch(injuries, /id="week16-availability"/);
    const desk = (await (await fetchRoute("/fantasy-desk")).text()).replaceAll("<!-- -->", "");
    assert.match(desk, /Week 17 opens Thursday, Dec\. 31 at 5:15 p\.m\. PT/);
    assert.match(desk, /<section[^>]*id="week-17-lineup-planning"[^>]*aria-label="Week 17 lineup planning"/);
    assert.equal((desk.match(/id="week-17-lineup-planning"/g) ?? []).length, 1);
    assert.match(desk, /id="week-17-viewing-and-roster-locks"/);
    assert.doesNotMatch(desk, /id="week16-availability"/);
  }
  const unrelated = await (await fetchRoute("/games/401873158")).text();
  assert.doesNotMatch(unrelated, /id="week17-availability"/);
});

test("team pages carry NFL content only, and every sitemap page has its own title and description", async () => {
  const sitemap = await (await fetchRoute("/sitemap.xml")).text();
  const paths = [...sitemap.matchAll(/<loc>https:\/\/[^/<]+([^<]*)<\/loc>/g)].map((match) => match[1] || "/");
  assert.ok(paths.length > 200);
  const extra = ["/teams", "/conferences", "/about", "/methodology", "/corrections", "/newsletter", "/privacy", "/cookies", "/terms", "/contact", "/affiliate-disclosure", "/responsible-gaming"];
  const titles = new Map();
  const descriptions = new Map();
  const repeats = [];
  for (const path of new Set([...paths, ...extra])) {
    const html = await (await fetchRoute(path)).text();
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    assert.ok(title && description, path);
    if (titles.has(title)) repeats.push(`${path} repeats the title of ${titles.get(title)}: ${title}`);
    if (descriptions.has(description)) repeats.push(`${path} repeats the description of ${descriptions.get(description)}`);
    titles.set(title, path);
    descriptions.set(description, path);
    if (path.startsWith("/teams/")) {
      const main = html.slice(html.indexOf('<main id="main-content"'), html.indexOf("</main>"));
      assert.doesNotMatch(main, /AP rank|SP\+|FPI|portal|Saturday|stadium capacity|>Not published/i, path);
      assert.match(main, /Week 18/i, path);
    }
  }
  assert.deepEqual(repeats, []);
});

test("a missing page asks search engines for one thing", async () => {
  const html = await (await fetchRoute("/teams/not-a-team")).text();
  const robots = [...html.matchAll(/<meta name="(?:robots|googlebot)" content="([^"]*)"/g)].map((match) => match[1]);
  assert.ok(robots.length > 0);
  assert.ok(robots.every((content) => content.startsWith("noindex")), robots.join(" | "));
  const home = await (await fetchRoute("/")).text();
  assert.match(home, /<meta name="robots" content="index, follow"/);
  assert.match(await (await fetchRoute("/teams/buffalo-bills")).text(), /<meta name="robots" content="index, follow"/);
});
