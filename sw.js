const CACHE = 'clinic-v7';
const FILES = ['./index.html','./admin.html','./manifest.json'];
self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', e=>{ e.waitUntil(caches.keys().then(keys=>Promise.all(keys.map(k=>k!==CACHE?caches.delete(k):null))).then(()=>self.clients.claim())); });
self.addEventListener('fetch', e=>{
  if(e.request.method !== 'GET') return;
  if(e.request.url.includes('firestore') || e.request.url.includes('firebase') || e.request.url.includes('googleapis')){
    e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request).then(r=>r || fetch(e.request).then(res=>{
    let copy = res.clone();
    caches.open(CACHE).then(c=>c.put(e.request, copy));
    return res;
  }).catch(()=>caches.match('./index.html'))));
});
