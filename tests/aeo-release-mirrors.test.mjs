import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test, { after } from "node:test";
import { fileURLToPath } from "node:url";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { expectedMirrors, sha256 } from "../scripts/pack-release-mirrors.mjs";
const config = JSON.parse(readFileSync(new URL("../wrangler.deploy.jsonc", import.meta.url), "utf8"));
assert.equal(config.vars.AEO_RELEASE_MIRRORS, undefined, "unpackaged manual deployments retain the legacy path");
assert.ok(config.assets.run_worker_first.includes("/_aeo_kv/*"));
assert.ok(config.assets.run_worker_first.includes("/llms.txt"), "the root static llms.txt must not shadow the release-bound Worker response");
const modulesRoot = fileURLToPath(new URL("../dist/server", import.meta.url));
const assets = fileURLToPath(new URL("../dist/client/_aeo_kv/release/", import.meta.url));
const scripts = readdirSync(modulesRoot, { recursive: true }).filter(entry => /\.m?js$/.test(String(entry)) && entry !== "index.js");
let missing = null;
const runtime = new Miniflare(convertV4MiniflareOptions({
  modulesRoot, modules: ["index.js", ...scripts].map(entry => ({ type: "ESModule", path: join(modulesRoot, String(entry)) })),
  compatibilityDate: config.compatibility_date, compatibilityFlags: config.compatibility_flags,
  bindings: { AEO_RELEASE_MIRRORS: "true" }, kvNamespaces: ["AEO_MD_KV"],
  outboundService: () => new Response("Disabled", { status: 503 }),
  serviceBindings: { ASSETS: request => {
    const path = new URL(request.url).pathname;
    const prefix = "/_aeo_kv/release/";
    if (!path.startsWith(prefix) || path.slice(prefix.length) === missing) return new Response("Missing", { status: 404 });
    const name = path.slice(prefix.length);
    if (!/^[a-z-]+\.(md|txt)$/.test(name)) return new Response("Missing", { status: 404 });
    return new Response(readFileSync(join(assets, name)), { headers: { "content-type": "text/plain; charset=utf-8" } });
  } },
}));
after(() => runtime.dispose());
const request = (path, init = {}) => runtime.dispatchFetch("http://localhost" + path, { ...init, headers: { "x-forwarded-host": "dukefantasy.com", ...init.headers } });
test("release-bound canonical, alias, negotiation and HEAD mirror bytes override stale KV", async () => {
  const kv = await runtime.getKVNamespace("AEO_MD_KV");
  for (const {name} of expectedMirrors()) {
    await kv.put("dukefantasy.com/" + name, "STALE");
    if (name !== "llms.txt") await kv.put("dukefantasy.com/aeo/" + name, "STALE");
  }
  for (const {name, sha256: hash} of expectedMirrors()) {
    const paths = name === "llms.txt" ? [["/llms.txt", {}]] : [
      ["/" + name, {}], ["/aeo/" + name, {}],
      [name === "index.md" ? "/" : "/" + name.slice(0,-3), { headers: { Accept: "text/markdown" } }],
    ];
    for (const [path, init] of paths) {
      const res = await request(path, init);
      assert.equal(res.status, 200, path);
      assert.match(res.headers.get("content-type") || "", /^text\/markdown\b/i, path);
      assert.equal(res.headers.get("x-robots-tag"), "noindex", path);
      assert.equal(sha256(Buffer.from(await res.arrayBuffer())), hash, path);
    }
    const head = await request("/" + name, { method: "HEAD" });
    assert.equal(head.status, 200); assert.equal(await head.text(), "");
  }
  const internal = await request("/_aeo_kv/release/index.md");
  assert.equal(internal.status, 404); assert.equal(internal.headers.get("x-robots-tag"), "noindex");
  const homeResponse = await request("/index.md");
  for (const header of ["x-content-version", "x-content-revision", "x-source-revision"]) {
    const expected = homeResponse.headers.get(header);
    assert.ok(expected, header);
    assert.equal(internal.headers.get(header), expected, header);
  }
  const homeMarkdown = await homeResponse.text();
  assert.match(homeMarkdown, /Detroit defeated the New York Giants 17–10/);
  assert.ok(homeMarkdown.includes("[Week 16 score archive](https://dukefantasy.com/scores?week=16)"));
  const editorial = JSON.parse(readFileSync(new URL("../data/content-refresh/current-editorial.json", import.meta.url), "utf8"));
  if (editorial.week === 17) {
    const deskMarkdown = await (await request("/fantasy-desk.md")).text();
    assert.match(deskMarkdown, /December 31, with Baltimore at Cincinnati at 5:15 p\.m\. PT/);
    assert.ok(deskMarkdown.includes("[NFL finalized Week 17 schedule](https://www.nfl.com/news/week-17-schedule-change)"));
  }
  missing = "index.md";
  try {
    for (const [path, init] of [["/index.md", {}], ["/aeo/index.md", {}], ["/", { headers: { Accept: "text/markdown" } }]]) {
      const res = await request(path, init); assert.equal(res.status, 503, path); assert.notEqual(await res.text(), "STALE");
    }
  } finally { missing = null; }
});
