const P='rea-timer-',C=P+'v10',F=['./','index.html','manifest.webmanifest','icon.svg','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
// Cache zuerst (startet sofort, auch bei schlechtem Netz), Aktualisierung im Hintergrund für den nächsten Start.
// Gespeichert werden nur gültige Antworten, nie Fehlerseiten oder Umleitungen.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const hit=caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}));
  const net=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{
    if(r.ok&&!r.redirected&&r.type==='basic')await (await caches.open(C)).put(e.request.url.split('?')[0],r.clone());
    return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(hit.then(r=>r||net.catch(()=>e.request.mode==='navigate'?caches.match('index.html').then(x=>x||Response.error()):Response.error())));
});
