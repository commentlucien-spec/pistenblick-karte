// Offline-Speicher. Die Dateiliste und die Kennung setzt vite.config.ts beim Bauen ein.
const KENNUNG = 'f1edb9a23298';
const DATEIEN = [
  "app.webmanifest",
  "assets/barlow-condensed-latin-700-normal-CFHEgImR.woff2",
  "assets/barlow-latin-500-normal-qb0mWLx0.woff2",
  "assets/barlow-latin-600-normal-DtvI2-pW.woff2",
  "assets/barlow-latin-700-normal-B52U5yrQ.woff2",
  "assets/index-CgKq_1vf.js",
  "assets/route-ILRYsr27.js",
  "assets/simulation-B3fwRw5s.js",
  "assets/svg-DcEo-RYT.css",
  "assets/svg-DfMW77yH.js",
  "gebiete/hasliberg/gelaende.json",
  "gebiete/hasliberg/panorama.json",
  "gebiete/hasliberg/panorama.svg",
  "gebiete/hasliberg/restaurants.json",
  "gebiete/hasliberg/status.json",
  "gebiete/hasliberg/strecken.json",
  "gebiete/hasliberg/wege.json",
  "icon-180.png",
  "icon-192.png",
  "icon-512.png",
  "./"
];
const VORSATZ = `pistenblick:${self.registration.scope}:`;
const NAME = VORSATZ + KENNUNG;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(NAME)
      .then((c) => c.addAll(DATEIEN.map((d) => new Request(d, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      // Den vorletzten Stand behalten: Eine offene Seite braucht vielleicht noch Dateien daraus.
      const alte = (await caches.keys()).filter((n) => n.startsWith(VORSATZ) && n !== NAME);
      await Promise.all(alte.slice(0, -1).map((n) => caches.delete(n)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  const start = e.request.mode === 'navigate' && /\/(index\.html)?$/.test(url.pathname);
  const suche = start ? self.registration.scope : e.request;
  e.respondWith(
    (async () => {
      const treffer = (await (await caches.open(NAME)).match(suche)) ?? (await caches.match(suche));
      return treffer ?? fetch(e.request);
    })(),
  );
});
