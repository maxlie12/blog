import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const root = new URL("../../",import.meta.url);
const read=(path:string)=>readFileSync(new URL(path,root),"utf8");
test("learning manifest uses scoped standalone start and supported icons",()=>{
 const m=JSON.parse(read("public/learning-app.webmanifest"));
 assert.equal(m.start_url,"/learning");
 assert.equal(m.scope,"/learning");
 assert.equal(m.display,"standalone");
 assert.deepEqual(m.icons.map((i:{sizes:string})=>i.sizes),["192x192","512x512"]);
 const route=read("src/app/learning/app-icon/[size]/route.ts");
 for(const i of m.icons)assert.ok(route.includes('"'+i.sizes.split("x")[0]+'"'));
 assert.ok(read("src/app/learning/layout.tsx").includes("/learning/app-icon/180"));
});
test("offline worker only handles same-origin learning navigation and never caches personal content",async()=>{
 type MockEvent={request:{url:string;method:string;mode:string};respondWith:(p:Promise<Response>)=>void};
 const handlers:Record<string,(event:MockEvent)=>void>={};
 const origin="https://example.test";
 let requests=0;
 const ctx={self:{location:{origin},addEventListener:(name:string,fn:(event:MockEvent)=>void)=>{handlers[name]=fn;}},URL,Response,fetch:async()=>{requests++;throw new Error("offline");}};
 runInNewContext(read("public/max-learning-sw.js"),ctx);
 const send=(url:string,method="GET",mode="navigate"):Promise<Response>|undefined=>{
  const result:{reply?:Promise<Response>}={};
  handlers.fetch({request:{url,method,mode},respondWith:(p:Promise<Response>)=>{result.reply=p;}});
  return result.reply;
 };
 assert.equal(send(origin+"/api/attempt","POST"),undefined);
 assert.equal(send(origin+"/studio"),undefined);
 assert.equal(send("https://other.test/learning"),undefined);
 assert.equal(send(origin+"/learning","GET","cors"),undefined);
 assert.equal(requests,0);
 const response=await send(origin+"/learning/explore");
 assert.ok(response);
 assert.equal(response.status,503);
 assert.equal(response.headers.get("Cache-Control"),"no-store");
 assert.match(await response.text(),/offline/);
 assert.equal(requests,1);
});
test("reader artwork wired for cards and two reading scenes; MIT credit included",()=>{
 assert.equal((read("src/components/ReadExplore.tsx").match(/<PixelStoryArt/g)||[]).length,3);
 assert.match(read("public/licenses/pixelarticons.txt"),/Copyright \(c\) 2019 Gerrit Halfmann/);
});
