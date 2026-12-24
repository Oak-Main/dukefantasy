"use client";

import { useEffect, useRef, useState } from "react";
import { ANALYTICS_CHOICE_PATH, type AnalyticsChoice } from "@/lib/analytics-consent";

const REOPEN_EVENT = "df:analytics-choice";

/** Asks before Google Analytics runs, only where the law expects it. No answer means no analytics. */
export function AnalyticsConsent() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "saving" | "failed">("idle");
  const reopened = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(ANALYTICS_CHOICE_PATH, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((reply: { ask?: boolean; choice?: AnalyticsChoice | null } | null) => {
        if (reply?.ask === true && !reply.choice) setOpen(true);
      })
      .catch(() => {});
    const reopen = () => {
      reopened.current = true;
      setState("idle");
      setOpen(true);
    };
    window.addEventListener(REOPEN_EVENT, reopen);
    return () => {
      controller.abort();
      window.removeEventListener(REOPEN_EVENT, reopen);
    };
  }, []);

  useEffect(() => {
    if (open && reopened.current) heading.current?.focus();
  }, [open]);

  async function choose(choice: AnalyticsChoice) {
    setState("saving");
    try {
      const response = await fetch(ANALYTICS_CHOICE_PATH, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ choice }),
      });
      if (!response.ok) throw new Error("not saved");
      setOpen(false);
      // This page's view was held back until now, so count it.
      if (choice === "yes" && !reopened.current) {
        (window as { zaraz?: { spaPageview?: () => void } }).zaraz?.spaPageview?.();
      }
    } catch {
      setState("failed");
    }
  }

  if (!open) return null;
  return (
    <section className="df-consent" aria-labelledby="df-consent-title">
      <div>
        <h2 id="df-consent-title" ref={heading} tabIndex={-1}>May we count your visit?</h2>
        <p>
          Google Analytics shows us which pages people read. It sets cookies holding a random number.
          If you say no, it does not run. You can change this on the <a href="/cookies">cookies page</a>.
        </p>
        {state === "failed" ? <p role="alert">Your choice was not saved. Please try again.</p> : null}
      </div>
      <div className="df-consent-actions">
        <button type="button" disabled={state === "saving"} onClick={() => choose("no")}>No</button>
        <button type="button" disabled={state === "saving"} onClick={() => choose("yes")}>Yes</button>
      </div>
    </section>
  );
}

export function AnalyticsChoiceButton() {
  return (
    <button type="button" className="df-consent-reopen" onClick={() => window.dispatchEvent(new Event(REOPEN_EVENT))}>
      Change my analytics choice
    </button>
  );
}
