"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { BroadcastTeam } from "@/lib/homepage";

export type Mode = "clean" | "analysis";
/** What every page may need from the shell, so client pages never import the whole dataset. */
export type SiteTeam = BroadcastTeam & { id: string; monogram: string };

interface SiteContextValue {
  mode: Mode;
  favorites: ReadonlySet<string>;
  onFavorite: (teamId: string) => void;
  teams: ReadonlyMap<string, SiteTeam>;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ mode, favorites, onFavorite, teams, children }: Omit<SiteContextValue, "teams"> & { teams: readonly SiteTeam[]; children: ReactNode }) {
  const teamsBySlug = useMemo(() => new Map(teams.map((team) => [team.slug, team])), [teams]);
  const value = useMemo(() => ({ mode, favorites, onFavorite, teams: teamsBySlug }), [mode, favorites, onFavorite, teamsBySlug]);
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const site = useContext(SiteContext);
  if (!site) throw new Error("useSite needs the site shell");
  return site;
}

/** Looks a team up by slug. Every slug in the dataset has a team, so a miss is a data error. */
export function useTeamFor() {
  const { teams } = useSite();
  return (slug: string): SiteTeam => {
    const team = teams.get(slug);
    if (!team) throw new Error(`Unknown team ${slug}`);
    return team;
  };
}
