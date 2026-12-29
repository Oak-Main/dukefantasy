import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { expectedMirrors, sha256 } from "./pack-release-mirrors.mjs";
import { fetchReleaseResponse } from "./release-response.mjs";
const base = new URL("https://dukefantasy.com");
const manifest = JSON.parse(readFileSync(new URL("../data/content-refresh/current.json", import.meta.url), "utf8"));
const generated = readFileSync(new URL("../lib/nfl-generated.ts", import.meta.url), "utf8");
const candidate = JSON.parse(generated.slice(generated.indexOf("export default ") + 15).replace(/;\s*$/, ""));
const sourceCommit = execFileSync("git", ["rev-parse", "HEAD"], { cwd: new URL("..", import.meta.url), encoding: "utf8" }).trim();
const checks = [];
for (const {name, sha256: hash} of expectedMirrors()) {
  const paths = name === "llms.txt" ? [["/llms.txt", "GET", false]] : [
    ["/" + name, "GET", false], ["/aeo/" + name, "GET", false],
    [name === "index.md" ? "/" : "/" + name.slice(0, -3), "GET", true], ["/" + name, "HEAD", false],
  ];
  for (const [path, method, negotiate] of paths) {
    const res = await fetchReleaseResponse(new URL(path, base), {
      version: manifest.sourceAsOf, revision: candidate.publicationId, sourceCommit,
      request: (url, init) => fetch(url, { ...init, method, headers: negotiate ? { Accept: "text/markdown" } : {} }),
    });
    assert.equal(res.status, 200, path);
    assert.match(res.headers.get("content-type") || "", /^text\/markdown\b/i, path);
    assert.equal(res.headers.get("x-robots-tag"), "noindex", path);
    assert.match(res.headers.get("vary") || "", /(?:^|,)\s*Accept\s*(?:,|$)/i, path);
    // Fetch suppresses HEAD bodies; only status and headers are verified for HEAD.
    if (method !== "HEAD") assert.equal(sha256(Buffer.from(await res.arrayBuffer())), hash, path);
    checks.push({ path, method, negotiate, status: 200, sha256: method === "HEAD" ? null : hash });
  }
}
// The hidden 404 can converge after the public mirrors. Give its exact-release
// headers up to 16 requests with six-second spacing (90 seconds of waiting).
const internal = await fetchReleaseResponse(new URL("/_aeo_kv/release/index.md", base), {
  version: manifest.sourceAsOf, revision: candidate.publicationId, sourceCommit,
  expectedStatus: 404, delayMs: 6_000,
});
assert.equal(internal.status, 404, "internal asset is not directly accessible");
assert.equal(internal.headers.get("x-robots-tag"), "noindex");
assert.equal(internal.headers.get("x-source-revision"), sourceCommit);
checks.push({ path: "/_aeo_kv/release/index.md", status: 404 });
const receipt = { checkedAt: new Date().toISOString(), sourceCommit, version: manifest.sourceAsOf, checks };
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(receipt, null, 2) + "\n");
console.log("PASS: " + checks.length + " live mirror checks at exact Worker revision " + sourceCommit);
