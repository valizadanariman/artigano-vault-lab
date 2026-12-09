// Cache only the public application shell. No keys or records are persisted.
const CACHE='artigano-vault-lab-v1.0.0-perf4';
const ASSETS=['./','index.html','lab.js','register.js','manifest.webmanifest','assets/icon.svg','assets/icon-192.png','assets/icon-512.png','vendor/three.min.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('artigano-vault-lab-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===self.location.origin)e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));});
