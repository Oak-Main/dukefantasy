import assert from "node:assert/strict";
import test from "node:test";
import {
  acceptsMarkdown,
  canonicalMdPathFor,
  decorateHtmlResponse,
  handleAeoRequest,
  stripQueryAndHash,
  type AeoEnv,
} from "../worker/aeo.ts";

test("canonicalMdPathFor and stripQueryAndHash normalize paths and strip queries", () => {
  assert.equal(canonicalMdPathFor("/"), "/index.md");
  assert.equal(canonicalMdPathFor("/fantasy-desk/"), "/fantasy-desk.md");
  assert.equal(canonicalMdPathFor("/methodology?week=14#top"), "/methodology.md");
  assert.equal(stripQueryAndHash("/scores?week=14&utm_source=test#top"), "/scores");
});

test("acceptsMarkdown enforces RFC 9110 quality weights and honors text/markdown;q=0 -> HTML", () => {
  assert.equal(
    acceptsMarkdown(new Request("https://dukefantasy.com/", { headers: { Accept: "text/markdown" } })),
    true,
  );
  assert.equal(
    acceptsMarkdown(
      new Request("https://dukefantasy.com/", {
        headers: { Accept: "text/markdown, text/html;q=0.9" },
      }),
    ),
    true,
  );
  assert.equal(
    acceptsMarkdown(
      new Request("https://dukefantasy.com/", {
        headers: { Accept: "text/html, text/markdown;q=0" },
      }),
    ),
    false,
  );
  assert.equal(
    acceptsMarkdown(
      new Request("https://dukefantasy.com/", {
        headers: { Accept: "text/html;q=0.9, text/markdown;q=0.5" },
      }),
    ),
    false,
  );
  assert.equal(
    acceptsMarkdown(
      new Request("https://dukefantasy.com/", {
        headers: { Accept: "text/markdown;q=0" },
      }),
    ),
    false,
  );
  assert.equal(
    acceptsMarkdown(new Request("https://dukefantasy.com/", { headers: { Accept: "text/html" } })),
    false,
  );
});

test("serves GET/HEAD /llms.txt, /*.md, /aeo/*.md, and Accept: text/markdown from release-bound ASSETS", async () => {
  const packaged = new Map<string, string>([
    ["/_aeo_kv/release/llms.txt", "# Duke Fantasy\n\n- [Home](https://dukefantasy.com/index.md)\n"],
    ["/_aeo_kv/release/index.md", '---\ntitle: "Duke Fantasy"\n---\n# Duke Fantasy\n'],
    ["/_aeo_kv/release/fantasy-desk.md", '---\ntitle: "Fantasy Desk"\n---\n# Fantasy Desk\n'],
  ]);
  const env: AeoEnv = {
    AEO_RELEASE_MIRRORS: "true",
    ASSETS: {
      async fetch(request) {
        const content = packaged.get(new URL(request.url).pathname);
        return new Response(content ?? "", {status:content ? 200 : 404, headers:{"Content-Type":"text/markdown"}});
      },
    },
  };

  const llms = await handleAeoRequest(new Request("https://dukefantasy.com/llms.txt"), env);
  assert.ok(llms);
  assert.equal(llms.status, 200);
  assert.equal(llms.headers.get("Content-Type"), "text/markdown; charset=utf-8");
  assert.equal(llms.headers.get("X-Robots-Tag"), "noindex");
  assert.equal(llms.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(llms.headers.get("Vary"), "Accept");
  assert.match(await llms.text(), /# Duke Fantasy/);

  const llmsHead = await handleAeoRequest(
    new Request("https://dukefantasy.com/llms.txt", { method: "HEAD" }),
    env,
  );
  assert.ok(llmsHead);
  assert.equal(llmsHead.status, 200);
  assert.equal(await llmsHead.text(), "");

  const deskAlias = await handleAeoRequest(
    new Request("https://dukefantasy.com/aeo/fantasy-desk.md"),
    env,
  );
  assert.ok(deskAlias);
  assert.equal(deskAlias.status, 200);
  assert.match(await deskAlias.text(), /# Fantasy Desk/);

  const deskDirect = await handleAeoRequest(
    new Request("https://dukefantasy.com/fantasy-desk.md"),
    env,
  );
  assert.ok(deskDirect);
  assert.equal(deskDirect.status, 200);

  const negotiated = await handleAeoRequest(
    new Request("https://dukefantasy.com/", {
      headers: { Accept: "text/markdown, text/html;q=0.9" },
    }),
    env,
  );
  assert.ok(negotiated);
  assert.equal(negotiated.status, 200);
  assert.equal(negotiated.headers.get("Content-Type"), "text/markdown; charset=utf-8");
  assert.equal(negotiated.headers.get("X-Robots-Tag"), "noindex");
  assert.equal(negotiated.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(negotiated.headers.get("Vary"), "Accept");

  // text/markdown;q=0 must pass through to HTML (returns null)
  const rejectedMd = await handleAeoRequest(
    new Request("https://dukefantasy.com/", {
      headers: { Accept: "text/html, text/markdown;q=0" },
    }),
    env,
  );
  assert.equal(rejectedMd, null);
});

test("allows packaged assets only and enforces 405/404 boundaries", async () => {
  const env: AeoEnv = {
    AEO_RELEASE_MIRRORS: "true",
    ASSETS: {
      async fetch(req: Request) {
        const path = new URL(req.url).pathname;
        if (path === "/_aeo_kv/release/methodology.md") {
          return new Response("# Methodology\n", {
            status: 200,
            headers: { "Content-Type": "text/markdown; charset=utf-8" },
          });
        }
        return new Response("<html>Not found</html>", {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        });
      },
    },
  };

  const fallback = await handleAeoRequest(
    new Request("https://dukefantasy.com/methodology.md"),
    env,
  );
  assert.ok(fallback);
  assert.equal(fallback.status, 200);
  assert.equal(fallback.headers.get("X-Robots-Tag"), "noindex");
  assert.equal(fallback.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(await fallback.text(), "# Methodology\n");

  const htmlFallback = await handleAeoRequest(
    new Request("https://dukefantasy.com/missing.md"),
    env,
  );
  assert.ok(htmlFallback);
  assert.equal(htmlFallback.status, 404);

  const postLlms = await handleAeoRequest(
    new Request("https://dukefantasy.com/llms.txt", { method: "POST" }),
    env,
  );
  assert.ok(postLlms);
  assert.equal(postLlms.status, 405);
  assert.equal(postLlms.headers.get("Allow"), "GET, HEAD");

  const queryMd = await handleAeoRequest(
    new Request("https://dukefantasy.com/index.md?x=1"),
    env,
  );
  assert.ok(queryMd);
  assert.equal(queryMd.status, 404);

  const apiReq = await handleAeoRequest(
    new Request("https://dukefantasy.com/api/health", {
      headers: { Accept: "text/markdown" },
    }),
    env,
  );
  assert.equal(apiReq, null);
});

test("enforces Strict Zero-Telemetry Mode: HTTP 405 on /_aeo/attribution across methods", async () => {
  for (const method of ["POST", "GET", "OPTIONS"]) {
    const res = await handleAeoRequest(
      new Request("https://dukefantasy.com/_aeo/attribution", {
        method,
        headers: method === "POST" ? { "Content-Type": "application/json" } : undefined,
        body: method === "POST" ? JSON.stringify({ source: "claude", page_path: "/" }) : undefined,
      }),
      {},
    );
    assert.ok(res);
    assert.equal(res.status, 405, `Expected 405 for ${method} /_aeo/attribution`);
    assert.equal(res.headers.get("X-Robots-Tag"), "noindex");
    assert.equal(res.headers.get("X-Content-Type-Options"), "nosniff");
    assert.equal(res.headers.get("Cache-Control"), "no-store");
  }
});

test("appends Link alternate Markdown ONLY on compiled mirrored HTML routes and Vary: Accept on all 200 HTML", () => {
  const mirroredReq = new Request("https://dukefantasy.com/fantasy-desk?week=14", {
    headers: { Accept: "text/html" },
  });
  const htmlRes = new Response("<!doctype html><html><body>ok</body></html>", {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
  const decoratedMirrored = decorateHtmlResponse(mirroredReq, htmlRes);
  assert.equal(
    decoratedMirrored.headers.get("Link"),
    '<https://dukefantasy.com/fantasy-desk.md>; rel="alternate"; type="text/markdown"',
  );
  assert.equal(decoratedMirrored.headers.get("Vary"), "Accept");

  const nonMirroredReq = new Request("https://dukefantasy.com/scores?week=14", {
    headers: { Accept: "text/html" },
  });
  const decoratedScores = decorateHtmlResponse(
    nonMirroredReq,
    new Response("<!doctype html><html><body>scores</body></html>", {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    }),
  );
  assert.equal(decoratedScores.headers.get("Link"), null);
  assert.equal(decoratedScores.headers.get("Vary"), "Accept");

  const jsonRes = decorateHtmlResponse(
    new Request("https://dukefantasy.com/api/health"),
    new Response('{"ok":true}', {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }),
  );
  assert.equal(jsonRes.headers.get("Link"), null);
});

test("unreleased, absent and failed packages cannot resurrect shared or static copies",async()=>{
  let reads=0,legacy=0;
  for(const mode of [undefined, "false", "true"]) {
    const env:AeoEnv={
      AEO_RELEASE_MIRRORS:mode,
      AEO_MD_KV:{async get(){reads++;return "old marketplace data";}},
      ASSETS:{async fetch(req) {
        if(mode!=="true"||!new URL(req.url).pathname.startsWith("/_aeo_kv/release/")) {
          legacy++;
          return new Response("old data");
        }
        throw new Error("offline");
      }},
    };
    for(const path of ["/llms.txt","/fantasy-desk.md","/aeo/index.md","/dfs.md","/old.md","/aeo/old.md"]) {
      const r=await handleAeoRequest(new Request("https://dukefantasy.com"+path,{headers:{Accept:"text/markdown"}}),env);
      assert.ok(r);
      assert.equal(r.status,(path.endsWith("old.md")||path==="/dfs.md")?404:503);
      assert.doesNotMatch(await r.text(),/old data/);
    }
  }
  assert.equal(reads,0);
  assert.equal(legacy,0);
});
