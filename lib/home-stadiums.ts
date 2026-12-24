import type { Stadium } from "./types";

/**
 * ESPN's team record still names a former home for these three teams, while its
 * 2026 schedule plays every home game somewhere else.
 */
const currentHomes: Record<string, Pick<Stadium, "name" | "city" | "address"> & { sourceUrl: string }> = {
  "buffalo-bills": { name: "Highmark Stadium", city: "Orchard Park, NY", address: "10 Bills Plaza, Orchard Park, NY 14127", sourceUrl: "https://stadiumdb.com/stadiums/usa/highmark_stadium" },
  "los-angeles-chargers": { name: "SoFi Stadium", city: "Inglewood, CA", address: "Inglewood, CA", sourceUrl: "https://www.sofistadium.com/stadium" },
  "los-angeles-rams": { name: "SoFi Stadium", city: "Inglewood, CA", address: "Inglewood, CA", sourceUrl: "https://www.sofistadium.com/stadium" },
};
const CHECKED = "2026-12-24";

export function withCurrentHome(stadium: Stadium): Stadium {
  const home = currentHomes[stadium.teamId];
  if (!home || home.name === stadium.name) return stadium;
  const { sourceUrl, ...facts } = home;
  const checkedAt = `${CHECKED}T00:00:00.000Z`;
  return {
    ...stadium,
    ...facts,
    slug: `${stadium.teamId}-${home.name.toLowerCase().replaceAll(" ", "-")}`,
    notes: "Venue name from the 2026 schedule. Gameday-visit details (parking, transit, bag policy) not yet published.",
    sources: [sourceUrl],
    lastVerified: CHECKED,
    provenance: {
      ...stadium.provenance,
      provider: new URL(sourceUrl).hostname.replace("www.", ""),
      providerRecordId: `venue:${stadium.teamId}`,
      sourceUrl,
      sourceAsOf: checkedAt,
      fetchedAt: checkedAt,
      verifiedAt: checkedAt,
    },
  };
}

/** Addresses of the former homes' pages, which search engines know. */
export const movedStadiumPaths: Record<string, string> = {
  "/stadiums/buffalo-bills-highmark-stadium-old": "/stadiums/buffalo-bills-highmark-stadium",
  "/stadiums/los-angeles-chargers-dignity-health-sports-park": "/stadiums/los-angeles-chargers-sofi-stadium",
  "/stadiums/los-angeles-rams-los-angeles-memorial-coliseum": "/stadiums/los-angeles-rams-sofi-stadium",
};
