import { test } from "node:test";
import assert from "node:assert/strict";
import { GET as scoreboard } from "../app/api/nfl-scoreboard/route.ts";
import { GET as injuries } from "../app/api/injuries/route.ts";

test("both supplemental endpoints deny before fetch on every retry", async t => {
  const network = t.mock.method(globalThis, "fetch", () => assert.fail("unexpected provider request"));
  for (const [route, field] of [[scoreboard,"events"],[injuries,"entries"]]) {
    for (let i = 0; i < 2; i++) {
      const r = await route();
      assert.equal(r.status, 503);
      assert.match(r.headers.get("cache-control"), /no-store/);
      assert.equal(r.headers.get("cdn-cache-control"), "no-store");
      const data = await r.json();
      assert.equal(data.status,"unavailable");
      assert.equal(data.source,"none");
      assert.deepEqual(data[field], []);
      assert.doesNotMatch(JSON.stringify(data), /strBadge|strLogo|strThumb|https?:/);
    }
  }
  assert.equal(network.mock.callCount(), 0);
});

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { materializeVerifiedSnapshot } from "./verified-snapshot.mjs";
test("unverified evidence cannot become a public edition or trigger refreshes", () => {
  assert.throws(()=>materializeVerifiedSnapshot(null), /Item 103: mixed NFL edition unavailable/);
  for (const name of ["verify-nfl-dataset.mjs","refresh-logos.mjs"]) {
    const script=fileURLToPath(new URL(name,import.meta.url));
    const result=spawnSync(process.execPath,["--input-type=module","-e",
      "globalThis.fetch=()=>process.exit(70);await import("+JSON.stringify(new URL(name,import.meta.url).href)+")","--",script,"--force"],{encoding:"utf8"});
    assert.equal(result.status,69,result.stderr);
    assert.match(result.stderr,/unavailable/);
  }
  for(const name of ["broadcast/use-live-scoreboard.ts","live-injury-board.tsx"]){
    const code=readFileSync(new URL("../components/"+name,import.meta.url),"utf8");
    assert.doesNotMatch(code,/createLiveScoreboardStore|fetch\(|ESPN_PAGE/);
  }
});

test("mixed edition CLIs refuse live, pinned, scheduled and game-day paths before any source or file input", () => {
  for (const [name, ...args] of [
    ["build-nfl-dataset.mjs"], ["build-nfl-dataset.mjs", "--live"],
    ["refresh-weekly-edition.mjs", "--week="],
    ["refresh-weekly-edition.mjs", "--week=17", "--dry-run"],
    ["refresh-weekly-edition.mjs", "--week=17", "--game-day-review", "--inactives-file=does-not-exist.json"],
  ]) {
    const url = new URL(name,import.meta.url);
    const code = "globalThis.fetch=()=>process.exit(70);await import(" + JSON.stringify(url.href) + ")";
    const result = spawnSync(process.execPath,["--input-type=module","-e",code,"--",fileURLToPath(url),...args],{encoding:"utf8"});
    assert.equal(result.status,69,result.stderr);
    assert.match(result.stderr,/edition refresh unavailable/);
  }
});

import { existsSync, readdirSync } from "node:fs";
import { requirePublishableEdition } from "./verified-snapshot.mjs";

test("the runtime import cannot expose the retained edition, even without prebuild", async () => {
  await assert.rejects(import("../lib/nfl-generated.ts"), /Item 103: mixed NFL edition unavailable/);
  assert.throws(requirePublishableEdition, /Item 103: mixed NFL edition unavailable/);
  const vite = readFileSync(new URL("../vite.config.ts",import.meta.url),"utf8");
  assert.match(vite, /requirePublishableEdition\(\);[\s\S]+vinext\(\)/);
});

test("retained logos and the previous edition cannot enter a public asset tree", () => {
  const held = new URL("../data/rights-hold/",import.meta.url);
  const names = readdirSync(new URL("logos/",held));
  assert.equal(names.length,170);
  const source = readFileSync(new URL("nfl-history.ts",held),"utf8");
  const history = JSON.parse(source.split("export default ")[1].trim().replace(/;$/, ""));
  const college = JSON.parse(readFileSync(new URL("logo-sources.json",import.meta.url),"utf8"));
  const slugs = [...Object.keys(college).filter(k=>k!=="#"),...history.teams.map(team=>team.slug)];
  assert.deepEqual(names.sort(), slugs.map(slug=>slug+".png").sort());
  for (const tree of ["public","dist/client","dist-aeo"]) {
    for(const path of ["logos","data/rights-hold","nfl-history.ts"]) {
      assert.equal(existsSync(new URL("../"+tree+"/"+path,import.meta.url)),false,tree+"/"+path);
    }
  }
});

test("the direct Wrangler deploy path rejects a retained pre-hold dist", () => {
  const cfg = JSON.parse(readFileSync(new URL("../wrangler.deploy.jsonc", import.meta.url), "utf8"));
  assert.equal(cfg.build.command,"node scripts/check-edition-rights.mjs");
  const result=spawnSync(process.execPath,[fileURLToPath(new URL("check-edition-rights.mjs",import.meta.url))],{encoding:"utf8"});
  assert.equal(result.status,1);
  assert.match(result.stderr,/Item 103: mixed NFL edition unavailable/);
});
