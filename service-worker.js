// Basic offline cache for PWA
const CACHE = 'sections-todo-v1';
const ASSETS = [
  './', './index.html', './manifest.webmanifest', './service-worker.js',
  './icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))); self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method!=='GET') return;
  e.respondWith((async()=>{
    const cached = await caches.match(e.request); if (cached) return cached;
    try{
      const res = await fetch(e.request);
      const c = await caches.open(CACHE); c.put(e.request, res.clone());
      return res;
    } catch(err) {
      if (e.request.mode==='navigate') return caches.match('./index.html');
      return new Response('Offline', {status:503});
    }
  })());
});
