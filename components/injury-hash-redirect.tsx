"use client";

import { useEffect } from "react";

/** Sections that lived on /injuries before the archive was split by week. A server never sees the part after "#". */
const moved: Record<string, string> = {
  "week15-availability": "/injuries/week-15",
  "week14-sunday": "/injuries/week-14",
  "week14-jacksonville": "/injuries/week-14",
  "week-report": "/injuries/week-13",
  "sf-nyg-status": "/injuries/week-13",
  "inj-watch-title": "/injuries/week-13",
  "inj-ledger-title": "/injuries/week-7",
  "dated-practice-title": "/injuries/week-7",
  "reserve-status-title": "/injuries/week-7",
};

export function InjuryHashRedirect() {
  useEffect(() => {
    const follow = () => {
      const id = window.location.hash.slice(1);
      if (moved[id]) window.location.replace(`${moved[id]}#${id}`);
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  return null;
}
