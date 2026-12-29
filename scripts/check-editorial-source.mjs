import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
const root=path.resolve(fileURLToPath(new URL("..",import.meta.url)));
export function requireEditorialSource(){
 const allowed=new Set([
  "app/layout.tsx","app/page.tsx","app/[...slug]/page.tsx","app/not-found.tsx",
  "app/admin/page.tsx","app/chatgpt-auth.ts","app/robots.ts","app/sitemap.ts",
  "app/api/health/route.ts","app/api/injuries/route.ts","app/api/nfl-scoreboard/route.ts","app/api/providers/route.ts","app/api/readiness/route.ts","app/feeds/coaching.xml/route.ts","app/feeds/portal.xml/route.ts",
  "components/EditorialEdition.tsx","components/EditorialPolicyPage.tsx","components/analytics-consent.tsx",
  "lib/config.ts","lib/editorial-edition.ts","lib/analytics-consent.ts","lib/build-identity.ts","lib/release-readiness.ts",
  "worker/index.ts","worker/aeo.ts","worker/analytics-choice.ts",
  "app/globals.css","app/broadcast.css","app/watch.css","app/data-boards.css","app/long-tail.css"
 ]);
 const walk=(dir)=>readdirSync(dir,{withFileTypes:true}).flatMap(f=>f.isDirectory()?walk(path.join(dir,f.name)):[path.join(dir,f.name)]);
 const entries=walk(path.resolve(root,"app")).filter(f=>/\.(?:ts|tsx)$/.test(f)).map(f=>path.relative(root,f).split(path.sep).join("/")).concat("worker/index.ts");
 const visited=new Set();
 function inspect(rel){
   assert.ok(allowed.has(rel),"Unreviewed public dependency: "+rel);
   if(visited.has(rel))return;visited.add(rel);
   if(rel.endsWith(".css"))return;
   const contents=readFileSync(path.resolve(root,rel),"utf8");
   const references=ts.preProcessFile(contents,true,true).importedFiles;
   for(const i of references){
     const spec=i.fileName;
     if(!spec.startsWith(".")&&!spec.startsWith("@/"))continue;
     const stem=spec.startsWith("@/")?path.resolve(root,spec.slice(2)):path.resolve(root,path.dirname(rel),spec);
     const candidates=[stem,stem+".ts",stem+".tsx",stem+".js",stem+".mjs",path.join(stem,"index.ts"),path.join(stem,"index.tsx")];
     const file=candidates.find(f=>existsSync(f)&&!readdirMaybe(f));
     assert.ok(file,"Unresolved local import "+rel+": "+spec);
     inspect(path.relative(root,file).split(path.sep).join("/"));
   }
 }
 function readdirMaybe(file){try{readdirSync(file);return true}catch{return false}}
 for(const e of entries)inspect(e);
 const publicPaths=walk(path.resolve(root,"public")).map(f=>path.relative(root,f).split(path.sep).join("/"));
 const allowedPublic=/^public\/(?:favicon\.ico|llms\.txt|ads\.txt|[a-f0-9]{32}\.txt|\.well-known\/security\.txt)$/;
 assert.ok(publicPaths.every(f=>allowedPublic.test(f)),"Unreviewed public assets: "+publicPaths.filter(f=>!allowedPublic.test(f)).join(","));
 console.log("Independent editorial source gate:",visited.size,"dependencies,",publicPaths.length,"public assets");
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url))requireEditorialSource();
