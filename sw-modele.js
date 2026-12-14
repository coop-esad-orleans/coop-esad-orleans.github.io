/* =========================================================
   APP LA COOP · fonctionnement hors connexion (service worker)
   ---------------------------------------------------------
   Fichier généré par outil-app.py à partir de sw-modele.js :
   ne pas modifier sw.js à la main.
   - Le site, les photos et les polices sont gardés dans le
     téléphone : le catalogue s'ouvre même sans réseau.
   - Pages et scripts : la version en ligne d'abord (pour avoir
     les nouveautés), la copie du téléphone si pas de réseau.
   - Le stock en direct (Supabase) n'est jamais mis en cache.
   ========================================================= */
const VERSION = "coop-__VERSION__";
const FICHIERS = __FICHIERS__;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname.endsWith("supabase.co")) return;                       // stock en direct : toujours le réseau

  // Photos, polices, icônes : la copie du téléphone d'abord (rapide, marche hors connexion)
  if (url.origin === location.origin && /\.(png|jpe?g|svg|ttf|ico)$/i.test(url.pathname)) {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then((r) => r || fetch(req).then((rep) => {
      const copie = rep.clone(); caches.open(VERSION).then((c) => c.put(req, copie)); return rep;
    })));
    return;
  }

  // Pages, styles, scripts (et la bibliothèque Supabase) : le réseau d'abord, la copie si pas de réseau
  if (url.origin === location.origin || url.hostname === "cdn.jsdelivr.net") {
    e.respondWith(fetch(req).then((rep) => {
      if (rep.ok) { const copie = rep.clone(); caches.open(VERSION).then((c) => c.put(req, copie)); }
      return rep;
    }).catch(() => caches.match(req, { ignoreSearch: true })
      .then((r) => r || (req.mode === "navigate" ? caches.match("./") : Response.error()))));
  }
});
