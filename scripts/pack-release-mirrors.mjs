import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Only this site and its six compiled canonical mirrors are accepted.
export const names = ["index.md", "fantasy-desk.md", "dfs.md", "methodology.md", "data-sources.md", "about.md", "llms.txt"];
const source = fileURLToPath(new URL("../dist-aeo/_aeo_kv/", import.meta.url));
const target = fileURLToPath(new URL("../dist/client/_aeo_kv/release/", import.meta.url));
const host = "dukefantasy.com/";
export const sha256 = value => createHash("sha256").update(value).digest("hex");
export function expectedMirrors() {
  const raw = JSON.parse(readFileSync(join(source, "kv_upload.json"), "utf8"));
  const map = new Map(raw.map(row => [row.key, row.value]));
  assert.equal(raw.length, 13);
  assert.equal(map.size, raw.length);
  const expected = names.flatMap(name => name === "llms.txt" ? [host + name] : [host + name, host + "aeo/" + name]);
  assert.deepEqual([...map.keys()].sort(), expected.sort());
  return names.map(name => {
    const value = map.get(host + name);
    assert.ok(typeof value === "string" && value.trim(), name);
    if (name !== "llms.txt") assert.equal(map.get(host + "aeo/" + name), value, name + " alias");
    assert.deepEqual(readFileSync(join(source, name)), Buffer.from(value, "utf8"), name + " compiler bytes");
    return { name, value, sha256: sha256(value) };
  });
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const mirrors = expectedMirrors();
  mkdirSync(target, { recursive: true });
  for (const {name, value} of mirrors) writeFileSync(join(target, name), value, "utf8");
  assert.deepEqual(readdirSync(target).sort(), [...names].sort());
  for (const {name, sha256: hash} of mirrors) assert.equal(sha256(readFileSync(join(target, name))), hash);
  console.log("Packaged " + mirrors.length + " site-only release assets, covering 13 canonical/alias routes.");
}
