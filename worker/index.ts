/** Cloudflare Worker entry point for the vinext-starter template. */
import { GET as denyScores } from "../app/api/nfl-scoreboard/route";
import { GET as denyInjuries } from "../app/api/injuries/route";
import { editorialRoutes, editorialMirrors, editorialDenied, normalizedEditorialPath, editorialVersion as refreshAsOf, editorialRevision as refreshRevision } from "../lib/editorial-edition";

import handler from "vinext/server/app-router-entry";


import { buildIdentity } from "../lib/build-identity";
import { ANALYTICS_CHOICE_PATH } from "../lib/analytics-consent";
import { handleAnalyticsChoice } from "./analytics-choice";
import {
  decorateHtmlResponse,
  handleAeoRequest,
  type AeoKvStore,
} from "./aeo";

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  AEO_MD_KV?: AeoKvStore;
  AEO_RELEASE_MIRRORS?: string;
  IMAGES: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: { format: string; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
  [key: string]: unknown;
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

function secureResponse(response: Response, url: URL, launchReady: boolean) {
  const secured = new Response(response.body, response);
  secured.headers.set("X-Content-Version", refreshAsOf);
  secured.headers.set("X-Content-Revision", refreshRevision);
  secured.headers.set("X-Source-Revision", buildIdentity.commit ?? "unknown");
  secured.headers.set(
    "Content-Security-Policy",
    "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' 'unsafe-inline' https://googletagmanager.com https://www.googletagmanager.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://www.google-analytics.com https://*.google-analytics.com; font-src 'self' data:; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://cloudflareinsights.com; media-src 'none'; worker-src 'self';",
  );
  secured.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  secured.headers.set("X-Content-Type-Options", "nosniff");
  secured.headers.set("X-Frame-Options", "DENY");
  secured.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), browsing-topics=()",
  );
  secured.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  // Indexing is gated on the production launch decision. Until every release
  // gate is ready, the site stays out of search engines. Preserve explicit
  // X-Robots-Tag headers (such as noindex on Markdown mirrors and /llms.txt).
  if (!launchReady && !secured.headers.has("X-Robots-Tag")) {
    secured.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }
  if (url.protocol === "https:") {
    secured.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains",
    );
  }
  return secured;
}

/**
 * NF-1 remediation: the app's admin identity comes from request headers that
 * were designed to be set by a trusted edge proxy — but no such proxy exists
 * on this deployment, so any client could set them and impersonate an
 * allowlisted operator. Strip them from every inbound request before the app
 * can read them; the admin console stays fail-closed until a real
 * authentication mechanism (e.g. Cloudflare Access) is wired in front.
 */
const TRUSTED_PROXY_HEADERS = [
  "oai-authenticated-user-email",
  "oai-authenticated-user-full-name",
  "oai-authenticated-user-full-name-encoding",
];

function stripSpoofableAuthHeaders(request: Request): Request {
  if (!TRUSTED_PROXY_HEADERS.some((name) => request.headers.has(name))) {
    return request;
  }
  const headers = new Headers(request.headers);
  for (const name of TRUSTED_PROXY_HEADERS) {
    headers.delete(name);
  }
  return new Request(request.url, {
    method: request.method,
    headers,
    body: request.body,
    redirect: "manual",
  });
}

// Image security config. SVG sources with .svg extension auto-skip the
// optimization endpoint on the client side (served directly, no proxy).
// To route SVGs through the optimizer (with security headers), set
// dangerouslyAllowSVG: true in next.config.js and uncomment below:
// const imageConfig: ImageConfig = { dangerouslyAllowSVG: true };

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    // The separate full-data launch remains held.
    const launchReady = false;
    const normalized = normalizedEditorialPath(url.pathname);
    if (normalized === "/_aeo_kv" || normalized?.startsWith("/_aeo_kv/")) return secureResponse(new Response(null,{status:404,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex"}}),url,launchReady);
    const mirrorRoute = normalized?.replace(/^\/aeo\//,"/").replace(/\.md$/,"");
    const isMirror = normalized?.endsWith(".md") && editorialMirrors.has(mirrorRoute === "/index" ? "/" : mirrorRoute ?? "");
    const isStatic = normalized && !normalized.includes("..") && (/^\/(?:assets|_next\/static)\/[A-Za-z0-9._/-]+\.(?:js|css|woff2?)$/.test(normalized) || ["/favicon.ico","/icon.png","/ads.txt","/.well-known/security.txt","/16dca2ec6b26e82cb0317e33085e0bc4.txt","/d390aee0a606d453b3585684871efd3e.txt"].includes(normalized));
    if (normalized === "/api/nfl-scoreboard" || normalized === "/api/injuries") {
      const denied = await (normalized === "/api/nfl-scoreboard" ? denyScores() : denyInjuries());
      return secureResponse(request.method === "HEAD" ? new Response(null,denied) : denied,url,launchReady);
    }
    if (!normalized || !(editorialRoutes.has(normalized) || isMirror || isStatic || ["/robots.txt","/sitemap.xml","/llms.txt"].includes(normalized) || ["/admin","/api/health",ANALYTICS_CHOICE_PATH,"/_aeo/attribution"].includes(normalized))) {
      const response = editorialDenied(normalized);
      return secureResponse(request.method==="HEAD"?new Response(null,response):response,url,launchReady);
    }


    if (url.hostname.toLowerCase() === "www.dukefantasy.com") {
      const canonicalUrl = new URL(request.url);
      canonicalUrl.protocol = "https:";
      canonicalUrl.hostname = "dukefantasy.com";
      canonicalUrl.port = "";
      return secureResponse(
        new Response(null, {
          status: 308,
          headers: {
            "Cache-Control": "public, max-age=3600",
            Location: canonicalUrl.toString(),
          },
        }),
        url,
        launchReady,
      );
    }

    // robots.txt is a build-time artifact that disallows everything. Once the
    // launch gates are ready, serve crawling rules from the Worker instead.
    if (url.pathname === "/robots.txt" && launchReady) {
      const body = [
        "User-agent: *",
        "Allow: /",
        "Disallow: /admin",
        "",
        `Sitemap: https://dukefantasy.com/sitemap.xml`,
        "",
      ].join("\n");
      return secureResponse(
        new Response(body, {
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        }),
        url,
        launchReady,
      );
    }

    if (url.pathname === ANALYTICS_CHOICE_PATH) {
      return secureResponse(await handleAnalyticsChoice(request), url, launchReady);
    }

    if (isStatic) {
      if (request.method !== "GET" && request.method !== "HEAD") return secureResponse(new Response(null,{status:405,headers:{"Cache-Control":"no-store","Allow":"GET, HEAD"}}),url,launchReady);
      const asset = await env.ASSETS.fetch(request);
      return secureResponse(asset,url,launchReady);
    }
    const aeoResponse = await handleAeoRequest(request, env);
    if (aeoResponse) {
      return secureResponse(aeoResponse, url, launchReady);
    }

    const response = await handler.fetch(stripSpoofableAuthHeaders(request), env, ctx);
    const decorated = decorateHtmlResponse(request, response);
    if (decorated.headers.get("content-type")?.includes("text/html")) { decorated.headers.set("Cache-Control","no-store"); decorated.headers.set("CDN-Cache-Control","no-store"); }
    return secureResponse(decorated, url, launchReady);
  },
};

export default worker;
