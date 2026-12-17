// Rave Generator 2 — app-scoped cache and explicit offline assets.
const CACHE='rave-generator-2-v36-isolated';
const PREFIX='rave-generator-2-';
const ASSETS=['./','./index.html','./icon.svg','./manifest.webmanifest','./vendor/lame.min.js'];
const ROOT=new URL(self.registration.scope);
const INDEX=new URL('index.html',ROOT).href;
const ALLOWED=new Set(ASSETS.map(path=>new URL(path,ROOT).pathname));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==ROOT.origin||!ALLOWED.has(url.pathname))return;
 const home=url.pathname===ROOT.pathname||url.pathname===new URL(INDEX).pathname;
 if(home){
  e.respondWith(fetch(req,{cache:'no-store'}).then(async res=>{
   if(res.ok&&!url.search){await caches.open(CACHE).then(c=>c.put(INDEX,res.clone())).catch(()=>{});}
   return res;
  }).catch(async()=>{const c=await caches.open(CACHE);return await c.match(INDEX)||Response.error();}));
 }else{
  e.respondWith(caches.open(CACHE).then(async c=>{
   const hit=await c.match(req);if(hit)return hit;
   const res=await fetch(req);if(res.ok&&!url.search)await c.put(req,res.clone()).catch(()=>{});
   return res;
  }));
 }
});
