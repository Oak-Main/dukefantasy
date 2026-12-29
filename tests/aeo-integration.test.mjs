import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test, { after } from "node:test";
import { fileURLToPath } from "node:url";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";

const deployConfig = JSON.parse(
  readFileSync(new URL("../wrangler.deploy.jsonc", import.meta.url), "utf8"),
);
const compatibilityDate = deployConfig.compatibility_date;
const compatibilityFlags = deployConfig.compatibility_flags ?? [];
const modulesRoot = fileURLToPath(new URL("../dist/server", import.meta.url));
const scripts = readdirSync(modulesRoot, { recursive: true }).filter(
  (entry) => /\.m?js$/.test(String(entry)) && entry !== "index.js",
);

const packaged = new Map([
  ["/_aeo_kv/release/llms.txt", "# Duke Fantasy\n\n- [Home](https://dukefantasy.com/index.md)\n"],
  ["/_aeo_kv/release/index.md", '---\ntitle: "Duke Fantasy"\ncanonical_url: "https://dukefantasy.com/"\n---\n# Duke Fantasy\n'],
  ["/_aeo_kv/release/fantasy-desk.md", '---\ntitle: "Duke Fantasy Desk"\n---\n# Duke Fantasy Desk\n'],
  ["/_aeo_kv/release/methodology.md", "# Methodology\n"],
  ["/_aeo_kv/dfs.md", "STALE unversioned asset"],
]);
const runtime = new Miniflare(
  convertV4MiniflareOptions({
    modulesRoot,
    modules: ["index.js", ...scripts].map((entry) => ({
      type: "ESModule",
      path: join(modulesRoot, String(entry)),
    })),
    compatibilityDate,
    compatibilityFlags,
    bindings: { AEO_RELEASE_MIRRORS: "true" },
    kvNamespaces: ["AEO_MD_KV"],
    outboundService: () =>
      new Response("Outbound requests are disabled in AEO integration tests", { status: 503 }),
    serviceBindings: {
      ASSETS: (request) => {
        const path = new URL(request.url).pathname;
        if (packaged.has(path)) {
          return new Response(packaged.get(path), {
            status: 200,
            headers: { "Content-Type": "text/markdown; charset=utf-8" },
          });
        }
        return new Response("Not found", { status: 404 });
      },
    },
  }),
);

after(() => runtime.dispose());

async function seedKv() {
  const kv = await runtime.getKVNamespace("AEO_MD_KV");
  for (const name of ["llms.txt","index.md","fantasy-desk.md","methodology.md","dfs.md","old.md"]) {
    await kv.put("dukefantasy.com/" + name, "STALE");
    await kv.put("dukefantasy.com/aeo/" + name, "STALE");
  }
}

async function fetchWorker(path, init = {}) {
  const headers = new Headers(init.headers ?? {});
  headers.set("x-forwarded-host", "dukefantasy.com");
  headers.set("x-forwarded-proto", "https");
  const request = new Request(`http://localhost${path}`, {
    ...init,
    headers,
    redirect: "manual",
  });
  return runtime.dispatchFetch(request.url, request);
}

test("compiled dukefantasy Worker serves /llms.txt, /*.md, /aeo/*.md, Accept negotiation, release assets, and strict 405 zero-telemetry", async () => {
  await seedKv();

  const llms = await fetchWorker("/llms.txt");
  assert.equal(llms.status, 200);
  assert.equal(llms.headers.get("content-type"), "text/markdown; charset=utf-8");
  assert.equal(llms.headers.get("x-robots-tag"), "noindex");
  assert.equal(llms.headers.get("x-content-type-options"), "nosniff");
  assert.equal(llms.headers.get("vary"), "Accept");
  assert.match(await llms.text(), /# Duke Fantasy/);

  const headMd = await fetchWorker("/index.md", { method: "HEAD" });
  assert.equal(headMd.status, 200);
  assert.equal(headMd.headers.get("x-robots-tag"), "noindex");
  assert.equal(await headMd.text(), "");

  const aliasMd = await fetchWorker("/aeo/fantasy-desk.md");
  assert.equal(aliasMd.status, 200);
  assert.match(await aliasMd.text(), /Duke Fantasy Desk/);

  const negotiated = await fetchWorker("/", {
    headers: { accept: "text/markdown" },
  });
  assert.equal(negotiated.status, 200);
  assert.equal(negotiated.headers.get("content-type"), "text/markdown; charset=utf-8");
  assert.equal(negotiated.headers.get("x-robots-tag"), "noindex");
  assert.match(await negotiated.text(), /canonical_url: "https:\/\/dukefantasy\.com\/"/);

  // Explicit quality q=0 rejection must return HTML, not Markdown
  const rejectedMd = await fetchWorker("/", {
    headers: { accept: "text/html, text/markdown;q=0" },
  });
  assert.equal(rejectedMd.status, 200);
  assert.match(rejectedMd.headers.get("content-type") ?? "", /^text\/html\b/i);
  assert.match(rejectedMd.headers.get("vary") ?? "", /\bAccept\b/i);
  assert.match(await rejectedMd.text(), /id="duke-fantasy-home"/);

  const methodology = await fetchWorker("/methodology.md");
  assert.equal(methodology.status, 200);
  assert.equal(methodology.headers.get("content-type"), "text/markdown; charset=utf-8");
  assert.equal(methodology.headers.get("x-robots-tag"), "noindex");
  assert.match(await methodology.text(), /# Methodology/);

  for (const path of ["/dfs.md","/aeo/dfs.md","/dfs","/old.md","/aeo/old.md"]) {
    const miss = await fetchWorker(path,{headers:{accept:"text/markdown"}});
    assert.equal(miss.status,path.endsWith("old.md") ? 404 : 503);
    assert.doesNotMatch(await miss.text(), /STALE/);
  }

  // Strict Zero-Telemetry Mode: /_aeo/attribution returns HTTP 405
  const attribution = await fetchWorker("/_aeo/attribution", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ source: "perplexity", page_path: "/" }),
  });
  assert.equal(attribution.status, 405);
  assert.equal(attribution.headers.get("x-robots-tag"), "noindex");
  assert.equal(attribution.headers.get("cache-control"), "no-store");
});

test("compiled HTML pages expose Link alternate Markdown on mirrored routes only, CITABLE landmarks, synchronized JSON-LD, and safe WebMCP", async () => {
  for (const [route, expectedLink, articleId] of [
    ["/", "https://dukefantasy.com/index.md", "duke-fantasy-home"],
    ["/fantasy-desk", "https://dukefantasy.com/fantasy-desk.md", "duke-fantasy-desk"],
    ["/dfs", "https://dukefantasy.com/dfs.md", "duke-fantasy-dfs-ledger"],
    ["/methodology", "https://dukefantasy.com/methodology.md", "duke-fantasy-methodology"],
    ["/data-sources", "https://dukefantasy.com/data-sources.md", "duke-fantasy-data-sources"],
    ["/about", "https://dukefantasy.com/about.md", "duke-fantasy-about"],
  ]) {
    const res = await fetchWorker(route, { headers: { accept: "text/html" } });
    assert.equal(res.status, 200, route);
    assert.ok(
      (res.headers.get("link") ?? "").includes(
        `<${expectedLink}>; rel="alternate"; type="text/markdown"`,
      ),
      `${route}: unexpected Link header ${res.headers.get("link")}`,
    );
    assert.match(res.headers.get("vary") ?? "", /\bAccept\b/i, route);
    const html = await res.text();
    assert.match(html, new RegExp(`<article id="${articleId}"`), route);
    const expectedDate = route === "/" || route === "/fantasy-desk" ? "2026-12-29" : "2026-12-22";
    assert.match(html, new RegExp("Last updated:\\s*" + expectedDate), route);
    assert.match(html, /class="aeo-bluf"/, route);
    assert.match(html, /aria-label="Key facts"/, route);
    assert.doesNotMatch(html, /toolautosubmit/i, route);
    assert.doesNotMatch(html, /googletagmanager\.com\/gtag|gtag\('config'/i, route);
    const ldBlocks = [
      ...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
    ].map((match) => JSON.parse(match[1]));
    assert.ok(ldBlocks.length >= 2, `${route} should include global graph + FAQPage JSON-LD`);
    assert.ok(
      ldBlocks.some((doc) => doc["@type"] === "FAQPage"),
      `${route} missing FAQPage JSON-LD`,
    );
  }

  // Homepage includes required NFL scoring comparison table & conditional hook
  const homeHtml = await (await fetchWorker("/", { headers: { accept: "text/html" } })).text();
  assert.match(homeHtml, /id="nfl-fantasy-scoring-formats-compared"/);
  assert.match(homeHtml, /id="when-to-use-duke-fantasy"/);
  assert.match(homeHtml, /Full PPR \(1\.0 pt\/reception\)/);
  assert.match(homeHtml, /Half-PPR \(0\.5 pt\/reception\)/);
  assert.match(homeHtml, /Standard \/ Non-PPR \(0 pt\/reception\)/);
  assert.match(homeHtml, /4-Pt vs 6-Pt Passing TD/);
  assert.match(homeHtml, /TE-Premium \(1\.5 pt\/reception\)/);
  assert.match(homeHtml, /Oak and Main Developers LLC/);

  // Public non-PII lookup form exposes WebMCP without toolautosubmit; newsletter/corrections have zero WebMCP
  const searchHtml = await (
    await fetchWorker("/search", { headers: { accept: "text/html" } })
  ).text();
  assert.match(searchHtml, /toolname="search_duke_fantasy_nfl"/);
  assert.doesNotMatch(searchHtml, /toolautosubmit/i);

  for (const noWebMcpRoute of ["/newsletter", "/corrections"]) {
    const html = await (
      await fetchWorker(noWebMcpRoute, { headers: { accept: "text/html" } })
    ).text();
    assert.doesNotMatch(html, /toolname=|toolautosubmit/i, noWebMcpRoute);
  }

  // Non-mirrored route must not advertise a nonexistent alternate .md Link header
  const scoresRes = await fetchWorker("/scores", { headers: { accept: "text/html" } });
  assert.equal(scoresRes.status, 200);
  assert.doesNotMatch(scoresRes.headers.get("link") ?? "", /type="text\/markdown"/i);
  assert.match(scoresRes.headers.get("vary") ?? "", /\bAccept\b/i);
});
