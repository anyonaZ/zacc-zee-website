// ZaccZee Tech: the installable site, readable offline.
// Pages: network first, so visitors always get the latest; the copy saved on each visit
// is shown when the signal drops, and /offline when a page was never opened.
// Built files (/_astro/, fonts, brand, images): cache first, since their names change
// whenever their content does. Form posts and other sites are never touched.
const VERSION = "zz-v5"; // bumped when cached files change in place (the glyph font, for the Inner Pyramid, 19 Nov)
const PAGES = `${VERSION}-pages`;
const FILES = `${VERSION}-files`;
const PRECACHE = ["/", "/offline", "/manifest.webmanifest", "/brand/icons/icon-192.png", "/fonts/zz-glyphs.woff2"];
const MAX_PAGES = 60;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(PAGES).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (const k of keys.slice(0, Math.max(0, keys.length - max))) await cache.delete(k);
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  if (req.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok) {
          const copy = res.clone();
          event.waitUntil(caches.open(PAGES).then((c) => c.put(url.pathname, copy)).then(() => trim(PAGES, MAX_PAGES)));
        }
        return res;
      } catch {
        return (await caches.match(url.pathname)) || (await caches.match("/offline")) || Response.error();
      }
    })());
    return;
  }

  if (/^\/(_astro|fonts|brand)\//.test(url.pathname) || /\.(png|jpe?g|webp|avif|svg|woff2)$/.test(url.pathname)) {
    event.respondWith((async () => {
      const hit = await caches.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) {
        const copy = res.clone();
        event.waitUntil(caches.open(FILES).then((c) => c.put(req, copy)));
      }
      return res;
    })());
  }
});
