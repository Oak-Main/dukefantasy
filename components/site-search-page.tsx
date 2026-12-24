"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { ArrowRight, Search as SearchIcon } from "lucide-react";
import type { BroadcastTeam } from "@/lib/homepage";
import type { WebMcpSubmitEvent } from "@/types/webmcp";
import { TeamMark } from "./broadcast/primitives";

/** Capped so a short query stays readable. */
const matchTeams = (teams: readonly BroadcastTeam[], query: string) => {
  const wanted = query.trim().toLowerCase();
  if (!wanted) return [];
  return teams
    .filter((team) => `${team.name} ${team.shortName} ${team.abbreviation} ${team.conference}`.toLowerCase().includes(wanted))
    .slice(0, 8);
};

const suggestions = ["Chiefs", "Eagles", "Bills"];

export function SiteSearchPage({ teams }: { teams: readonly BroadcastTeam[] }) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const initialQuery = new URLSearchParams(window.location.search).get("q")?.trim();
    if (initialQuery) setQuery(initialQuery);
    searchInputRef.current?.focus();
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  const allResults = useMemo(() => matchTeams(teams, debouncedQuery), [debouncedQuery, teams]);

  useEffect(() => {
    setActiveIndex(allResults.length ? 0 : -1);
  }, [allResults]);

  const activeResultId = activeIndex >= 0 ? `site-search-result-${activeIndex}` : undefined;
  const isDebouncing = query.trim() !== debouncedQuery;

  function navigateToActive() {
    const result = allResults[activeIndex];
    if (result) window.location.assign(`/teams/${result.slug}`);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (!allResults.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) => (current + 1 + allResults.length) % allResults.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) => (current - 1 + allResults.length) % allResults.length);
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(allResults.length - 1);
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      navigateToActive();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const native = event.nativeEvent as WebMcpSubmitEvent;
    if (native.agentInvoked && typeof native.respondWith === "function") {
      const submittedQuery = String(
        new FormData(event.currentTarget).get("q") ?? query,
      ).trim();
      setQuery(submittedQuery);
      setDebouncedQuery(submittedQuery);
      const matchedTeams = matchTeams(teams, submittedQuery).map((team) => ({
        name: team.name,
        conference: team.conference,
        record: team.record,
        href: `/teams/${team.slug}`,
      }));
      native.respondWith(
        Promise.resolve({
          query: submittedQuery,
          datasetSeason: 2026,
          totalResults: matchedTeams.length,
          teams: matchedTeams,
          sourceUrl: "https://dukefantasy.com/search",
        }),
      );
      return;
    }
    navigateToActive();
  }

  function chooseSuggestion(suggestion: string) {
    setQuery(suggestion);
    searchInputRef.current?.focus();
  }

  return (
    <div className="lt-page lt-search-page">
      <header className="lt-hero lt-search-hero">
        <div className="lt-hero__copy">
          <span className="lt-eyebrow">SEARCH DUKE FANTASY</span>
          <h1 className="font-display text-balance">Find the next useful answer.</h1>
          <p>Search all 32 NFL teams in the verified 2026 dataset.</p>
        </div>
      </header>

      <section className="lt-search-shell lt-section" aria-labelledby="site-search-heading">
        <h2 className="sr-only" id="site-search-heading">Site-wide search</h2>
        <form
          className="lt-search-form"
          aria-label="Site-wide search"
          toolname="search_duke_fantasy_nfl"
          tooldescription="Search all 32 NFL teams in the verified 2026 Duke Fantasy dataset (non-PII public lookup)."
          onSubmit={handleSubmit}
        >
          <SearchIcon aria-hidden="true" />
          <label className="sr-only" htmlFor="site-wide-search">Search teams</label>
          <input
            ref={searchInputRef}
            id="site-wide-search"
            name="q"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search teams"
            toolparamdescription="NFL team name, city, abbreviation or conference."
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            role="combobox"
            aria-autocomplete="list"
            aria-controls="site-search-results"
            aria-activedescendant={activeResultId}
            aria-expanded={Boolean(debouncedQuery)}
          />
          <span className="lt-search-shortcut" aria-hidden="true">↑↓ to move · Enter to open</span>
        </form>

        <div className="sr-only" aria-live="polite">
          {isDebouncing
            ? "Searching"
            : debouncedQuery
              ? `${allResults.length} results found`
              : "Enter a search query"}
        </div>

        {!debouncedQuery ? (
          <div className="lt-search-suggestions">
            <span className="lt-eyebrow">SUGGESTED SEARCHES</span>
            <p>Try a team, a city or a conference.</p>
            <div>
              {suggestions.map((suggestion) => (
                <button type="button" key={suggestion} onClick={() => chooseSuggestion(suggestion)}>
                  {suggestion}
                  <ArrowRight aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        ) : allResults.length ? (
          <div
            className="lt-search-results"
            id="site-search-results"
            role="listbox"
            aria-label="Search results"
            aria-busy={isDebouncing}
          >
            <div className="lt-search-group">
              <div className="lt-search-group__heading">
                <h2 className="font-display">Teams</h2>
                <span>{allResults.length}</span>
              </div>
              <div>
                {allResults.map((team, index) => (
                  <a
                    id={`site-search-result-${index}`}
                    className="lt-search-result"
                    href={`/teams/${team.slug}`}
                    key={team.slug}
                    role="option"
                    aria-selected={index === activeIndex}
                    data-active={index === activeIndex || undefined}
                    onMouseEnter={() => setActiveIndex(index)}
                    onFocus={() => setActiveIndex(index)}
                  >
                    <span className="lt-search-result__mark" aria-hidden="true"><TeamMark team={team} size="sm" /></span>
                    <span className="lt-search-result__copy">
                      <strong>{team.name}</strong>
                      <span>{team.conference} · {team.record}</span>
                    </span>
                    <ArrowRight aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="lt-empty-state lt-empty-state--search" role="status">
            <SearchIcon aria-hidden="true" />
            <h2 className="font-display">No results</h2>
            <p>No teams match “{debouncedQuery}”.</p>
          </div>
        )}
      </section>
    </div>
  );
}
