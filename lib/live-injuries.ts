/**
 * Live injury statuses — ESPN alone, always labeled as one source.
 *
 * The owner approved showing these on 2026-12-24. Final scores and the
 * hand-checked notes keep the two-source rule. Only facts are carried: the
 * player, team, position, ESPN's status, the injured body part and the date.
 */

import type { LiveInjuryEntry, LiveInjuryFeed, LiveInjuryStatus } from "./injury-list.ts";
import nfl from "./nfl-generated.ts";
import { easternDay } from "./eastern.ts";

const STATUSES: Record<string, LiveInjuryStatus> = {
  "Injured Reserve": "IR",
  Out: "OUT",
  Doubtful: "DOUBTFUL",
  Questionable: "QUESTIONABLE",
  Suspension: "SUSPENSION",
};

const teamSlugByEspnId = new Map((nfl.teams as Array<{ id: string; slug: string }>).map((team) => [team.id, team.slug]));

interface EspnRow {
  status?: unknown;
  date?: unknown;
  athlete?: { displayName?: string; position?: { abbreviation?: string } };
  details?: { type?: string };
}

/** Reads ESPN's feed. Throws when it holds no team blocks, so a broken reply is never shown as "nobody is hurt". */
export function mapEspnInjuries(doc: unknown, checkedAt: Date): LiveInjuryFeed {
  const blocks = (doc as { injuries?: Array<{ id?: string | number; injuries?: EspnRow[] }> } | null)?.injuries;
  if (!Array.isArray(blocks) || blocks.length === 0) throw new Error("ESPN injury feed has no team blocks");
  const entries: LiveInjuryEntry[] = [];
  for (const block of blocks) {
    const teamSlug = teamSlugByEspnId.get(String(block.id));
    if (!teamSlug) {
      console.warn(`ESPN injury feed: unknown team id ${block.id}`);
      continue;
    }
    for (const row of block.injuries ?? []) {
      const label = typeof row.status === "string" ? row.status.trim() : "";
      const player = row.athlete?.displayName;
      if (!player || !label || label === "Active") continue;
      const date = typeof row.date === "string" ? Date.parse(row.date) : Number.NaN;
      entries.push({
        player,
        teamSlug,
        position: row.athlete?.position?.abbreviation ?? null,
        status: STATUSES[label] ?? "OTHER",
        statusLabel: label,
        injury: row.details?.type ?? null,
        asOf: Number.isFinite(date) ? easternDay(date) : null,
      });
    }
  }
  return { checkedAt: checkedAt.toISOString(), entries };
}
