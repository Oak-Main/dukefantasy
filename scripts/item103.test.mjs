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
