import { ABOUT_AEO_GUIDE, HOME_AEO_GUIDE, METHODOLOGY_AEO_GUIDE } from "@/lib/aeo-content";
import {
  broadcastAsOf,
  broadcastNote,
  coaches,
  fantasyNotes,
  games,
  getConferenceHub,
  getGame,
  getStadiumBySlug,
  getTeam,
  getTeamBySlug,
  portalEvents,
  radioAsOf,
  radioForTeam,
  stadiums,
  teams,
  tvRows,
  tvWeeks,
} from "@/lib/cfb-dataset";
import { brand } from "@/lib/config";
import { byeTeams, editionGames, refreshWeek } from "@/lib/content-refresh";
import { getFeatureEdition } from "@/lib/feature-editions";
import { cardGames, homepageData, siteTeams, tickerGames } from "@/lib/homepage-data";
import { injuryArchiveWeek } from "@/lib/injury-archive";
import { getRosterPlayerBySlug } from "@/lib/player-records";
import { divisionPlace, getTeamHubData } from "@/lib/team-hub";
import type { Team } from "@/lib/types";
import { AeoReferenceGuide } from "./AeoReferenceGuide";
import { AnalyticsChoiceButton } from "./analytics-consent";
import { BroadcastFooter } from "./broadcast/footer";
import { BroadcastHomepage } from "./broadcast/homepage";
import { ConfirmedPlayoffClinches } from "./confirmed-playoff-clinches";
import { DfsHubPage } from "./dfs-hub";
import { FantasyDeskPage } from "./fantasy-desk-page";
import { GameDayInactiveLists } from "./game-day-inactive-lists";
import { HubShell } from "./hub-shell";
import { InjuryArchivePage } from "./injury-archive-page";
import { InjuryReportPage } from "./injury-report-page";
import { LiveInjuries } from "./live-injuries";
import { Monogram } from "./monogram";
import { ContentSourcesPage, StatLeadersPage, TransactionsPage } from "./nfl-research-pages";
import { EmptyState, PageHeading } from "./page-parts";
import { PlayerRecordPage } from "./player-record-page";
import { Week14JacksonvilleAvailability } from "./week14-jacksonville-availability";
import { Week14SundayAvailability } from "./week14-sunday-availability";
import { Week15Availability } from "./week15-availability";
import { Week16Availability } from "./week16-availability";
import { Week17Availability } from "./week17-availability";

const teamFor = getTeam;

async function GameRoute({ gameId }: { gameId: string }) {
  const { GamePage } = await import("./game-page");
  const game = getGame(gameId) ?? games[0];
  const station = radioForTeam(game.homeTeamId);
  const stadium = getStadiumBySlug(game.venueSlug);
  return (
    <GamePage
      game={game}
      feature={getFeatureEdition(game.id) ?? null}
      away={teamFor(game.awayTeamId)}
      home={teamFor(game.homeTeamId)}
      radio={station?.station ? { station: station.station, frequency: station.frequency ?? "", market: station.market ?? "" } : null}
      parking={stadium ? { summary: stadium.parking.slice(0, 200), lastVerified: stadium.lastVerified } : null}
      injuryNotes={<>
        <LiveInjuries view="game" gameId={gameId} />
        <Week16Availability gameId={gameId} />
        <Week17Availability gameId={gameId} />
      </>}
      weekNotes={<>
        <Week15Availability gameId={gameId} />
        <GameDayInactiveLists gameId={gameId} />
        <ConfirmedPlayoffClinches gameId={gameId} />
        {gameId === "401873126" && (
          <section className="content-section" aria-labelledby="bills-week15-scenario">
            <h2 id="bills-week15-scenario">Buffalo clinches the AFC East</h2>
            <p>Buffalo secured the 2026 AFC East title with its 34–28 victory over Chicago on Saturday, Dec. 19. The Bills confirmed the division title in their postgame announcement.</p>
            <p><a href="https://www.buffalobills.com/news/buffalo-bills-clinch-2026-afc-east-title">Bills’ official division title announcement</a> · <a href="https://www.nfl.com/games/bears-at-bills-2026-reg-15">NFL Game Center</a> · <a href="https://media.nfl.com/content/dam/communications/football-communications/2026/playoff-scenarios/12%2015%2026%20-%20Week%2015%20Playoff%20Scenarios.pdf">NFL Week 15 playoff scenarios</a></p>
          </section>
        )}
        <Week14SundayAvailability gameId={gameId} />
        <Week14JacksonvilleAvailability matchupId={gameId} />
        {game.id === "401873109" && (
          <section className="content-section" aria-labelledby="vikings-patriots-inactives">
            <h2 id="vikings-patriots-inactives">Pregame inactive · Drake Maye</h2>
            <p>New England listed quarterback Drake Maye as inactive before the December 10 game.</p>
            <a href="https://www.patriots.com/news/week-14-inactives-vikings-at-patriots">Patriots’ official game-day inactive list</a>
          </section>
        )}
      </>}
    />
  );
}

function TeamsPage({ teamSlug }: { teamSlug?: string }) {
  const team = teamSlug ? getTeamBySlug(teamSlug) : undefined;
  if (team) return <TeamDetail team={team} />;

  return (
    <>
      <PageHeading
        eyebrow="2026 SEASON"
        title="All 32 NFL teams"
        description="Each team’s page has its full schedule, results, TV channels, current injuries and stadium."
      />
      <section className="team-directory content-section">
        {teams.map((item) => (
          <a href={`/teams/${item.slug}`} key={item.id}>
            <Monogram team={item} />
            <span><small>{divisionPlace(item.slug)?.name ?? item.conference}</small><strong>{item.name}</strong></span>
            <b>{item.record}</b>
          </a>
        ))}
      </section>
    </>
  );
}

async function TeamDetail({ team }: { team: Team }) {
  const { TeamHub } = await import("./team-hub/team-hub");
  return <TeamHub {...getTeamHubData(team)} />;
}

function RankingsPage() { return <StatLeadersPage />; }

function NewsletterPage() {
  return <PageHeading eyebrow="NEWSLETTER" title="No newsletter yet." description="Duke Fantasy does not collect email addresses or send email. This page will carry the sign-up form if a newsletter starts." actions={<a className="button button--gold" href="/scores">See this week’s scores</a>} />;
}

const correctionMail = `mailto:admin@dukefantasy.com?subject=${encodeURIComponent("Duke Fantasy correction")}&body=${encodeURIComponent("Page address:\n\nWhat is wrong:\n\nPublic source with the right information:\n")}`;

function CorrectionsPage() {
  return (
    <>
      <PageHeading eyebrow="CORRECTIONS" title="See something wrong? Tell us." description="Corrections are made by email. Name the page, what is wrong and a public source with the right information." actions={<a className="button button--gold" href={correctionMail}>Email a correction</a>} />
      <section className="content-section">
        <p>The button opens your email app with those three questions filled in, addressed to <a href="mailto:admin@dukefantasy.com">admin@dukefantasy.com</a>. Please leave out private medical details, private forum posts and paywalled articles.</p>
      </section>
    </>
  );
}

function MethodologyPage() {
  const cards = [
    ["Matchup concept", "A future production model would combine play value, pace, continuity, context, and uncertainty; no such trained model or validation artifact ships here."],
    ["Roster moves", "Transaction boards list verified roster moves with dates, positions, and source confidence. Destinations are never inferred and impact scores are not modeled."],
    ["Coaching concept", "Contract terms come from the 2026 head-coach contract compilation (dual-sourced where possible; private-school gaps stay null). Hot-seat context is not published and is never treated as a firing probability; buyout math runs only on user-supplied guarantee inputs."],
    ["DFS concept", "Floor, median, ceiling, volume, and availability projections would power the gated interface; none ship in this release. No trained projection model or backtest ships in this preview."],
  ];
  return (
    <AeoReferenceGuide
      guide={METHODOLOGY_AEO_GUIDE}
      headingLevel="h1"
      className="apex-citable apex-citable--page"
    >
      <section
        id="methodology-modules"
        className="method-grid content-section"
        aria-label="Model governance modules"
        data-aeo-interactive="true"
      >
        {cards.map(([title, copy], index) => <article id={index === 1 ? "portal" : index === 3 ? "coaching" : undefined} key={title}><span>0{index + 1}</span><h2>{title}</h2><p>{copy}</p><a href="/data-sources">Inspect source policy →</a></article>)}
      </section>
    </AeoReferenceGuide>
  );
}

function DesignSystemPage() {
  const tokens = [
    ["Night", "#07100D", "Primary field"],
    ["Press Box", "#10201A", "Raised surface"],
    ["Signal", "#F4C95D", "Primary action"],
    ["Field", "#9FD356", "Positive state"],
    ["Chalk", "#F1F5EC", "Primary text"],
    ["Fog", "#9BA9A1", "Secondary text"],
  ];
  return (
    <>
      <PageHeading
        eyebrow="LIVING PRODUCT LANGUAGE"
        title="Night Game Ledger"
        description="A compact system for dense Sunday information: high contrast, visible state, restrained motion, and utility before decoration."
      />
      <section className="design-system content-section">
        <article>
          <span className="eyebrow">COLOR TOKENS</span>
          <h2>One dark field, a disciplined signal palette.</h2>
          <div className="token-grid">
            {tokens.map(([name, value, use]) => (
              <div key={name}>
                <span className="token-swatch" style={{ background: value }} aria-hidden="true" />
                <strong>{name}</strong><code>{value}</code><small>{use}</small>
              </div>
            ))}
          </div>
        </article>
        <article>
          <span className="eyebrow">INTERACTION STATES</span>
          <h2>Actions say what will happen.</h2>
          <div className="component-row">
            <button className="button button--gold" type="button">Primary action</button>
            <a className="button button--ghost" href="/methodology">Secondary link</a>
            <button className="button button--ghost" type="button" disabled>Unavailable</button>
          </div>
          <p className="design-note">Keyboard focus is always visible. Disabled controls remain legible and pair with an explanation in product flows.</p>
        </article>
        <article>
          <span className="eyebrow">STATUS & PROVENANCE</span>
          <h2>State belongs next to the claim.</h2>
          <div className="component-row">
            <span className="provider-state provider-state--on">verified</span>
            <span className="provider-state provider-state--off">not configured</span>
            <span className="status status--live">demo state</span>
          </div>
          <p className="design-note">Dataset, modeled, verified, estimated, stale, and unavailable states never share the same visual treatment.</p>
        </article>
        <article>
          <span className="eyebrow">TYPE & SPACING</span>
          <h2 className="design-display">A scoreboard voice with editorial restraint.</h2>
          <p className="design-note">Display headlines compress; body copy breathes. The spacing scale is 4, 8, 12, 16, 24, 32, 48, and 72 pixels.</p>
        </article>
      </section>
    </>
  );
}

function DataSourcesPage() { return <ContentSourcesPage />; }

function PolicyPage({ kind }: { kind: string }) {
  const content: Record<string, { eyebrow: string; title: string; intro: string; sections: [string, React.ReactNode][] }> = {
    about: {
      eyebrow: "INDEPENDENCE STATEMENT",
      title: "Built for the Sunday task, not the scroll.",
      intro: `${brand.name} is a conference-neutral product concept for transparent utility, accessible models, and maintained gameday information.`,
      sections: [["What we value", "Speed, source visibility, corrections, calm monetization, and understandable uncertainty."], ["What we do not do", "No paywall bypasses, fabricated live states, unlicensed marks, guaranteed picks, autoplay, or commercial ranking disguised as editorial judgment."], ["Contact", <>General: <a href="mailto:hello@dukefantasy.com">hello@dukefantasy.com</a> · Social and community: <a href="mailto:socials@dukefantasy.com">socials@dukefantasy.com</a>.</>]],
    },
    privacy: {
      eyebrow: "PRIVACY POLICY",
      title: "Privacy policy",
      intro: "Effective December 24, 2026. What Duke Fantasy collects, why, and the choices you have.",
      sections: [
        ["Who runs Duke Fantasy", <>Duke Fantasy (dukefantasy.com) is operated by Oak and Main Developers LLC, 1223 Cleveland Ave, Suite 200, San Diego, CA 92103, USA. For anything on this page, or to exercise a privacy right, email <a href="mailto:privacy@dukefantasy.com">privacy@dukefantasy.com</a> or <a href="mailto:admin@oakandmain.dev">admin@oakandmain.dev</a>.</>],
        ["What stays in your browser", "There are no accounts. Your favourite teams (cfb-hub:favorites), your display mode (cfb-hub:mode) and the version of the analysis-mode notice you accepted (cfb-hub:disclosure-version) are saved in your browser's local storage on this device. The analysis-mode prompt asks you to confirm you are at least 21 and offers a broad region choice; that answer is not saved or sent to us, and we never ask for a birth date or precise location. Clearing this site's data removes these choices."],
        ["Analytics", "We use Google Analytics 4, loaded through Cloudflare Zaraz, to count page views. It records approximate location, device and browser type, the referring page and the pages you view, and sets first-party cookies holding a random identifier. Cloudflare Web Analytics also counts page views, without cookies. We do not use either to identify you and we do not sell this data. In the European Economic Area, the UK and Switzerland, and when we cannot tell where you are, Google Analytics runs only if you say yes. Anyone can turn it off on the cookies page."],
        ["Newsletter", "The newsletter page is in development. It does not send or store your email address; anything you enter stays in this browser session."],
        ["Affiliate and partner links", <>Some links on the Watch page are ticket and travel referrals. If you follow one, the destination may learn you came from this site and may set its own cookies under its own policy. See our <a href="/affiliate-disclosure">affiliate disclosure</a>.</>],
        ["Hosting", "The site runs on Cloudflare, which processes your IP address and request details to deliver and protect the site, under its own privacy policy."],
        ["Email you send", "If you email us, for example to report a correction, we receive your address and what you write, and use it only to reply and fix the issue."],
        ["Your choices and rights", <>We hold no account or profile for you, so there is usually nothing of yours to show, correct or delete. Write to <a href="mailto:privacy@dukefantasy.com">privacy@dukefantasy.com</a> and we will tell you plainly what exists. Depending on where you live, including California, you may have rights to access, correct or delete personal data and to opt out of its sale or sharing. We do not sell or share personal information.</>],
        ["Children", "Duke Fantasy is not directed at children under 13, and analysis mode is for adults 21 and over. We do not knowingly collect personal information from children."],
        ["Changes", "When this policy changes, the effective date at the top changes with it."],
      ],
    },
    cookies: {
      eyebrow: "BROWSER STORAGE",
      title: "Cookies and browser storage",
      intro: "Effective December 24, 2026. The application stores a few choices in this browser, and analytics sets first-party cookies.",
      sections: [["Application preferences", "cfb-hub:favorites stores your selected teams. cfb-hub:mode and cfb-hub:disclosure-version store the optional analysis-mode choice and disclosure version."], ["Analytics", "Google Analytics 4 runs through Cloudflare Zaraz and sets first-party cookies holding a random identifier. Cloudflare Web Analytics counts page views without cookies. In the European Economic Area, the UK and Switzerland, and when we cannot tell where you are, Google Analytics runs only if you say yes. Your answer is kept for six months in a cookie named df_analytics. The privacy policy has the details."], ["Your analytics choice", <><span>Say yes or no to Google Analytics at any time. A no also removes its cookies from this browser.</span><br /><AnalyticsChoiceButton /></>], ["Your controls", "You can remove saved preferences in your browser settings. Privacy questions can be sent to the published address privacy@dukefantasy.com."]],
    },
    contact: {
      eyebrow: "PUBLISHED CONTACTS",
      title: "Contact Duke Fantasy",
      intro: "Use the published addresses below for the relevant request.",
      sections: [["Privacy requests", <a key="privacy" href="mailto:privacy@dukefantasy.com">privacy@dukefantasy.com</a>], ["General questions", <a key="general" href="mailto:hello@dukefantasy.com">hello@dukefantasy.com</a>], ["Response time", "We answer privacy requests within 45 days, the time California law allows. We reply to other questions as soon as we can and do not promise a time."], ["Privacy rights requests", <>To use a privacy right, email <a href="mailto:privacy@dukefantasy.com">privacy@dukefantasy.com</a>. Say which right you mean: to see, correct or delete personal data, or to opt out of its sale or sharing. We hold no account or profile for you, so we will tell you plainly what exists. The <a href="/privacy">privacy policy</a> has the details.</>]],
    },
    terms: {
      eyebrow: "TERMS OF USE",
      title: "Terms of use",
      intro: "Effective November 18, 2026. These terms govern your use of Duke Fantasy (dukefantasy.com), operated by Oak and Main Developers LLC. By using the site you agree to them.",
      sections: [
        ["Information, not advice", "Scores, schedules, injury reports, projections and model outputs are for general information and entertainment. They can be wrong or out of date. They are not betting, financial or legal advice and do not guarantee any outcome. Check critical facts against the cited sources."],
        ["Analysis mode", <>The optional analysis mode, which shows market and DFS context, is for adults 21 and over. It does not offer wagering or confirm that betting or DFS is legal where you are. You are responsible for following the law where you live. If gambling is causing you harm, see our <a href="/responsible-gaming">responsible gaming</a> page.</>],
        ["Independence", "Duke Fantasy is independent. It is not affiliated with or endorsed by the NFL, its teams or any sportsbook. Team names and marks belong to their owners."],
        ["Affiliate links", "Some links are ticket and travel referrals, and we may earn a commission. Other sites are responsible for their own terms and offers, which may be unavailable in your area."],
        ["Use of the site", "You may read and share links to our pages for personal, non-commercial use. Do not copy substantial parts of the site or scrape it in a way that disrupts it."],
        ["No warranty and limits", "The site is provided \"as is\", without warranties of any kind. To the extent the law allows, Oak and Main Developers LLC is not liable for losses arising from your use of the site, including any decisions you make based on its content."],
        ["Governing law and contact", <>These terms are governed by the laws of the State of California, USA. Questions: Oak and Main Developers LLC, 1223 Cleveland Ave, Suite 200, San Diego, CA 92103, USA, <a href="mailto:admin@oakandmain.dev">admin@oakandmain.dev</a>.</>],
        ["Changes", "When these terms change, the effective date at the top changes with it."],
      ],
    },
    "affiliate-disclosure": {
      eyebrow: "COMMERCIAL TRANSPARENCY",
      title: "Affiliate disclosure",
      intro: "The Watch page includes ticket and travel referrals. Duke Fantasy may earn a commission on qualifying purchases through tracked links. A tracked destination establishes a referral path; it does not establish earnings or a commission rate.",
      sections: [["Travel referrals", "Configured travel destinations include EconomyBookings and Qeeq car searches through Travelpayouts. Check the destination and nearby relationship notice before following a commercial link."], ["How links are labeled", "Partner links carry sponsored/nofollow attributes and are labeled near the action. Tracked and pending states are labeled honestly — a pending link is marked as such."], ["Editorial firewall", "Commercial compensation will never determine model probabilities, editorial ranking, source verification, or correction outcomes."], ["Partner swaps", "If a partner is denied or retired, its links are removed or swapped without touching editorial content — the affiliate layer is a single configuration module."]],
    },
    "responsible-gaming": {
      eyebrow: "INFORMATIONAL MODELS ONLY",
      title: "Responsible gaming",
      intro: "The preview does not accept wagers, direct users to an operator, or guarantee a result.",
      sections: [["Optional mode", "Odds & DFS Mode requires a deliberate adult/coarse-jurisdiction attestation and can be turned off in one action."], ["Know the risk", "Probability and projection models are uncertain. Never chase losses or treat a projection as a promise."], ["Get help", "If gambling is causing harm to you or to someone close to you, call or text 1-800-GAMBLER (1-800-426-2537). The helpline is free and confidential, and it answers 24 hours a day, 7 days a week. It is run by the Council on Compulsive Gambling of New Jersey."]],
    },
  };
  const page = content[kind] ?? content.about;
  if (kind === "about") {
    return (
      <AeoReferenceGuide
        guide={ABOUT_AEO_GUIDE}
        headingLevel="h1"
        className="apex-citable apex-citable--page"
      >
        <section
          id="about-editorial-standards"
          className="policy-content content-section"
          aria-label="About Duke Fantasy editorial principles and contacts"
          data-aeo-interactive="true"
        >
          {page.sections.map(([title, copy]) => <article key={title}><h2>{title}</h2><p>{copy}</p></article>)}
        </section>
      </AeoReferenceGuide>
    );
  }
  return (
    <>
      <PageHeading eyebrow={page.eyebrow} title={page.title} description={page.intro} />
      <section className="policy-content content-section">
        {page.sections.map(([title, copy]) => <article key={title}><h2>{title}</h2><p>{copy}</p></article>)}
        {["privacy", "terms", "cookies", "about", "affiliate-disclosure"].includes(kind) ? null : <p className="legal-note">Generated draft language is not legal advice or final legal approval.</p>}
      </section>
    </>
  );
}

function CommercialPage({ kind }: { kind: "advertise" | "partnerships" | "media-kit" }) {
  const isAdvertise = kind === "advertise";
  const isKit = kind === "media-kit";
  return (
    <>
      <PageHeading
        eyebrow="PARTNERSHIP STUDIO"
        title={isAdvertise ? "Reach fans after the utility, never before it." : isKit ? "A trust-first media system." : "Build useful Sunday partnerships."}
        description="Display-ad and partnership inquiry features are staged. Existing ticket and travel referrals are described in the affiliate disclosure."
      />
      <section className="commercial-grid content-section">
        {[
          ["Scoreboard adjacency", "Reserved below primary utility, never disguised as a game card, with fixed dimensions to protect layout stability."],
          ["Gameday guides", "Contextual travel, parking, transit, ticket, and tourism opportunities subject to rights and destination review."],
          ["Newsletter studio", "Consent-based weekly, portal, playoff, coaching, and stadium segments with separate optional DFS content."],
          ["Research partnerships", "Provider, conference, event, and academic opportunities with commercial/editorial separation."],
        ].map(([title, copy]) => <article key={title}><span className="sponsor-placeholder">SPONSOR-SAFE ZONE</span><h2>{title}</h2><p>{copy}</p></article>)}
      </section>
      <section className="inquiry-band"><div><span className="eyebrow">NO LIVE SUBMISSION</span><h2>Partnership inquiry workflow is staged, not activated.</h2><p>Legal entity, inventory, rates, measurement, privacy, and approval owners must be configured first.{isKit ? <> Press and media inquiries: <a href="mailto:media@dukefantasy.com">media@dukefantasy.com</a>.</> : null}</p></div><a className="button button--light" href="/affiliate-disclosure">Read the commercial firewall</a></section>
    </>
  );
}

function CFPBracketPage() {
  return <><PageHeading eyebrow="NFL POSTSEASON" title="NFL playoff bracket" description="The NFL postseason has seven teams per conference. A verified seeding board with division and wild-card tiebreakers is not published yet." /><ConfirmedPlayoffClinches /><section className="content-section"><a href="/conferences">View current AFC and NFC division standings →</a></section></>;
}

function ConferenceHubPage({ slug }: { slug: string }) {
  const hub = getConferenceHub(slug);
  if (!hub) return <NotFoundPage />;
  return (
    <div className="apex-home" style={{ paddingTop: 32 }}>
      <div className="apex-container">
        <div className="apex-home-intro">
          <div>
            <span className="apex-eyebrow">CONFERENCE & DIVISION HUB · 2026 SEASON</span>
            <h1>{hub.name}</h1>
            <p>{hub.teams.length} teams · {hub.scheduledGames.filter((g) => g.status === "final").length} played · {hub.scheduledGames.filter((g) => g.status === "scheduled").length} scheduled</p>
          </div>
          <span className="apex-season-label"><span /><span className="apex-season-word">2026</span> SEASON</span>
        </div>
        {hub.topSPPlus.length > 0 ? (
          <div className="apex-lane">
            <div className="apex-lane-heading">
              <div><span className="apex-eyebrow">PRESEASON RATINGS</span><h2>Published ratings in the {hub.shortName}</h2></div>
              <a className="apex-text-link" href="/rankings">Full board →</a>
            </div>
            <div className="apex-rating-strip">
              {hub.topSPPlus.map(({ team, rank, overall }) => (
                <a key={team.id} href={`/teams/${team.slug}`} className="apex-rating-item">
                  <span>#{rank}</span>
                  <div><strong>{overall > 0 ? `+${overall.toFixed(1)}` : overall.toFixed(1)}</strong><small>{team.shortName}</small></div>
                </a>
              ))}
            </div>
          </div>
        ) : null}
        {hub.playoffContenders.length > 0 ? (
          <div className="apex-lane">
            <div className="apex-lane-heading"><div><span className="apex-eyebrow">PLAYOFF OUTLOOK</span><h2>Reported playoff odds</h2></div></div>
            <div className="apex-portal-grid" style={{ gridTemplateColumns: `repeat(${Math.min(hub.playoffContenders.length, 5)}, minmax(0, 1fr))` }}>
              {hub.playoffContenders.map(({ team, odds, outlet }) => (
                <a key={team.id} href={`/teams/${team.slug}`} className="apex-portal-card">
                  <div className="apex-portal-top"><Monogram team={team} /><div><h3>{team.shortName}</h3><span>{outlet}</span></div></div>
                  <div className="apex-portal-counts"><div><strong>{odds}</strong><span>playoff odds</span></div></div>
                </a>
              ))}
            </div>
          </div>
        ) : null}
        {hub.tvGamesThisWeek.length > 0 ? (
          <div className="apex-lane">
            <div className="apex-lane-heading">
              <div><span className="apex-eyebrow">ON TV</span><h2>Upcoming televised games</h2></div>
              <a className="apex-text-link" href="/watch">Full TV board →</a>
            </div>
            <div className="apex-horizontal">
              {hub.tvGamesThisWeek.map(({ game, network }) => (
                <a key={game.id} href={`/games/${game.id}`} className="apex-game-card">
                  <div className="apex-game-card-main">
                    <div className="apex-game-card-top"><span>{game.kickoffLabel}</span><span className="apex-badge apex-badge--gold">{network}</span></div>
                    <div className="apex-card-team"><Monogram team={teamFor(game.awayTeamId)} size="sm" /><span>{teamFor(game.awayTeamId).shortName}</span></div>
                    <div className="apex-card-team"><Monogram team={teamFor(game.homeTeamId)} size="sm" /><span>{teamFor(game.homeTeamId).shortName}</span></div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        ) : null}
        <div className="apex-lane">
          <div className="apex-lane-heading"><div><span className="apex-eyebrow">TEAMS</span><h2>All {hub.teams.length} teams</h2></div></div>
          <div className="apex-portal-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))" }}>
            {hub.teams.map((team) => (
              <a key={team.id} href={`/teams/${team.slug}`} className="apex-portal-card">
                <div className="apex-portal-top"><Monogram team={team} /><div><h3>{team.shortName}</h3><span>{team.record}</span></div></div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ConferenceDirectory() {
  const conferences = [...new Set(teams.map((team) => team.conference))];
  return (
    <>
      <PageHeading eyebrow="2026 SEASON" title="NFL teams by conference" description="Every AFC and NFC team with its 2026 record." />
      <section className="conference-grid content-section">{conferences.map((conference) => {
        const members = teams.filter((team) => team.conference === conference);
        return <article key={conference}><span className="eyebrow">{members.length} members</span><h2>{conference}</h2><div>{members.map((team) => <a href={`/teams/${team.slug}`} key={team.id}>{team.shortName}<b>{team.record}</b></a>)}</div></article>;
      })}</section>
    </>
  );
}

function NotFoundPage() {
  return <EmptyState title="That route is not in the field." copy="The URL may be old, incomplete, or intentionally unavailable." href="/scores" action="Return to scores" />;
}

/**
 * Renders on the server. The larger interactive pages are imported inside their own branch:
 * the build then gives each its own script file, so a visitor downloads only the page they open.
 */
export async function HubApp({
  path = "/",
  requestedWeek,
  homepageLead,
}: {
  path?: string;
  requestedWeek?: string | string[];
  homepageLead?: React.ReactNode;
}) {
  const normalizedPath = `/${path.split("?")[0].split("#")[0].replace(/^\/+|\/+$/g, "")}`.replace("//", "/");
  const parts = normalizedPath.split("/").filter(Boolean);
  const root = parts[0] ?? "";
  let content: React.ReactNode;

  if (!root) content = (
    <BroadcastHomepage
      data={homepageData}
      injuryWeek={cardGames.filter((game) => game.week === refreshWeek)}
      marquee={homepageLead}
      guide={<AeoReferenceGuide guide={HOME_AEO_GUIDE} />}
    />
  );
  else if (root === "scores") {
    const { ScoresPage } = await import("./scores-pages");
    content = <ScoresPage key={String(requestedWeek)} games={cardGames} broadcastAsOf={broadcastAsOf} requestedWeek={requestedWeek} />;
  }
  else if (root === "schedule") {
    const { SchedulePage } = await import("./scores-pages");
    content = (
      <SchedulePage
        games={cardGames}
        description={`All 272 regular-season fixtures are listed. Week ${refreshWeek} has ${editionGames.length} games and ${byeTeams.length} byes. Times are Eastern and later games may be flexed.`}
      />
    );
  }
  else if (root === "games" && parts[1]) content = <GameRoute gameId={parts[1]} />;
  else if (root === "transfer-portal" || root === "transactions") content = <TransactionsPage teamSlug={parts[1]} />;
  else if (root === "playoff-bracket") content = <CFPBracketPage />;
  else if (root === "coaching-carousel" || root === "coaches") {
    const { CoachingLedger } = await import("./coaching-ledger");
    content = <CoachingLedger coaches={coaches} teams={teams} initialCoachSlug={root === "coaches" ? parts[1] : undefined} />;
  }
  else if (root === "dfs") {
    content = (
      <DfsHubPage />
    );
  }
  else if (root === "x-and-ys") {
    const { XAndYsPage } = await import("./x-and-ys");
    content = <XAndYsPage teams={siteTeams} />;
  }
  else if (root === "injuries") {
    const archiveWeek = injuryArchiveWeek(parts[1]);
    content = archiveWeek ? <InjuryArchivePage week={archiveWeek} teams={siteTeams} /> : <InjuryReportPage />;
  }
  else if (root === "fantasy-desk") content = <FantasyDeskPage teams={siteTeams} />;
  else if (root === "teams") content = <TeamsPage teamSlug={parts[1]} />;
  else if (root === "players" && parts[1]) {
    content = (
      <PlayerRecordPage
        slug={parts[1]}
        portalEvents={portalEvents}
        fantasyNotes={fantasyNotes}
        rosterPlayer={getRosterPlayerBySlug(parts[1])}
        teams={teams}
      />
    );
  }
  else if (root === "conferences" && parts[1]) content = <ConferenceHubPage slug={parts[1]} />;
  else if (root === "conferences") content = <ConferenceDirectory />;
  else if (root === "stadiums") {
    const { StadiumDetail, StadiumDirectory } = await import("./stadium-pages");
    const stadium = parts[1] ? getStadiumBySlug(parts[1]) : undefined;
    content = stadium ? (
      <StadiumDetail stadium={stadium} team={teamFor(stadium.teamId)} />
    ) : (
      <StadiumDirectory stadiums={stadiums} teams={teams} />
    );
  }
  else if (root === "watch") {
    const { WatchPage } = await import("./broadcast/watch-page");
    content = (
      <WatchPage
        tvRows={tvRows}
        weeks={tvWeeks()}
        broadcastAsOf={broadcastAsOf}
        broadcastNote={broadcastNote}
        radioStations={teams.flatMap((team) => radioForTeam(team.slug) ?? [])}
        radioAsOf={radioAsOf}
        stadiums={stadiums}
        teams={siteTeams}
      />
    );
  }
  else if (root === "rankings" || root === "stats") content = <RankingsPage />;
  else if (root === "search") {
    const { SiteSearchPage } = await import("./site-search-page");
    content = <SiteSearchPage teams={siteTeams} />;
  }
  else if (root === "newsletter") content = <NewsletterPage />;
  else if (root === "methodology") content = <MethodologyPage />;
  else if (root === "data-sources") content = <DataSourcesPage />;
  else if (root === "corrections") content = <CorrectionsPage />;
  else if (["about", "privacy", "cookies", "contact", "terms", "affiliate-disclosure", "responsible-gaming"].includes(root)) content = <PolicyPage kind={root} />;
  else if (["advertise", "partnerships", "media-kit"].includes(root)) content = <CommercialPage kind={root as "advertise" | "partnerships" | "media-kit"} />;
  else if (root === "design-system") content = <DesignSystemPage />;
  else content = <NotFoundPage />;

  return (
    <HubShell
      path={normalizedPath}
      className={root === "teams" && parts[1] ? "app-shell app-shell--team" : "app-shell"}
      teams={siteTeams}
      tickerGames={tickerGames}
      footer={<BroadcastFooter />}
    >
      {content}
    </HubShell>
  );
}
