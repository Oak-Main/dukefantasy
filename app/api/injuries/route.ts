import { ESPN_INJURY_FEED } from "@/lib/injury-report";
import type { LiveInjuryFeed } from "@/lib/injury-list";
import { mapEspnInjuries } from "@/lib/live-injuries";

export const revalidate = 0;

const SOURCE = "ESPN NFL injuries feed";
const TTL_MS = 10 * 60 * 1000;
const UPSTREAM_TIMEOUT_MS = 6_000;

// Per-isolate cache of the last good read, kept for when ESPN stops answering.
let cache: LiveInjuryFeed | null = null;

async function loadFeed(): Promise<LiveInjuryFeed> {
  if (cache && Date.now() - Date.parse(cache.checkedAt) < TTL_MS) return cache;
  try {
    const response = await fetch(ESPN_INJURY_FEED, {
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      headers: {
        accept: "application/json",
        "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36",
        referer: "https://www.espn.com/",
      },
    });
    if (!response.ok) throw new Error(`ESPN injury feed unavailable: ${response.status}`);
    cache = mapEspnInjuries(await response.json(), new Date());
  } catch (error) {
    // The last good read keeps its own time, which every page prints.
    if (!cache) throw error;
  }
  return cache;
}

export async function GET() {
  try {
    const feed = await loadFeed();
    return Response.json(
      { source: SOURCE, checkedAt: feed.checkedAt, count: feed.entries.length, entries: feed.entries },
      { headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=600" } },
    );
  } catch (error) {
    // No current statuses: say so rather than send an old build snapshot.
    console.warn("injury feed", error);
    return Response.json(
      { source: SOURCE, checkedAt: null, degraded: true, count: 0, entries: [] },
      { headers: { "Cache-Control": "public, max-age=60" } },
    );
  }
}
