export type VerificationStatus =
  | "official"
  | "corroborated"
  | "single_source"
  | "unverified"
  | "disputed"
  | "corrected"
  | "synthetic"
  | "expired";

export type FreshnessState = "current" | "stale" | "expired" | "unavailable";

export interface Provenance {
  provider: string;
  providerRecordId: string;
  sourceUrl?: string;
  sourceDocumentId?: string;
  sourceAsOf: string;
  fetchedAt: string;
  verifiedAt: string;
  verificationStatus: VerificationStatus;
  licenseClass:
    | "R0_FIXTURE"
    | "R1_PUBLIC_DOMAIN"
    | "R2_LINK_ONLY"
    | "R3_CITED_FACTS"
    | "R4_LICENSED_DISPLAY"
    | "R5_LICENSED_DERIVATIVE"
    | "R6_PARTNER"
    | "R7_RESTRICTED";
  confidence: number;
  dataEnvironment: "fixture" | "sandbox" | "production";
  recordOrigin: "fixture" | "provider" | "official_document" | "editorial" | "model";
  freshness: FreshnessState;
  modelVersion?: string;
}

export interface Team {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  abbreviation: string;
  monogram: string;
  conference: string;
  subdivision: "P4" | "G5" | "FCS";
  logo?: string;
  rank?: number;
  record: string;
  color: string;
  strength: number;
  returningProduction: number;
  portalImpact: number;
  playoffProbability: number;
  provenance: Provenance;
}

/** One team's tally from the final scores in the schedule snapshot. */
export interface TeamStanding {
  teamSlug: string;
  division: string;
  wins: number;
  losses: number;
  ties: number;
  pointsFor: number;
  pointsAgainst: number;
}

/** "live" is never baked into the snapshot; only the live overlay (lib/live-scoreboard.ts) sets it. */
export type GameStatus = "scheduled" | "live" | "final" | "delayed" | "postponed" | "canceled";

export interface Game {
  id: string;
  week: number;
  /** ET calendar day anchored at 17:00Z -- group and compare by `date.slice(0, 10)`. */
  date: string;
  /** Exact kickoff instant (UTC, ISO-8601) when the provider publishes one; orders games within a day. */
  kickoffUtc?: string;
  kickoffLabel: string;
  sourceUrls?: string[];
  status: GameStatus;
  statusDetail: string;
  awayTeamId: string;
  homeTeamId: string;
  awayScore?: number;
  homeScore?: number;
  venueSlug: string;
  venue: string;
  city: string;
  broadcast: string | null;
  country?: string;
  weather: { temperature: number; summary: string; windMph: number } | null;
  neutralSite: boolean;
  modelHomeWinProbability: number;
  modelUncertainty: number;
  line?: { home: number; movement: number[]; asOf: string };
  provenance: Provenance;
}

/** What a score or schedule card shows. Lists of games travel to the browser in this shape. */
export type CardGame = Pick<Game, "id" | "week" | "date" | "kickoffUtc" | "kickoffLabel" | "status" | "statusDetail" | "awayTeamId" | "homeTeamId" | "awayScore" | "homeScore" | "venueSlug" | "venue" | "broadcast" | "weather" | "line" | "neutralSite">;

export interface PortalEvent {
  id: string;
  playerSlug: string;
  player: string;
  position: string;
  fromTeamId: string;
  toTeamId: string | null;
  status: "committed" | "enrolled" | "available" | "withdrawn";
  eventDate: string;
  snaps: number | null;
  usage: number | null;
  impact: number | null;
  confidence: "high" | "medium" | "low";
  notes?: string | null;
  sources?: string[];
  provenance: Provenance;
}

export interface ScenarioGame {
  id: string;
  awayTeamId: string;
  homeTeamId: string;
  week: number;
}

export interface SeasonRules {
  id: string;
  season: number;
  label: string;
  playoffTeams: number;
  byes: number;
  membershipVersion: string;
  seedingVersion: string;
  sourceStatus: "fixture" | "verified";
  asOf: string;
}

export interface Coach {
  id: string;
  slug: string;
  name: string;
  teamId: string;
  title: string;
  contractStart: string;
  contractEnd: string;
  annualSalary: number;
  guaranteedRemaining: number;
  offsetEstimate: number;
  mitigationApplies: boolean;
  hotSeatIndex: number;
  hotSeatCoverage: number;
  record: string;
  timeline: { date: string; label: string; kind: "verified" | "context" }[];
  buyoutSummary?: string | null;
  totalValue?: number | null;
  contractAsOf?: string | null;
  contractNote?: string | null;
  contractSources?: string[];
  provenance: Provenance;
}

export interface DfsPlayer {
  id: string;
  slug: string;
  name: string;
  teamId: string;
  position: "QB" | "RB" | "WR" | "TE";
  slate: "Main" | "Late";
  salary: number;
  floor: number;
  median: number;
  ceiling: number;
  projectedVolume: string;
  matchup: string;
  availability: "active" | "questionable" | "inactive";
  modelVersion: string;
  provenance: Provenance;
}

export interface Stadium {
  slug: string;
  name: string;
  teamId: string;
  city: string;
  address: string;
  capacity: number;
  parking: string;
  transit: string;
  clearBag: string;
  tailgating: string;
  visitorSection: string;
  accessibility: string;
  notes?: string | null;
  sources?: string[];
  lastVerified: string;
  provenance: Provenance;
}

export interface ProviderHealth {
  id: string;
  label: string;
  mode: "fixture" | "production";
  status: "operational" | "not_configured" | "degraded";
  lastSuccess: string | null;
  cadence: string;
  note: string;
}

/* ------------------------------------------------------------ feature editions */

/** One through-Week-N team figure on the cover's stat row. */
export interface FeatureStat {
  value: string;
  unit: string;
  team: string;
  rank: string;
  /** Which side of the matchup the figure belongs to; drives the accent color. */
  side: "away" | "home";
}

/** One of the two matchup notes. */
export interface FeatureNote {
  side: "away" | "home";
  team: string;
  question: string;
  body: string;
}

/** One fantasy call. Decisions only: no projections, odds, ownership or probabilities. */
export interface FeatureCall {
  player: string;
  team: string;
  position: string;
  verdict: string;
  note: string;
}

/** One "first two drives" watch item. */
export interface FeatureWatchItem {
  title: string;
  body: string;
}

/** One labelled class of evidence, with what it does and does not establish. */
export interface FeatureEvidence {
  label: string;
  detail: string;
}

/** Responsive artwork for the cover, derived from one illustration. */
export interface FeatureArt {
  landscapeBase: string;
  landscapeWidths: number[];
  landscapeWidth: number;
  landscapeHeight: number;
  portraitBase: string;
  portraitWidths: number[];
  portraitWidth: number;
  portraitHeight: number;
  /**
   * A wider panoramic slice of the same illustration, for covers whose band is
   * wide enough to pan across it. Absent means the edition ships no panoramic
   * derivative and the 16:9 landscape set is used everywhere.
   */
  panoramaBase?: string;
  panoramaWidths?: number[];
  panoramaWidth?: number;
  panoramaHeight?: number;
  alt: string;
  caption: string;
  shareImage: string;
  /**
   * Decorative edge gradients for the away and home sides of the matchup row.
   * Each edition supplies its own pair; without it the cover falls back to the
   * first published edition's colours. Never a team mark.
   */
  accents?: { away: [string, string]; home: [string, string] };
}

/**
 * A published feature cover for one fixture. Editorial copy with a stated
 * verification time; never a projection, an odds line, an ownership figure or
 * an implied probability.
 */
export interface FeatureEdition {
  gameId: string;
  eyebrow: string;
  kickoffLine: string;
  venueLine: string;
  deck: string;
  watchLabel: string;
  watchNote: string;
  watchUrl: string;
  /**
   * The optional modules below are published only when the edition can source
   * them. An edition that ships no fantasy calls must not render an empty
   * start/sit board, and an edition that ships no artwork uses the mirror cover
   * rather than an empty figure.
   */
  statsLabel?: string;
  stats?: FeatureStat[];
  notesLabel?: string;
  notesTitle?: string;
  notes?: FeatureNote[];
  callsLabel?: string;
  callsScope?: string;
  calls?: FeatureCall[];
  fantasyDeskLabel?: string;
  fantasyDeskUrl?: string;
  drivesTitle?: string;
  drives?: FeatureWatchItem[];
  drivesTip?: string;
  history?: string;
  evidenceLabel: string;
  evidence: FeatureEvidence[];
  verifiedAt: string;
  /** Artwork for the cover. Absent means the edition uses the mirror cover. */
  art?: FeatureArt;
  /**
   * Decorative edge gradients for an art-free cover's two glass planes. Never
   * a team mark. An edition that ships artwork keeps its colours on `art`.
   */
  accents?: { away: [string, string]; home: [string, string] };
}
