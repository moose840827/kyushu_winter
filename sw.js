const CACHE='kyushu-winter-v87',TILES='kyushu-tiles-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest'].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==TILES).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 let url=new URL(e.request.url);
 if(url.hostname==='tile.openstreetmap.org'){
  e.respondWith(caches.open(TILES).then(async cache=>{
   let hit=await cache.match(e.request);if(hit)return hit;
   try{let r=await fetch(e.request);if(r.ok||r.type==='opaque'){cache.put(e.request,r.clone());cache.keys().then(keys=>{if(keys.length>700)keys.slice(0,keys.length-600).forEach(k=>cache.delete(k))})}return r}
   catch(err){return new Response('',{status:504})}
  }));return;
 }
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{let copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(url.pathname.endsWith('.pdf')?new Response('PDF 尚未離線下載，請連網後再試',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}}):caches.match('./index.html')))));
});
