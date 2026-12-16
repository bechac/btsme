const CACHE='btsme-pwa-v3';
const CORE=['./','./index.html','./manifest.webmanifest','./app-icon.svg','./assets/station-epuration.jpg?v=20261216','./assets/etudiants-laboratoire.jpg','./assets/atelier-procedes.jpg?v=20261216','./assets/analyse-eau.jpg?v=20261216'];

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||new URL(request.url).origin!==location.origin)return;

  event.respondWith(
    fetch(request)
      .then(response=>{
        if(response.ok)caches.open(CACHE).then(cache=>cache.put(request,response.clone()));
        return response;
      })
      .catch(()=>caches.match(request).then(cached=>{
        if(cached)return cached;
        if(request.mode==='navigate')return caches.match('./index.html');
        throw new Error('Resource unavailable while offline');
      }))
  );
});
