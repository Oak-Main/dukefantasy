import { brand } from "@/lib/config";
import { AnalyticsChoiceButton } from "./analytics-consent";
export function EditorialPolicyPage({ kind }: { kind: string }) {
  const content: Record<string, { eyebrow: string; title: string; intro: string; sections: [string, React.ReactNode][] }> = {
    about: {
      eyebrow: "INDEPENDENCE STATEMENT",
      title: "Built for the Sunday task, not the scroll.",
      intro: `${brand.name} is an independent publisher of educational fantasy-football guidance. Automated game data is currently unavailable pending publication permission.`,
      sections: [["What we value", "We value clear explanations, visible sources, corrections, and understandable uncertainty. Independent educational guidance must distinguish general league rules from source-dependent facts. We do not present an unavailable score, listing or projection as a verified current result."], ["What we do not do", "We do not bypass paywalls, fabricate live states, publish unsupported marks, guarantee picks, or present commercial ranking as editorial judgment. A successful data request is not evidence of publication permission. Historical source material is retained privately for verification rather than used as a public substitute."], ["Contact", <>To report an error, give us the page URL, the wording in question, and a source if one is available. We can review an independent explanation without reinstating unsupported data publication. General: <a href="mailto:hello@dukefantasy.com">hello@dukefantasy.com</a> · Social and community: <a href="mailto:socials@dukefantasy.com">socials@dukefantasy.com</a>.</>]],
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
        ["Affiliate and partner links", <>Previous editions included ticket and travel referrals. Referral listings are unavailable in the current editorial edition. If you visit another site, it is governed by its own policy. See our <a href="/affiliate-disclosure">affiliate disclosure</a>.</>],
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
      intro: "Effective December 24, 2026. Previous editions stored application preferences in the browser; analytics settings continue to be available.",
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
        ["Information, not advice", "Independent editorial guidance is for general information and entertainment. Scores, schedules, injury reports, projections and model outputs are unavailable. They can be wrong or out of date. They are not betting, financial or legal advice and do not guarantee any outcome. Check critical facts against the cited sources."],
        ["Analysis mode", <>The previous optional analysis mode was intended only for adults 21 and over; it is currently unavailable. It does not offer wagering or confirm that betting or DFS is legal where you are. You are responsible for following the law where you live. If gambling is causing you harm, see our <a href="/responsible-gaming">responsible gaming</a> page.</>],
        ["Independence", "Duke Fantasy is independent. It is not affiliated with or endorsed by the NFL, its teams or any sportsbook. Team names and marks belong to their owners."],
        ["Affiliate links", "Referral links are unavailable in this edition. Where restored, we may earn a commission. Other sites are responsible for their own terms and offers, which may be unavailable in your area."],
        ["Use of the site", "You may read and share links to our pages for personal, non-commercial use. Do not copy substantial parts of the site or scrape it in a way that disrupts it."],
        ["No warranty and limits", "The site is provided \"as is\", without warranties of any kind. To the extent the law allows, Oak and Main Developers LLC is not liable for losses arising from your use of the site, including any decisions you make based on its content."],
        ["Governing law and contact", <>These terms are governed by the laws of the State of California, USA. Questions: Oak and Main Developers LLC, 1223 Cleveland Ave, Suite 200, San Diego, CA 92103, USA, <a href="mailto:admin@oakandmain.dev">admin@oakandmain.dev</a>.</>],
        ["Changes", "When these terms change, the effective date at the top changes with it."],
      ],
    },
    "affiliate-disclosure": {
      eyebrow: "COMMERCIAL TRANSPARENCY",
      title: "Affiliate disclosure",
      intro: "Commercial referral listings are unavailable in the current editorial edition. Duke Fantasy may earn commissions on qualifying referrals if those features are lawfully restored. A tracked destination establishes a referral path; it does not establish earnings or a commission rate.",
      sections: [["Travel referrals", "Previous editions configured EconomyBookings and Qeeq car searches through Travelpayouts. Check the destination and nearby relationship notice before following a commercial link."], ["How links are labeled", "Partner links carry sponsored/nofollow attributes and are labeled near the action. Tracked and pending states are labeled honestly — a pending link is marked as such."], ["Editorial firewall", "Commercial compensation will never determine model probabilities, editorial ranking, source verification, or correction outcomes."], ["Partner swaps", "If a partner is denied or retired, its links are removed or swapped without touching editorial content — the affiliate layer is a single configuration module."]],
    },
    "responsible-gaming": {
      eyebrow: "INFORMATIONAL MODELS ONLY",
      title: "Responsible gaming",
      intro: "The preview does not accept wagers, direct users to an operator, or guarantee a result.",
      sections: [["Optional mode", "Odds and DFS features are currently unavailable."], ["Know the risk", "Probability and projection models are uncertain. Never chase losses or treat a projection as a promise."], ["Get help", "If gambling is causing harm to you or to someone close to you, call or text 1-800-GAMBLER (1-800-426-2537). The helpline is free and confidential, and it answers 24 hours a day, 7 days a week. It is run by the Council on Compulsive Gambling of New Jersey."]],
    },
  };
  const page = content[kind] ?? content.about;
  return <main><article id={kind}><header><h1>{page.title}</h1>{kind==="about"&&<p><time dateTime="2026-12-29">Last updated: December 29, 2026</time></p>}<p className={kind==="about"?"aeo-bluf":undefined}>{page.intro}{kind==="about"?" Oak and Main Developers LLC publishes independent educational guidance; historical mixed sports data, schedules, scores and player information are unavailable pending verified permission. The publisher retains private verification evidence and does not treat provider access as a publication grant.":""}</p></header>{kind==="about"&&<aside aria-label="Key facts" className="aeo-key-facts"><ul><li><strong>Data availability:</strong> Automated sports data is unavailable pending verified publication permission. <a href="https://dukefantasy.com/data-sources">Data policy</a>.</li><li><strong>Independent publisher:</strong> Oak and Main Developers LLC. <a href="https://dukefantasy.com/about">About Duke Fantasy</a>.</li></ul></aside>}{page.sections.map(([title,copy]) => <section key={title} id={title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/-$/,"")}><h2>{title}</h2><p>{copy}</p></section>)}</article></main>;
}
