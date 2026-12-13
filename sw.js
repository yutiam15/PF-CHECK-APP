// เก็บไฟล์โปรแกรมไว้ในเครื่อง เพื่อเปิดใช้ได้โดยไม่ต้องต่อเน็ต
const CACHE = "fcheck-v22";
const FILES = ["./", "./index.html", "./manual.html", "./install.html", "./manifest.webmanifest",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-192-maskable.png", "./icons/icon-512-maskable.png", "./icons/pf-logo.webp",
    "fonts/Sarabun-Regular.ttf", "fonts/Sarabun-Bold.ttf"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("fcheck-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // หน้าเว็บ: ลองโหลดรุ่นใหม่จากเน็ตก่อน ไม่มีเน็ตใช้ที่เก็บไว้ · ไฟล์อื่น: ใช้ที่เก็บไว้ก่อน
  if (e.request.mode === "navigate") {
    const pn = new URL(e.request.url).pathname, key = pn.endsWith("/manual.html") ? "./manual.html" : pn.endsWith("/install.html") ? "./install.html" : "./index.html";
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(key, c)); } return r; })
      .catch(() => caches.open(CACHE).then(x => x.match(key))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(x => x.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
