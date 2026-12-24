"use client";

import type { SiteTeam } from "./site-context";
import { useFavoriteGesture } from "./polish/favorites";

export function Monogram({ team, size = "md" }: { team: Pick<SiteTeam, "id" | "shortName" | "color" | "logo" | "monogram">; size?: "sm" | "md" | "lg" }) {
  const favoriteGesture = useFavoriteGesture(team.id, team.shortName);
  return (
    <span
      className={`monogram monogram--${size}${team.logo ? " monogram--img" : ""}`}
      style={{ "--team-color": team.color } as React.CSSProperties}
      aria-hidden="true"
      {...favoriteGesture}
    >
      {team.logo ? (
        <img src={team.logo} alt="" loading="lazy" decoding="async" />
      ) : (
        team.monogram
      )}
    </span>
  );
}
