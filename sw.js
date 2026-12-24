const V = "gr-2569-12-24c", FONTS = "gr-fonts";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== FONTS).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin === location.origin){
    if (req.mode === "navigate"){
      e.respondWith(fetch(req).then(r => { if (r.ok){ const copy = r.clone(); caches.open(V).then(c => c.put("./index.html", copy)); } return r; })
        .catch(() => caches.match("./index.html", {ignoreSearch:true})));
      return;
    }
    e.respondWith(caches.match(req, {ignoreSearch:true}).then(hit => hit || fetch(req)));
    return;
  }
  if (/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(FONTS).then(async c => { const hit = await c.match(req); if (hit) return hit; const r = await fetch(req); c.put(req, r.clone()); return r; }));
  }
});
