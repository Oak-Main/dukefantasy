import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AeoStructuredData } from "@/components/AeoStructuredData";
import { EditionStructuredData } from "@/components/edition-structured-data";
import { HubApp } from "@/components/HubApp";
import { AEO_GUIDES_BY_ROOT } from "@/lib/aeo-content";
import { broadcastAsOf, coaches, fantasyNotes, games, getGame, getTeam, getConferenceHub, portalEvents, stadiums, teams } from "@/lib/cfb-dataset";
import { getRosterPlayerBySlug, playerSlugForName } from "@/lib/player-records";
import { indexablePage, routeSearchCopy } from "@/lib/route-metadata";
import { injuryArchiveWeek } from "@/lib/injury-archive";
import { divisionPlace } from "@/lib/team-hub";
import { getFeatureEdition } from "@/lib/feature-editions";
import { brand } from "@/lib/config";
import { formatGameDate, gameAnswer } from "@/lib/game-answer";
import { requestedScoreboardWeek } from "@/lib/scoreboard";

const staticRoots = new Set([
  "scores",
  "schedule",
  "transfer-portal",
  "playoff-bracket",
  "coaches",
  "coaching-carousel",
  "dfs",
  "x-and-ys",
  "injuries",
  "fantasy-desk",
  "transactions",
  "stats",
  "teams",
  "conferences",
  "stadiums",
  "watch",
  "rankings",
  "search",
  "newsletter",
  "methodology",
  "data-sources",
  "corrections",
  "about",
  "advertise",
  "partnerships",
  "media-kit",
  "privacy",
  "cookies",
  "contact",
  "terms",
  "affiliate-disclosure",
  "responsible-gaming",
  "design-system",
]);

function isKnownPath(parts: string[]) {
  const [root, id] = parts;
  if (root === "injuries" && id) return parts.length === 2 && injuryArchiveWeek(id) != null;
  if (staticRoots.has(root)) {
    if (!id) return true;
    if (root === "teams" || root === "transfer-portal") return teams.some((team) => team.slug === id);
    if (root === "coaches") return coaches.some((coach) => coach.slug === id);
    if (root === "stadiums") return stadiums.some((stadium) => stadium.slug === id);
    if (root === "conferences") return getConferenceHub(id) != null;
    return false;
  }
  if (root === "games") return games.some((game) => game.id === id);
  if (root === "players") {
    return (
      portalEvents.some((event) => event.playerSlug === id) ||
      fantasyNotes.some((note) => playerSlugForName(note.player) === id) ||
      Boolean(getRosterPlayerBySlug(id))
    );
  }
  return false;
}

interface RoutePageProps {
  params: Promise<{ slug: string[] }>;
  searchParams?: Promise<{ week?: string | string[] }>;
}

async function existingRouteMetadata({
  params,
}: RoutePageProps): Promise<Metadata> {
  const { slug } = await params;
  const [root, detail] = slug;
  if (root === "games" && detail) {
    const game = getGame(detail);
    if (game) {
      const away = getTeam(game.awayTeamId);
      const home = getTeam(game.homeTeamId);
      if (game.status === "final" && game.provenance.verificationStatus !== "corroborated") {
        return { title: `${away.name} at ${home.name} | Game result`,
          description: `See the reported score and source details for ${away.name} at ${home.name}.` };
      }
      const result = game.status === "final";
      const feature = getFeatureEdition(detail);
      const title = result
        ? `${away.name} ${game.awayScore}, ${home.name} ${game.homeScore} | Final score · ${formatGameDate(game.date)}`
        : `${away.name} at ${home.name} | Game preview`;
      const fallbackDescription = result
        ? `Final score from ${game.venue}: ${away.name} ${game.awayScore}, ${home.name} ${game.homeScore}.`
        : `${away.name} visit ${home.name} at ${game.venue}. Kickoff: ${feature?.kickoffLine ?? game.kickoffLabel}.`;
      const description = gameAnswer(game, away.name, home.name) ?? fallbackDescription;
      return { title, description };
    }
  }
  if (root === "teams") {
    const team = detail ? teams.find((candidate) => candidate.slug === detail) : undefined;
    const division = team ? divisionPlace(team.slug)?.name : null;
    return team
      ? {
          title: `${team.name} 2026 Schedule, Results & Injuries`,
          description: `${team.name} 2026 schedule for all 18 weeks with results, kickoff times and TV channels, plus record${division ? `, ${division} place` : ""} and current injury statuses.`,
        }
      : {
          title: "All 32 NFL Teams: 2026 Records & Schedules",
          description: "Find any NFL team's 2026 record, full schedule, results, TV channels, current injuries and stadium.",
        };
  }
  if (root === "conferences") {
    const hub = detail ? getConferenceHub(detail) : null;
    return hub
      ? {
          title: `${hub.name} Teams, Records & Games 2026`,
          description: `All ${hub.teams.length} ${hub.name} teams with 2026 records, plus upcoming ${hub.name} games and TV channels.`,
        }
      : {
          title: "NFL Teams by Conference: 2026 Records",
          description: "Every AFC and NFC team with its 2026 record, linked to its schedule, results and injuries.",
        };
  }
  if (root === "stadiums") {
    const stadium = detail ? stadiums.find((candidate) => candidate.slug === detail) : undefined;
    const team = stadium ? teams.find((candidate) => candidate.id === stadium.teamId) : undefined;
    const shared = stadium && stadiums.filter((candidate) => candidate.name === stadium.name).length > 1;
    return {
      title: stadium ? `${stadium.name} Gameday Guide${shared && team ? `: ${team.name}` : ""}` : "NFL Stadium Gameday Guides",
      description: stadium
        ? `Published venue facts for ${stadium.name}, home of ${team?.name ?? "its NFL franchise"}. Unverified visitor guidance is marked unpublished.`
        : "NFL stadium venue facts with dated sources. Visitor guidance is shown only when verified.",
    };
  }
  if (root === "players" && detail) {
    const portal = portalEvents.find((event) => event.playerSlug === detail);
    const fantasy = fantasyNotes.find((note) => playerSlugForName(note.player) === detail);
    const roster = getRosterPlayerBySlug(detail);
    const playerName = portal?.player ?? fantasy?.player ?? roster?.name ?? detail.replaceAll("-", " ");
    const position = portal?.position ?? fantasy?.position ?? roster?.position ?? "NFL player";
    const teamId = portal?.toTeamId ?? fantasy?.team ?? roster?.teamId ?? portal?.fromTeamId;
    const team = teams.find((candidate) => candidate.id === teamId);
    return {
      title: `${playerName} — ${position} Player Record`,
      description: `${playerName} player record${team ? ` for ${team.name}` : ""}, including verified portal movement or fantasy analysis when published.`,
    };
  }
  if (root === "search") {
    return {
      title: "Search Teams, Coaches, and Players",
      description: "Search Duke Fantasy across all 32 NFL teams and rostered players.",
    };
  }
  if (root === "watch") {
    return {
      title: "Where to Watch NFL Football",
      description:
        "Find weekly NFL TV windows, broadcast assignments, and official team ticket destinations.",
    };
  }
  if (root === "playoff-bracket") {
    return {
      title: "2026 NFL Playoff Bracket — Publication Status",
      description:
        "NFL postseason format and the publication status of the verified seeding board. Current division standings are available separately.",
    };
  }
  if (root === "transfer-portal") {
    const team = detail ? teams.find((candidate) => candidate.slug === detail) : null;
    return {
      title: team ? `${team.shortName} Roster Moves` : "NFL Roster & Transaction Board",
      description: team
        ? `Verified incoming and outgoing transfer movement for ${team.name}.`
        : "Track verified NFL transactions by player, position, team, status, and date.",
    };
  }
  if (root === "dfs") {
    return {
      title: "DFS Projections & Accuracy Ledger",
      description:
        "Weekly NFL fantasy projections, past-week results, and a verification guide that grades every published top-10 pick — hits, misses, and points error.",
    };
  }
  if (root === "injuries") {
    const week = injuryArchiveWeek(detail);
    if (week) {
      return {
        title: `NFL Week ${week} Injury Reports 2026 (Archive)`,
        description: `Archived 2026 Week ${week} NFL injury reports with their original dates and sources. Not current statuses.`,
      };
    }
    return {
      title: "NFL Injury Report — Long-Term Ledger & Week-to-Week Watch",
      description:
        "Every NFL player on IR or out more than two weeks, plus a week-to-week watch with verified practice status and sourced likelihood to play. Updates Sunday mornings, midday, and before Monday night football.",
    };
  }
  if (root === "fantasy-desk") {
    return {
      title: "Fantasy Desk — Waiver, Start/Sit, Rookie & Trade Boards",
      description:
        "Four sourced weekly decision rails: waiver wire watch after MNF, start/sit tiers by Thursday, rookie usage Tuesdays, and rest-of-season trade values. Tiers are decisions, never projections.",
    };
  }
  if (root === "x-and-ys") {
    return {
      title: "X & Ys — NFL Offensive Concept Library",
      description:
        "Deep breakdowns of NFL pass and run concepts, macro scheme families to micro technique, how 2026 teams execute them, and a weekly film spotlight of the league's best playmakers.",
    };
  }
  if (root === "coaching-carousel" || root === "coaches") {
    const coach = detail ? coaches.find((candidate) => candidate.slug === detail) : null;
    return {
      title: coach ? `${coach.name} Contract Ledger` : "NFL Coaching Ledger",
      description:
        "Compare verified NFL coaching contracts, source notes, and explainable buyout estimates.",
    };
  }
  return {};
}

export async function generateMetadata(props: RoutePageProps): Promise<Metadata> {
  const { slug } = await props.params;
  if (!isKnownPath(slug)) return { title: "Page not found" };
  const path = `/${slug.join("/")}`;
  const weekParam = path === "/scores" ? (await props.searchParams)?.week : undefined;
  const week = typeof weekParam === "string" ? requestedScoreboardWeek(games, broadcastAsOf, weekParam) : null;
  const copy = week != null && String(week) === weekParam
    ? { title: `NFL Week ${week} Scores & Schedule`, description: `Verified NFL Week ${week} final scores, kickoff times, and TV channels on Duke Fantasy.` }
    : routeSearchCopy[path];
  const existing = await existingRouteMetadata(props);
  const title = copy?.title ?? existing.title ?? `${slug[0].replaceAll("-", " ")} — NFL`;
  const description = copy?.description ?? existing.description ?? brand.description;
  const feature = slug[0] === "games" && slug[1] ? getFeatureEdition(slug[1]) : null;
  // An art-free edition publishes no share image rather than a broken one.
  const shareImage = feature?.art
    ? [
        {
          url: `${brand.siteUrl}${feature.art.shareImage}`,
          width: 1200,
          height: 630,
          alt: `${title} — ${feature.art.caption}`,
        },
      ]
    : undefined;
  return { ...existing, title, description,
    robots: indexablePage,
    alternates: { canonical: `${brand.siteUrl}${path}` },
    openGraph: { title, description, url: `${brand.siteUrl}${path}`, ...(shareImage ? { images: shareImage } : {}) },
    twitter: { title, description, ...(shareImage ? { images: shareImage.map((image) => image.url) } : {}) },
  };
}

export default async function RoutePage({ params, searchParams }: RoutePageProps) {
  const { slug } = await params;
  if (!isKnownPath(slug)) notFound();
  const path = `/${slug.join("/")}`;
  const game = slug[0] === "games" ? getGame(slug[1]) : undefined;
  const away = game ? getTeam(game.awayTeamId).name : "";
  const home = game ? getTeam(game.homeTeamId).name : "";
  const description = game && !getFeatureEdition(game.id) ? gameAnswer(game, away, home) : null;
  const url = `${brand.siteUrl}${path}`;
  const aeoGuide = slug.length === 1 ? AEO_GUIDES_BY_ROOT[slug[0]] : undefined;
  return (
    <>
      {path === "/fantasy-desk" && <EditionStructuredData path="/fantasy-desk" />}
      {aeoGuide && <AeoStructuredData guide={aeoGuide} />}
      {game?.kickoffUtc && description && (
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SportsEvent",
            "@id": `${url}#game`,
            url,
            name: `${away} ${game.neutralSite ? "vs." : "at"} ${home}`,
            description,
            sport: "American football",
            startDate: game.kickoffUtc,
            competitor: [away, home].map(name => ({ "@type": "SportsTeam", name })),
            location: { "@type": "Place", name: game.venue, address: game.city || undefined },
          }).replace(/</g, "\\u003c")}
        </script>
      )}
      <HubApp path={path} requestedWeek={slug[0] === "scores" ? (await searchParams)?.week : undefined} />
    </>
  );
}
