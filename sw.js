'use strict';
const CACHE_PREFIX='reys-tracker-test-shell-';
const CACHE=CACHE_PREFIX+'2026-12-26-v30';
const assets=["./","./index.html","./firebase-config.js","./manifest.json","./manifest.json?v=9","./favicon.ico","./favicon.ico?v=9","./icon-128x128.png","./icon-128x128.png?v=9","./icon-144x144.png","./icon-144x144.png?v=9","./icon-152x152.png","./icon-152x152.png?v=9","./icon-167x167.png","./icon-167x167.png?v=9","./icon-16x16.png","./icon-16x16.png?v=9","./icon-180x180.png","./icon-180x180.png?v=9","./icon-192x192.png","./icon-192x192.png?v=9","./icon-256x256.png","./icon-256x256.png?v=9","./icon-32x32.png","./icon-32x32.png?v=9","./icon-384x384.png","./icon-384x384.png?v=9","./icon-48x48.png","./icon-48x48.png?v=9","./icon-512x512.png","./icon-512x512.png?v=9","./icon-72x72.png","./icon-72x72.png?v=9","./icon-96x96.png","./icon-96x96.png?v=9","./icon-maskable-192x192.png","./icon-maskable-192x192.png?v=9","./icon-maskable-512x512.png","./icon-maskable-512x512.png?v=9"];
const assetUrls=new Set(assets.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(assets.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request; if(req.method!=='GET')return;
 const url=new URL(req.url); if(url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 // Only the app shell is cached. Never intercept or cache Firebase or Google sign-in/database requests.
 if(req.mode==='navigate'){
  if(url.pathname!==new URL('./',self.registration.scope).pathname&&url.pathname!==new URL('./index.html',self.registration.scope).pathname)return;
  const page=new URL('./index.html',self.registration.scope).href;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE).catch(()=>null);
    try{
      const response=await fetch(req,{cache:'no-store'});
      if(response.ok && cache){
        const copy=response.clone();
        event.waitUntil(cache.put(page,copy).catch(()=>{}));
      }
      if(response.status>=500 && cache)return (await cache.match(page))||response;
      return response;
    }catch{
      return (cache && await cache.match(page))||Response.error();
    }
  })());return;
 }
 if(!assetUrls.has(url.href))return;
 event.respondWith(fetch(req).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(req,copy)));}return response;}).catch(async()=>await caches.match(req)||Response.error()));
});
