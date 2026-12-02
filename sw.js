// Network-first so new pages show up right away when online; the cached copy is used offline
// or when the site can't be reached (for example if Netlify pauses it).
const CACHE = "bom-study-v2";
const SHELL = ["./", "index.html", "styles.css", "app.js", "manifest.webmanifest", "icons/icon-192.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const fallback = async req => {
  const hit = await caches.match(req, { ignoreSearch: true });
  if (hit || req.mode !== "navigate") return hit;
  return (await caches.match("index.html")) || (await caches.match("./"));
};

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; }
      // Site paused or erroring: keep showing the copy saved on this phone if there is one.
      return fallback(e.request).then(r => r || res);
    }).catch(() => fallback(e.request).then(r => r || Response.error()))
  );
});
