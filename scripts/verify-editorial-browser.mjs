import assert from "node:assert/strict";
import {existsSync,readFileSync,readdirSync} from "node:fs";
import {join,resolve,extname,sep} from "node:path";
import {fileURLToPath} from "node:url";
import {Miniflare,convertV4MiniflareOptions} from "miniflare";
import {chromium} from "playwright";
import AxeBuilder from "@axe-core/playwright";
const root=fileURLToPath(new URL("..",import.meta.url));
const modulesRoot=resolve(root,"dist/server"),client=resolve(root,"dist/client");
const config=JSON.parse(readFileSync(join(root,"wrangler.deploy.jsonc"),"utf8"));
const scripts=readdirSync(modulesRoot,{recursive:true}).filter(e=>/\.m?js$/.test(String(e))&&e!=="index.js");
const mime={".md":"text/plain; charset=utf-8",".txt":"text/plain; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".ico":"image/x-icon"};
const runtime=new Miniflare(convertV4MiniflareOptions({
 modulesRoot,modules:["index.js",...scripts].map(e=>({type:"ESModule",path:join(modulesRoot,String(e))})),
 compatibilityDate:config.compatibility_date,compatibilityFlags:config.compatibility_flags,
 bindings:{AEO_RELEASE_MIRRORS:"true"},kvNamespaces:["AEO_MD_KV"],
 outboundService:()=>{throw Error("External provider request blocked")},
 serviceBindings:{ASSETS:request=>{
  const file=resolve(client,"."+decodeURIComponent(new URL(request.url).pathname));
  if(!file.startsWith(client+sep))return new Response("Denied",{status:403});
  try{return new Response(readFileSync(file),{headers:{"Content-Type":mime[extname(file)]??"application/octet-stream"}})}catch{return new Response("Missing",{status:404})}
 }}
}));
const chrome="C:/Program Files/Google/Chrome/Application/chrome.exe";
const browser=await chromium.launch({headless:true,...(existsSync(chrome)?{executablePath:chrome}:{})});
const origin="https://dukefantasy.com";
const allowed=["/","/fantasy-desk","/methodology","/data-sources","/about","/privacy","/cookies","/contact","/terms","/affiliate-disclosure","/responsible-gaming","/corrections","/newsletter"];
const denied=["/scores","/schedule","/injuries","/dfs","/stats","/games/401873011","/players/some-player","/api/nfl-scoreboard","/api/injuries","/api/readiness","/feeds/coaching.xml","/dfs.md","/aeo/dfs.md","/logos/nyg.png","/_next/image?url=%2Flogos%2Fnyg.png"];
try{
 const kv=await runtime.getKVNamespace("AEO_MD_KV");
 for(const path of ["/index.md","/dfs.md","/aeo/dfs.md"])await kv.put("dukefantasy.com"+path,"STALE_PROTECTED");
 for(const [name,viewport] of [["desktop",{width:1440,height:900}],["mobile",{width:390,height:844}]]){
  const context=await browser.newContext({viewport,serviceWorkers:"block"});
  await context.route("**/*",async route=>{
   const r=route.request();if(!r.url().startsWith(origin+"/"))return route.abort();
   const h=await r.allHeaders();h["x-forwarded-host"]="dukefantasy.com";h["x-forwarded-proto"]="https";
   const res=await runtime.dispatchFetch("http://localhost"+new URL(r.url()).pathname+new URL(r.url()).search,{method:r.method(),headers:h,body:r.postDataBuffer()??undefined});
   await route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())});
  });
  const page=await context.newPage();
  page.on("response",res=>{if(/\.(css|js)(\?|$)/.test(res.url())&&res.status()>=400)console.error("asset failed",res.status(),new URL(res.url()).pathname)});
  for(const path of allowed){
   const res=await page.goto(origin+path,{waitUntil:"domcontentloaded"});assert.equal(res.status(),200,path);
   assert.match(res.headers()["x-robots-tag"],/noindex/);
   assert.equal(await page.locator("h1").count(),1,path);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,path);
   for(const href of await page.locator("nav a").evaluateAll(els=>els.map(e=>e.getAttribute("href"))))assert.ok(allowed.includes(href),path+" internal navigation "+href);
   assert.doesNotMatch(await page.content(),/SportsEvent|SportsTeam|STALE_PROTECTED|Detroit defeated the New York Giants 17-10/);
   for(const schema of await page.locator('script[type="application/ld+json"]').allTextContents()){const data=JSON.parse(schema);assert.equal(data["@type"],"Organization")}
  }
  for(const path of denied){
   const res=await page.goto(origin+path,{waitUntil:"domcontentloaded"});assert.equal(res.status(),503,path);
   assert.match(res.headers()["cache-control"],/no-store/);
   assert.doesNotMatch(await page.content(),/STALE_PROTECTED|SportsEvent|Detroit defeated the New York Giants 17-10/);
  }
  await page.goto(origin+"/fantasy-desk",{waitUntil:"domcontentloaded"});
  assert.equal(await page.locator("body").evaluate(e=>getComputedStyle(e).backgroundColor),"rgb(7, 12, 20)","editorial stylesheet loaded");
  const results=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
  assert.deepEqual(results.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),[],name+" independent page accessibility");
  console.log(name,allowed.length,"allowed,",denied.length,"denied, axe PASS");
  await context.close();
 }
}finally{await browser.close();await runtime.dispose()}
