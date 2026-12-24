import { ANALYTICS_COOKIE, analyticsChoiceFrom, asksFirst } from "../lib/analytics-consent.ts";

const HEADERS = { "Cache-Control": "no-store", "Content-Type": "application/json; charset=utf-8" };
const SIX_MONTHS = 60 * 60 * 24 * 182;

/** GET says whether to ask this visitor; POST saves the answer and, on a no, removes the analytics cookies. */
export async function handleAnalyticsChoice(request: Request): Promise<Response> {
  const cookies = request.headers.get("cookie");
  if (request.method === "GET") {
    const country = (request as Request & { cf?: { country?: string } }).cf?.country;
    return Response.json({ ask: asksFirst(country), choice: analyticsChoiceFrom(cookies) }, { headers: HEADERS });
  }
  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405, headers: { ...HEADERS, Allow: "GET, POST" } });
  }
  const url = new URL(request.url);
  if (request.headers.get("origin") !== url.origin) {
    return Response.json({ error: "Forbidden" }, { status: 403, headers: HEADERS });
  }
  const body = (await request.json().catch(() => null)) as { choice?: unknown } | null;
  const choice = body?.choice;
  if (choice !== "yes" && choice !== "no") {
    return Response.json({ error: "Choice must be yes or no" }, { status: 400, headers: HEADERS });
  }
  const headers = new Headers(HEADERS);
  headers.append("Set-Cookie", `${ANALYTICS_COOKIE}=${choice}; Path=/; Max-Age=${SIX_MONTHS}; SameSite=Lax; Secure; HttpOnly`);
  if (choice === "no") {
    // Zaraz keeps its Google Analytics identifiers in cfz_/cfzs_ cookies.
    const names = (cookies ?? "").split(";").map((part) => part.trim().split("=")[0]).filter((name) => /^(?:cfzs?_|_ga)[\w.-]*$/.test(name));
    for (const name of new Set(names)) {
      headers.append("Set-Cookie", `${name}=; Path=/; Max-Age=0; Secure`);
      headers.append("Set-Cookie", `${name}=; Path=/; Domain=${url.hostname}; Max-Age=0; Secure`);
    }
  }
  return Response.json({ choice }, { headers });
}
