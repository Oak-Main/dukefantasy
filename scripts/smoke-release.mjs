import assert from "node:assert/strict";
import {writeFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {fetchReleaseResponse} from "./release-response.mjs";
const base=new URL(process.argv[2]??"https://dukefantasy.com");
const sourceCommit=execFileSync("git",["rev-parse","HEAD"],{cwd:new URL("..",import.meta.url),encoding:"utf8"}).trim();
const version="2026-12-29",revision="item103-editorial-1",checks=[];
async function get(path,expectedStatus=200) {
 const res=await fetchReleaseResponse(new URL(path,base),{version,revision,sourceCommit,expectedStatus,delayMs:6000});
 assert.equal(res.status,expectedStatus,path);
 for(const [header,value] of [["x-content-version",version],["x-content-revision",revision],["x-source-revision",sourceCommit],["x-content-type-options","nosniff"]])assert.equal(res.headers.get(header),value,path);
 assert.match(res.headers.get("x-robots-tag")??"",/noindex/);
 if(expectedStatus===503)assert.match(res.headers.get("cache-control"),/no-store/);
 checks.push({path,status:res.status,version,revision,sourceCommit});
 return res;
}
for(const [path,match] of [["/",/independent editorial/i],["/fantasy-desk",/Fantasy football basics/i],["/methodology",/Editorial methodology/i],["/data-sources",/data availability/i],["/about",/independent publisher/i],["/privacy",/Privacy policy/i],["/cookies",/Cookies/i],["/corrections",/Corrections/i],["/newsletter",/Newsletter unavailable/i]]) {
 const html=await (await get(path)).text();
 assert.match(html,match,path);
 assert.equal((html.match(/<h1[\s>]/g)??[]).length,1,path);
 assert.doesNotMatch(html,/SportsEvent|SportsTeam|Detroit defeated the New York Giants 17-10|toolautosubmit/i,path);
}
for(const path of ["/scores","/schedule","/injuries","/dfs","/stats","/games/401873011","/api/nfl-scoreboard","/api/injuries","/api/readiness","/feeds/coaching.xml","/dfs.md","/aeo/dfs.md","/logos/nyg.png","/_next/image?url=%2Flogos%2Fnyg.png"]) {
 const res=await get(path,503);assert.doesNotMatch(await res.text(),/Detroit defeated|SportsEvent|Michael Penix Jr\./i,path);
}
const health=await (await get("/api/health")).json();
assert.equal(health.liveData,"unavailable");assert.deepEqual(health.build,{commit:sourceCommit,dirty:false});
assert.match(await (await get("/robots.txt")).text(),/Disallow: \//);
assert.doesNotMatch(await (await get("/sitemap.xml")).text(),/\/scores|\/injuries|\/dfs/);
if(base.hostname==="dukefantasy.com"){
 const res=await fetch("https://www.dukefantasy.com/fantasy-desk",{redirect:"manual"});assert.equal(res.status,308);assert.equal(res.headers.get("location"),"https://dukefantasy.com/fantasy-desk");
}
const result={checkedAt:new Date().toISOString(),base:base.href,acceptance:"PASS",checks};
if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify(result,null,2)+"\n");
console.log("PASS editorial release checks",checks.length);
