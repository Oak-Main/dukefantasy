import assert from "node:assert/strict";
import test from "node:test";
import { fetchReleaseResponse } from "../scripts/release-response.mjs";

const sourceCommit = "a".repeat(40);
const response = (version, revision, status = 200, build = sourceCommit) => new Response("body", { status, headers: { "x-content-version": version, "x-content-revision": revision, "x-source-revision": build } });
const expected = { sourceCommit, version: "2026-10-23", revision: "checked-candidate", delayMs: 0, wait: async () => {} };

test("release retries reject an excessive or invalid request count before any fetch", async () => {
  let calls = 0;
  for (const attempts of [17, 0, -1, 1.5, Number.NaN, Infinity, "16"]) {
    await assert.rejects(fetchReleaseResponse("https://example.com/", { ...expected, attempts, request: async () => { calls++; return response(expected.version, expected.revision); } }), RangeError);
  }
  assert.equal(calls, 0);
});

test("release smoke waits for the exact revision after an older route response", async () => {
  const older = response("2026-10-22", "old"), current = response(expected.version, expected.revision);
  let calls = 0, waits = 0;
  const result = await fetchReleaseResponse("https://example.com/scores", { ...expected, request: async () => ++calls === 1 ? older : current, wait: async () => { waits++; } });
  assert.equal(result, current);
  assert.equal(calls, 2);
  assert.equal(waits, 1);
  assert.equal(older.body.locked, false);
  assert.equal(older.bodyUsed, true);
});

test("a previous publication on the same day never passes the bounded gate", async () => {
  let calls = 0;
  await assert.rejects(fetchReleaseResponse("https://example.com/scores", { ...expected, attempts: 3, request: async () => { calls++; return response(expected.version, "different-content"); } }), /did not converge after 3 requests/);
  assert.equal(calls, 3);
});

test("matching revision with the wrong source date does not pass", async () => {
  await assert.rejects(fetchReleaseResponse("https://example.com/", { ...expected, attempts: 1, request: async () => response("2026-10-22", expected.revision) }), /did not converge/);
});

test("HTTP errors are returned immediately for the existing smoke assertion", async () => {
  let calls = 0;
  const result = await fetchReleaseResponse("https://example.com/", { ...expected, request: async () => { calls++; return response(null, null, 503); } });
  assert.equal(result.status, 503);
  assert.equal(calls, 1);
});

test("transport failure is not hidden by revision retries", async () => {
  let calls = 0;
  await assert.rejects(fetchReleaseResponse("https://example.com/", { ...expected, request: async () => { calls++; throw new Error("network unavailable"); } }), /network unavailable/);
  assert.equal(calls, 1);
});

test("an unchanged dataset waits for the new code to reach the edge", async () => {
  const previous = response(expected.version, expected.revision, 200, "b".repeat(40));
  const current = response(expected.version, expected.revision);
  let calls = 0, waits = 0;
  const result = await fetchReleaseResponse("https://example.com/", {
    ...expected, attempts: 2,
    request: async () => ++calls === 1 ? previous : current,
    wait: async () => { waits++; },
  });
  assert.equal(result, current);
  assert.equal(previous.bodyUsed, true);
  assert.equal(calls, 2);
  assert.equal(waits, 1);
});

test("stale or absent build headers cannot pass on the final attempt", async () => {
  for (const missing of [false, true]) {
    let calls = 0;
    await assert.rejects(fetchReleaseResponse("https://example.com/", {
      ...expected, attempts: 2,
      request: async () => {
        calls++;
        const old = response(expected.version, expected.revision, 200, "c".repeat(40));
        if (missing) old.headers.delete("x-source-revision");
        return old;
      },
    }), /did not converge after 2 requests/);
    assert.equal(calls, 2);
  }
});

test("the hidden 404 waits for the reviewed build after a stale edge response", async () => {
  const stale = response(expected.version, expected.revision, 404, "b".repeat(40));
  const current = response(expected.version, expected.revision, 404);
  stale.headers.set("x-robots-tag", "noindex");
  current.headers.set("x-robots-tag", "noindex");
  let calls = 0;
  const waits = [];
  const result = await fetchReleaseResponse("https://example.com/_aeo_kv/release/index.md", {
    ...expected, expectedStatus: 404, attempts: 2, delayMs: 6_000,
    request: async () => ++calls === 1 ? stale : current,
    wait: async ms => { waits.push(ms); },
  });
  assert.equal(result, current);
  assert.equal(result.headers.get("x-robots-tag"), "noindex");
  assert.equal(stale.bodyUsed, true);
  assert.equal(calls, 2);
  assert.deepEqual(waits, [6_000]);
});

test("the hidden 404 rejects a persistent stale or missing release header", async () => {
  const mismatches = [
    ["x-source-revision", "b".repeat(40)],
    ["x-source-revision", null],
    ["x-content-version", "2026-10-22"],
    ["x-content-revision", "old-publication"],
  ];
  for (const [header, value] of mismatches) {
    let calls = 0;
    await assert.rejects(fetchReleaseResponse("https://example.com/_aeo_kv/release/index.md", {
      ...expected, expectedStatus: 404, attempts: 2,
      request: async () => {
        calls++;
        const hidden = response(expected.version, expected.revision, 404);
        hidden.headers.set("x-robots-tag", "noindex");
        if (value === null) hidden.headers.delete(header);
        else hidden.headers.set(header, value);
        return hidden;
      },
    }), /did not converge after 2 requests/, header);
    assert.equal(calls, 2, header);
  }
});

test("the hidden probe returns an exposed asset or HTTP failure immediately", async () => {
  for (const status of [200, 503]) {
    let calls = 0;
    const result = await fetchReleaseResponse("https://example.com/_aeo_kv/release/index.md", {
      ...expected, expectedStatus: 404,
      request: async () => { calls++; return response(expected.version, expected.revision, status, "b".repeat(40)); },
    });
    assert.equal(result.status, status);
    assert.equal(calls, 1);
  }
});
