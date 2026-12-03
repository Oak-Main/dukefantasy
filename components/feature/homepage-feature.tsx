import { homepageData } from "@/lib/homepage-data";
import { TeamMark } from "../broadcast/primitives";
import { FeatureCoverActions, FeatureCoverFrame } from "./feature-cover";

const gameId = "401873095";
const kickoff = "2026-12-06T18:00:00Z";

export function homepageFeature(releaseFlag: string | undefined) {
  if (releaseFlag !== gameId) return null;

  const game = homepageData.games.find((entry) => entry.id === gameId);
  if (
    game?.awayTeamId !== "san-francisco-49ers" ||
    game.homeTeamId !== "new-york-giants" ||
    game.status !== "scheduled" ||
    Date.parse(game.kickoffUtc ?? "") !== Date.parse(kickoff) ||
    game.broadcast !== "FOX" ||
    game.venue !== "MetLife Stadium"
  ) return null;

  const away = homepageData.teams.find((team) => team.slug === game.awayTeamId);
  const home = homepageData.teams.find((team) => team.slug === game.homeTeamId);
  if (!away || !home) return null;

  return (
    <FeatureCoverFrame
      className="feature-cover--homepage"
      labelledBy="marquee-title"
      eyebrow={`Week ${game.week} · Game of the week`}
      kickoff={
        <time dateTime={kickoff}>
          Sun, Dec 6, 2026 · <span>10 a.m. PT / 1 p.m. ET</span>
        </time>
      }
      venue={`${game.venue} · ${game.broadcast}`}
      caption="Duke Fantasy illustration."
      artwork={
        <img
          src="/images/saturday-lights.webp"
          srcSet="/images/saturday-lights-512.webp 512w, /images/saturday-lights.webp 1024w"
          sizes="(max-width: 600px) calc(100vw - 36px), (max-width: 1100px) 90vw, 1024px"
          alt=""
          width={1024}
          height={1024}
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      }
    >
      <h2 className="sr-only" id="marquee-title">{`${away.name} at ${home.name}`}</h2>
      <div className="game-hero__matchup" aria-hidden="true">
        <div className="team-hero">
          <TeamMark team={away} size="lg" priority />
          <span><small>Away</small><strong>{away.name}</strong></span>
        </div>
        <div className="game-hero__center"><strong>at</strong></div>
        <div className="team-hero">
          <TeamMark team={home} size="lg" priority />
          <span><small>Home</small><strong>{home.name}</strong></span>
        </div>
      </div>
      <FeatureCoverActions
        primary={{ href: `/games/${gameId}`, label: "49ers–Giants matchup" }}
        secondary={{ href: "/games/401873096", label: "TNF · Chiefs at Rams" }}
      />
    </FeatureCoverFrame>
  );
}
