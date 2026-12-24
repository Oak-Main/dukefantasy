/**
 * Google Analytics runs in Cloudflare Zaraz, outside this app. Two blocking
 * triggers there (docs/zaraz-consent-triggers.json) read the visitor's country
 * and this cookie, so an unanswered question sends nothing to Google.
 */
export const ANALYTICS_COOKIE = "df_analytics";
export const ANALYTICS_CHOICE_PATH = "/api/analytics-choice";
export type AnalyticsChoice = "yes" | "no";

/** EU and EEA members, the UK and Switzerland, with their territories that have their own country code. */
export const ASK_FIRST_COUNTRIES = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL",
  "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
  "AX", "GF", "GP", "MQ", "RE", "YT", "MF", "GI", "GG", "IM", "JE",
] as const;

const askFirst = new Set<string>(ASK_FIRST_COUNTRIES);

/** Unknown locations (missing, XX) and Tor (T1) are asked too. */
export function asksFirst(country: string | null | undefined): boolean {
  return !country || !/^[A-Z]{2}$/.test(country) || country === "XX" || askFirst.has(country);
}

export function analyticsChoiceFrom(cookieHeader: string | null): AnalyticsChoice | null {
  const value = cookieHeader?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${ANALYTICS_COOKIE}=`))?.slice(ANALYTICS_COOKIE.length + 1);
  return value === "yes" || value === "no" ? value : null;
}
