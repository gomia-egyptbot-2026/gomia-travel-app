/* Gomia Travel service worker: network-first so prices/content stay fresh. */
const CACHE='gomia-v20261229fixes1';
const CORE=['/','/manifest.json','/pwa.js','/icon-192.png','/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()).catch(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin!==self.location.origin)return;
  const net=fetch(r).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy)).catch(()=>{});return res;});
  if(r.mode==='navigate'){
    e.respondWith(Promise.race([net,new Promise((_,rej)=>setTimeout(()=>rej(new Error('net-timeout')),8000))]).catch(()=>caches.match(r).then(m=>m||caches.match('/')).then(m=>m||fetch(r))));
  }else{
    e.respondWith(net.catch(()=>caches.match(r).then(m=>m||Response.error())));
  }
});
