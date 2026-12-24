import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ASK_FIRST_COUNTRIES, asksFirst } from "../lib/analytics-consent.ts";
import { handleAnalyticsChoice } from "../worker/analytics-choice.ts";

const url = "https://dukefantasy.com/api/analytics-choice";
const triggers = JSON.parse(readFileSync(new URL("../docs/zaraz-consent-triggers.json", import.meta.url), "utf8"));

test("Europe and unknown locations are asked first, and the Zaraz trigger agrees", () => {
  const rule = new RegExp(triggers.AnalyticsUnanswered.loadRules[0].value);
  for (const country of [...ASK_FIRST_COUNTRIES, "XX", "T1", ""]) {
    assert.equal(asksFirst(country), true, country);
    assert.match(country, rule);
  }
  for (const country of ["US", "CA", "MX", "AU", "BR", "JP"]) {
    assert.equal(asksFirst(country), false, country);
    assert.doesNotMatch(country, rule);
  }
  assert.equal(asksFirst(undefined), true);
  assert.match("undefined", rule);
});

test("the endpoint reports the location rule and any saved answer", async () => {
  const from = (country: string, cookie = "") =>
    handleAnalyticsChoice(Object.assign(new Request(url, { headers: { cookie } }), { cf: { country } })).then((r) => r.json());
  assert.deepEqual(await from("DE"), { ask: true, choice: null });
  assert.deepEqual(await from("DE", "a=1; df_analytics=yes"), { ask: true, choice: "yes" });
  assert.deepEqual(await from("US", "df_analytics=maybe"), { ask: false, choice: null });
});

test("saving an answer sets the cookie, and a no removes the analytics cookies", async () => {
  const post = (choice: unknown, origin = "https://dukefantasy.com") => handleAnalyticsChoice(new Request(url, {
    method: "POST", headers: { origin, cookie: "cfz_google-analytics_v4=x; cfzs_google-analytics_v4=y; other=z" }, body: JSON.stringify({ choice }),
  }));
  const yes = (await post("yes")).headers.getSetCookie();
  assert.equal(yes.length, 1);
  assert.match(yes[0], /^df_analytics=yes; .*Secure/);
  const no = (await post("no")).headers.getSetCookie();
  assert.match(no[0], /^df_analytics=no;/);
  assert.equal(no.filter((c) => /^cfzs?_google-analytics_v4=;.*Max-Age=0/.test(c)).length, 4);
  assert.ok(!no.some((c) => c.startsWith("other=")));
  assert.equal((await post("maybe")).status, 400);
  assert.equal((await post("yes", "https://example.com")).status, 403);
});
