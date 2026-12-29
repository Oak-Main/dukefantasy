"use client";

import { EMPTY_LIVE_STATE, type LiveScoreboardState } from "@/lib/live-scoreboard";

// Do not mount the legacy poller. Neither successful cached responses nor
// previously retained live patches can override an independent edition.
export function useLiveScoreboard(): LiveScoreboardState {
  return EMPTY_LIVE_STATE;
}
