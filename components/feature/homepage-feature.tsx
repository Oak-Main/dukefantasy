import { getFeatureEdition } from "@/lib/feature-editions";
import { homepageData } from "@/lib/homepage-data";
import { TeamMark } from "../broadcast/primitives";
import { FeatureCoverActions, FeatureCoverFrame } from "./feature-cover";

const gameId = "401873095";
const kickoff = "2026-12-06T18:00:00Z";

/**
 * The homepage marquee carries the published feature illustration rather than a
 * neutral stand-in. It switches artwork at 741px — the width where this cover
 * stops being a wide band and becomes a phone column in `app/globals.css` — so a
 * phone gets the art-directed 4:5 portrait and a wide viewport gets the
 * panoramic slice of the same illustration, which the band is wide enough to pan
 * across.
 *
 * The artwork is decorative here: the cover's accessible name is the matchup
 * heading and the visible team names, and the illustration is described in full
 * on the game page this cover links to.
 */
function srcSet(base: string, widths: readonly number[], ext: string): string {
  return widths.map((width) => `${base}-${width}.${ext} ${width}w`).join(", ");
}

/**
 * The clock the kickoff gate reads. The fixture gate below reads the build-time
 * snapshot, which cannot change on its own once the Worker is deployed, so the
 * kickoff instant is checked against the clock as well: from kickoff the cover
 * is not served at all and the regular marquee returns.
 *
 * `DUKEFANTASY_HOMEPAGE_FEATURE_NOW` freezes that clock so the cover branch can
 * still be exercised after kickoff. It is deliberately absent from
 * `wrangler.deploy.jsonc`, so production always reads the real time.
 */
function coverClock(): number {
  const frozen = process.env.DUKEFANTASY_HOMEPAGE_FEATURE_NOW;
  const parsed = frozen ? Date.parse(frozen) : Number.NaN;
  return Number.isFinite(parsed) ? parsed : Date.now();
}

export function homepageFeature(releaseFlag: string | undefined) {
  if (releaseFlag !== gameId) return null;
  if (coverClock() >= Date.parse(kickoff)) return null;

  // Fail closed: without the published edition there is no artwork, and a cover
  // without its illustration is never shown.
  const edition = getFeatureEdition(gameId);
  if (!edition) return null;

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

  const art = edition.art;
  // Fail closed: an edition that ships no artwork has no homepage cover.
  if (!art) return null;
  // Above 741px the band is wide enough to pan, so it serves the panoramic
  // slice; an edition without one falls back to the 16:9 landscape set.
  const wide =
    art.panoramaBase && art.panoramaWidths && art.panoramaWidth && art.panoramaHeight
      ? {
          base: art.panoramaBase,
          widths: art.panoramaWidths,
          width: art.panoramaWidth,
          height: art.panoramaHeight,
        }
      : {
          base: art.landscapeBase,
          widths: art.landscapeWidths,
          width: art.landscapeWidth,
          height: art.landscapeHeight,
        };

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
      caption={art.caption}
      artwork={
        <picture>
          <source
            media="(min-width: 741px)"
            type="image/avif"
            srcSet={srcSet(wide.base, wide.widths, "avif")}
            sizes="(min-width: 741px) 1090px"
            width={wide.width}
            height={wide.height}
          />
          <source
            media="(min-width: 741px)"
            type="image/webp"
            srcSet={srcSet(wide.base, wide.widths, "webp")}
            sizes="(min-width: 741px) 1090px"
            width={wide.width}
            height={wide.height}
          />
          <source
            media="(min-width: 741px)"
            type="image/jpeg"
            srcSet={srcSet(wide.base, wide.widths, "jpg")}
            sizes="(min-width: 741px) 1090px"
            width={wide.width}
            height={wide.height}
          />
          <source
            type="image/avif"
            srcSet={srcSet(art.portraitBase, art.portraitWidths, "avif")}
            sizes="(max-width: 740px) 92vw"
            width={art.portraitWidth}
            height={art.portraitHeight}
          />
          <source
            type="image/webp"
            srcSet={srcSet(art.portraitBase, art.portraitWidths, "webp")}
            sizes="(max-width: 740px) 92vw"
            width={art.portraitWidth}
            height={art.portraitHeight}
          />
          <img
            src={`${art.portraitBase}-1200.jpg`}
            srcSet={srcSet(art.portraitBase, art.portraitWidths, "jpg")}
            sizes="(max-width: 740px) 92vw"
            width={art.portraitWidth}
            height={art.portraitHeight}
            alt=""
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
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
