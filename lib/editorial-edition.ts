// No mixed-data imports or generated inputs. Reviewed independent editorial only.
export const editorialVersion = "2026-12-29";
export const editorialRevision = "item103-editorial-1";
export const editorialPages = ["/","/fantasy-desk","/methodology","/data-sources","/about","/privacy","/cookies","/contact","/terms","/affiliate-disclosure","/responsible-gaming","/corrections","/newsletter"] as const;
export const editorialRoutes = new Set<string>(editorialPages);
export const editorialMirrors = new Set(["/","/fantasy-desk","/methodology","/data-sources","/about"]);
export function normalizedEditorialPath(path: string) {
  try { return decodeURIComponent(path).replace(/\\/g,"/").replace(/\/{2,}/g,"/").replace(/\/+$/,"") || "/"; }
  catch { return null; }
}
export function editorialDenied(path: string | null) {
  const api = path?.startsWith("/api") || path?.startsWith("/feeds");
  return new Response(api ? JSON.stringify({error:"temporarily_unavailable",source:"none",reason:"data_permission_unverified"}) : "This feature is unavailable pending data permission. Independent guidance remains available at /fantasy-desk.", {
    status:503,headers:{"Cache-Control":"no-store","CDN-Cache-Control":"no-store","X-Robots-Tag":"noindex","Content-Type":api?"application/json; charset=utf-8":"text/plain; charset=utf-8"}
  });
}
