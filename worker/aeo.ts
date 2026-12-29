/**
 * Native Cloudflare Worker Agent Experience (AX) layer for dukefantasy.com.
 *
 * Enforces Strict Zero-Telemetry Mode (no AEO_DB binding, HTTP 405 on /_aeo/attribution,
 * zero GA4 or D1 telemetry writes). Serves /llms.txt, /*.md, /aeo/*.md, and RFC 9110
 * quality-aware Accept: text/markdown from release-bound ASSETS on compiled routes.
 * Neither shared KV nor unversioned static assets establish publication rights.
 */

export interface AeoKvStore {
  get(key: string): Promise<string | null>;
}

export interface AeoAssetsFetcher {
  fetch(request: Request): Promise<Response>;
}

export interface AeoEnv {
  ASSETS?: AeoAssetsFetcher;
  AEO_MD_KV?: AeoKvStore;
  AEO_RELEASE_MIRRORS?: string;
}

export const CANONICAL_HOST = "dukefantasy.com";
export const CANONICAL_ORIGIN = `https://${CANONICAL_HOST}`;

/**
 * Compiled CITABLE routes with Markdown mirrors (kept aligned with aeo.config.json).
 * Only these routes emit Link: rel="alternate"; type="text/markdown" so crawlers
 * never follow advertised alternate links to 404 responses.
 */
export const MIRRORED_HTML_ROUTES: ReadonlySet<string> = new Set([
  "/",
  "/fantasy-desk",
  "/dfs",
  "/methodology",
  "/data-sources",
  "/about",
]);

const SAFE_MD_PATH =
  /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)*[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;

const NON_NEGOTIABLE_PREFIXES = [
  "/api/",
  "/feeds/",
  "/_next/",
  "/_vinext/",
  "/admin",
];

export function normalizeHost(hostname: string): string {
  return hostname.trim().toLowerCase().replace(/^www\./, "");
}

export function stripQueryAndHash(rawPath: string): string {
  const withoutQuery = rawPath.split(/[?#]/, 1)[0] ?? "/";
  const normalized = withoutQuery.startsWith("/") ? withoutQuery : `/${withoutQuery}`;
  return normalized.slice(0, 256);
}

export function canonicalMdPathFor(pathname: string): string {
  const clean = stripQueryAndHash(pathname);
  if (clean === "/" || clean === "") return "/index.md";
  if (clean.endsWith(".md")) return clean;
  return `${clean.replace(/\/+$/, "")}.md`;
}

/**
 * RFC 9110 quality-aware Accept negotiation for text/markdown.
 * Explicitly honors q=0 rejection (e.g. "text/html, text/markdown;q=0" -> false).
 */
export function acceptsMarkdown(request: Request): boolean {
  const accept = request.headers.get("Accept") || "";
  if (!accept) return false;
  let mdQ = -1;
  let htmlQ = -1;
  for (const rawRange of accept.split(",")) {
    const parts = rawRange
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length === 0) continue;
    const mediaType = parts[0].toLowerCase();
    if (mediaType !== "text/markdown" && mediaType !== "text/html") continue;
    let q = 1;
    for (const param of parts.slice(1)) {
      const [key, val] = param.split("=").map((item) => item.trim());
      if (key?.toLowerCase() === "q") {
        const parsed = Number.parseFloat(val ?? "");
        q = Number.isFinite(parsed) && parsed >= 0 && parsed <= 1 ? parsed : 0;
        break;
      }
    }
    if (mediaType === "text/markdown") {
      mdQ = Math.max(mdQ, q);
    } else {
      htmlQ = Math.max(htmlQ, q);
    }
  }
  return mdQ > 0 && mdQ >= htmlQ;
}

function releaseAssetPath(path: string): string | null {
  const canonical = path.startsWith("/aeo/") ? path.slice(4) : path;
  if (canonical === "/llms.txt" || [...MIRRORED_HTML_ROUTES].some(route => canonicalMdPathFor(route) === canonical)) {
    return "/_aeo_kv/release" + canonical;
  }
  return null;
}

async function lookupMarkdownMirror(
  env: AeoEnv,
  lookupPath: string,
  assetOrigin: string,
): Promise<string | null> {
  // The release workflow packages these exact mirrors alongside the Worker.
  // Never fall back to a stale shared KV value for a compiled release route.
  const packagedPath = releaseAssetPath(lookupPath);
  if (env.AEO_RELEASE_MIRRORS === "true" && packagedPath) {
    if (!env.ASSETS) return null;
    try {
      const res = await env.ASSETS.fetch(new Request(new URL(packagedPath, assetOrigin), { method: "GET" }));
      if (!res.ok || (res.headers.get("Content-Type") || "").toLowerCase().includes("text/html")) return null;
      const body = await res.text();
      return body.trim() ? body : null;
    } catch {
      return null;
    }
  }
  return null;
}

function markdownResponse(method: string, content: string): Response {
  return new Response(method === "HEAD" ? null : content, {
    status: 200,
    headers: {
      "Cache-Control": "public, max-age=300",
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Robots-Tag": "noindex",
      "X-Content-Type-Options": "nosniff",
      Vary: "Accept",
    },
  });
}

function isNonNegotiablePath(pathname: string): boolean {
  return NON_NEGOTIABLE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix),
  );
}

/**
 * Intercepts /_aeo/attribution (strict 405 zero-telemetry), /llms.txt, /*.md,
 * /aeo/*.md, and RFC 9110 quality-aware Accept: text/markdown.
 * Returns null when normal app-router handling should continue.
 */
export async function handleAeoRequest(
  request: Request,
  env: AeoEnv,
): Promise<Response | null> {
  const url = new URL(request.url);

  // Internal build assets must only be reached via the ASSETS binding.
  if (url.pathname === "/_aeo_kv" || url.pathname.startsWith("/_aeo_kv/")) {
    return new Response(null, { status: 404, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  }

  // Strict Zero-Telemetry Mode: refuse all attribution telemetry writes with HTTP 405.
  if (url.pathname === "/_aeo/attribution") {
    return new Response(null, {
      status: 405,
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  const isLlms = url.pathname === "/llms.txt";
  const isMdRoute = SAFE_MD_PATH.test(url.pathname);
  const isUnsafeMdAttempt =
    !isMdRoute &&
    (url.pathname.toLowerCase().endsWith(".md") || url.pathname.startsWith("/aeo/"));
  const wantMarkdown =
    acceptsMarkdown(request) && !isNonNegotiablePath(url.pathname);

  if (isLlms || isMdRoute || isUnsafeMdAttempt) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response(null, {
        status: 405,
        headers: {
          Allow: "GET, HEAD",
          "X-Robots-Tag": "noindex",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }
    if (isUnsafeMdAttempt || url.search) {
      return new Response(null, {
        status: 404,
        headers: {
          "X-Robots-Tag": "noindex",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }
  }

  if (
    isLlms ||
    isMdRoute ||
    (wantMarkdown && (request.method === "GET" || request.method === "HEAD"))
  ) {
    const lookupPath = isLlms ? "/llms.txt" : canonicalMdPathFor(url.pathname);
    if (isLlms || SAFE_MD_PATH.test(lookupPath)) {
      const content = await lookupMarkdownMirror(env, lookupPath, url.origin);
      if (content !== null) {
        return markdownResponse(request.method, content);
      }
      if (releaseAssetPath(lookupPath)) {
        return new Response(request.method === "HEAD" ? null : "Release mirror unavailable.", { status: 503, headers: { "Cache-Control": "no-store", "CDN-Cache-Control": "no-store", "X-Robots-Tag": "noindex", Vary: "Accept" } });
      }
    }

    if (isLlms || isMdRoute) {
      return new Response(null, {
        status: 404,
        headers: {
          "X-Robots-Tag": "noindex",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }
  }

  return null;
}

function appendVaryAccept(headers: Headers) {
  const existing = headers.get("Vary");
  if (!existing) {
    headers.set("Vary", "Accept");
    return;
  }
  const tokens = existing
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
  if (!tokens.includes("accept")) {
    headers.append("Vary", "Accept");
  }
}

/**
 * Decorates 200 text/html responses with Link alternate Markdown ONLY on compiled
 * mirrored routes, and deduplicated Vary: Accept on all 200 text/html responses.
 */
export function decorateHtmlResponse(
  request: Request,
  response: Response,
): Response {
  const contentType = response.headers.get("Content-Type") || "";
  if (response.status === 200 && contentType.toLowerCase().includes("text/html")) {
    const url = new URL(request.url);
    const headers = new Headers(response.headers);
    const cleanRoute = stripQueryAndHash(url.pathname).replace(/\/+$/, "") || "/";
    if (MIRRORED_HTML_ROUTES.has(cleanRoute)) {
      const mdPath = canonicalMdPathFor(cleanRoute);
      headers.append(
        "Link",
        `<${CANONICAL_ORIGIN}${mdPath}>; rel="alternate"; type="text/markdown"`,
      );
    }
    appendVaryAccept(headers);
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  return response;
}
