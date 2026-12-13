// Net nélküli működés: ha van net, a friss fájl jön, ha nincs vagy lassú, akkor a tárolt.
const TAR = 'hegymenet-1';
const FAJLOK = [
  './', 'style.css', 'abrak.js', 'szinkron.js', 'app.js', 'manifest.webmanifest', 'ikon-192.png', 'ikon-512.png',
  'adat/terv.js', 'adat/kerdesek.js', 'adat/leckek.js', 'adat/jatekok.js',
  'adat/proba-2024.js', 'adat/proba-2025.js', 'adat/proba-2026.js',
  'adat/kepek/2022-2-23-0.png', 'adat/kepek/2022-3-7-0.png', 'adat/kepek/2024-2-19-0.png',
  'adat/kepek/2024-3-12-0.png', 'adat/kepek/2025-2-24-0.png', 'adat/kepek/2025-2-25-0.png'
];
self.addEventListener('install', e => e.waitUntil(
  caches.open(TAR).then(c => c.addAll(FAJLOK.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('hegymenet-') && x !== TAR).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // a GitHub API-t nem tároljuk
  e.respondWith((async () => {
    const tar = await caches.open(TAR), tarolt = await tar.match(e.request, { ignoreSearch: true });
    const halo = fetch(e.request, { cache: 'no-cache' }).then(v => { if (v.ok && !u.search) tar.put(e.request, v.clone()); return v; });
    if (!tarolt) return halo;
    return Promise.race([halo.then(v => v.ok ? v : tarolt, () => tarolt), new Promise(r => setTimeout(() => r(tarolt), 2500))]);
  })());
});
