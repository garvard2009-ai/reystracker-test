'use strict';
const CACHE_PREFIX='reys-tracker-test-shell-';
const CACHE=CACHE_PREFIX+'2026-12-25-v1';
const assets=['./','./index.html','./manifest.json','./firebase-config.js','./favicon.ico','./icon-192x192.png','./icon-512x512.png'];
const assetUrls=new Set(assets.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request; if(req.method!=='GET')return;
 const url=new URL(req.url); if(url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 // Only the app shell is cached. Never intercept or cache Firebase or Google sign-in/database requests.
 if(req.mode==='navigate'){
  if(url.pathname!==new URL('./',self.registration.scope).pathname&&url.pathname!==new URL('./index.html',self.registration.scope).pathname)return;
  event.respondWith(fetch(req).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(new URL('./index.html',self.registration.scope).href,copy)));}return response;}).catch(async()=>await caches.match(new URL('./index.html',self.registration.scope).href)||Response.error()));return;
 }
 if(!assetUrls.has(url.href))return;
 event.respondWith(fetch(req).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(req,copy)));}return response;}).catch(async()=>await caches.match(req)||Response.error()));
});
