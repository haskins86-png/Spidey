/* Permet jugar sense connexió. Canvia la versió quan actualitzis el joc. */
const C='super-fil-v1',F=['./','index.html','game.js','veu.js','manifest.json','icon.svg','icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque')){const c=r.clone();caches.open(C).then(ch=>ch.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
