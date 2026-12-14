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
const VERSION = "coop-20261214-141520";
const FICHIERS = [
  "./",
  "app-installer.js",
  "app.js",
  "catalogue-trad/en.js",
  "catalogue-trad/es.js",
  "catalogue-trad/fr.js",
  "catalogue-trad/ko.js",
  "catalogue-trad/uk.js",
  "catalogue-trad/zh.js",
  "images/acrylique.png",
  "images/affiche-ouverture.jpg",
  "images/app/apple-touch-icon.png",
  "images/app/favicon-48.png",
  "images/app/icone-192.png",
  "images/app/icone-512.png",
  "images/app/icone-maskable-512.png",
  "images/boite-a-idees.jpg",
  "images/carte-adherent.jpg",
  "images/equipe/aitana.jpg",
  "images/equipe/aleyna.jpg",
  "images/equipe/alice-f.jpg",
  "images/equipe/alice-r.jpg",
  "images/equipe/alyssia.jpg",
  "images/equipe/amandine.jpg",
  "images/equipe/amaury.jpg",
  "images/equipe/amaya.jpg",
  "images/equipe/amel.jpg",
  "images/equipe/anais.jpg",
  "images/equipe/ange.jpg",
  "images/equipe/antonin.jpg",
  "images/equipe/bao.jpg",
  "images/equipe/chloe.jpg",
  "images/equipe/dana.jpg",
  "images/equipe/dounia.jpg",
  "images/equipe/elisabeth.jpg",
  "images/equipe/emilie.jpg",
  "images/equipe/inesa.jpg",
  "images/equipe/jhanice.jpg",
  "images/equipe/julie.jpg",
  "images/equipe/lilou.jpg",
  "images/equipe/margot.jpg",
  "images/equipe/maryna.jpg",
  "images/equipe/mathilde.jpg",
  "images/equipe/mathis.jpg",
  "images/equipe/nolan.jpg",
  "images/equipe/nupelda.jpg",
  "images/equipe/oriane.jpg",
  "images/equipe/pauline.jpg",
  "images/equipe/sonia.jpg",
  "images/equipe/thalie.jpg",
  "images/equipe/ximena.jpg",
  "images/instagram-qr.png",
  "images/logo.png",
  "images/produits/agrafes.jpg",
  "images/produits/aquarelle-raisin.jpg",
  "images/produits/art-creation.jpg",
  "images/produits/artbook-a6.jpg",
  "images/produits/baguette-hetre.jpg",
  "images/produits/balsa.jpg",
  "images/produits/bande-platre.jpg",
  "images/produits/batons-colle-chaude.jpg",
  "images/produits/bic.jpg",
  "images/produits/bloc-aquarelle.jpg",
  "images/produits/bristol.jpg",
  "images/produits/calque.jpg",
  "images/produits/canson-xl.jpg",
  "images/produits/carnet-a4-90.jpg",
  "images/produits/carnet-noir.jpg",
  "images/produits/carton-bois.jpg",
  "images/produits/carton-gris.jpg",
  "images/produits/carton-plume.jpg",
  "images/produits/ciseaux.jpg",
  "images/produits/clairefontaine-a4.jpg",
  "images/produits/cocoon.jpg",
  "images/produits/colle-bleue.jpg",
  "images/produits/colle-bombe.jpg",
  "images/produits/colle-cleopatre.jpg",
  "images/produits/colle-gel-scotch.jpg",
  "images/produits/conqueror.jpg",
  "images/produits/conte-a-paris.jpg",
  "images/produits/crayon-faber-castell.jpg",
  "images/produits/crayon-papier.jpg",
  "images/produits/crayons-aquarelle.jpg",
  "images/produits/crayons-daler-rowney.jpg",
  "images/produits/crayons-polycolor.jpg",
  "images/produits/crayons-staedtler.jpg",
  "images/produits/crea-dessin-a4.jpg",
  "images/produits/double-face.jpg",
  "images/produits/equerre.jpg",
  "images/produits/estompe.jpg",
  "images/produits/fabriano-colore.jpg",
  "images/produits/feutre-brush.jpg",
  "images/produits/feutre-fin.jpg",
  "images/produits/fil-de-fer.jpg",
  "images/produits/fixatif.jpg",
  "images/produits/formes-structures.jpg",
  "images/produits/fusain.jpg",
  "images/produits/fusains-surfins.jpg",
  "images/produits/gant-decoupe.jpg",
  "images/produits/gomme-electrique.jpg",
  "images/produits/gomme.jpg",
  "images/produits/gouges.jpg",
  "images/produits/hahnemuhle.jpg",
  "images/produits/i-love-art.jpg",
  "images/produits/keaykolour.jpg",
  "images/produits/kit-poterie.jpg",
  "images/produits/kraft.jpg",
  "images/produits/lames-scalpel.jpg",
  "images/produits/lino.jpg",
  "images/produits/masquage.jpg",
  "images/produits/metre.jpg",
  "images/produits/micron.jpg",
  "images/produits/mines.jpg",
  "images/produits/nylon.jpg",
  "images/produits/olin.jpg",
  "images/produits/papier-autocollant.jpg",
  "images/produits/papier-couleur.jpg",
  "images/produits/papier-dessin-a4.jpg",
  "images/produits/papier-dessin-raisin.jpg",
  "images/produits/papier-glace.jpg",
  "images/produits/papier-noir.jpg",
  "images/produits/papier-photo.jpg",
  "images/produits/papier-ponce.jpg",
  "images/produits/papier-serigraphie.jpg",
  "images/produits/papiers-blancs.jpg",
  "images/produits/pastels-huile.jpg",
  "images/produits/pastels-secs.jpg",
  "images/produits/pate-fixe.jpg",
  "images/produits/pebeo-250.jpg",
  "images/produits/pince-dessin.jpg",
  "images/produits/pinceau.jpg",
  "images/produits/pinceaux-lot.jpg",
  "images/produits/pistolet-colle.jpg",
  "images/produits/plaque-decoupe.jpg",
  "images/produits/plume.jpg",
  "images/produits/pochette.jpg",
  "images/produits/pointe-graver.jpg",
  "images/produits/polypropylene.jpg",
  "images/produits/popset.jpg",
  "images/produits/porte-plume.jpg",
  "images/produits/portemine.jpg",
  "images/produits/posca.jpg",
  "images/produits/promarker.jpg",
  "images/produits/rapporteur.jpg",
  "images/produits/regle-metal.jpg",
  "images/produits/regle-plastique-75.jpg",
  "images/produits/reglet.jpg",
  "images/produits/rives.jpg",
  "images/produits/rotring-700.jpg",
  "images/produits/scalpel.jpg",
  "images/produits/scotch.jpg",
  "images/produits/sketch-note.jpg",
  "images/produits/sketchbook-a6.jpg",
  "images/produits/sketchbook-hardcover.jpg",
  "images/produits/spalter.jpg",
  "images/produits/staedtler-feutre.jpg",
  "images/produits/stylo-or-argent.jpg",
  "images/produits/taille-crayon.jpg",
  "images/produits/te.jpg",
  "images/produits/tipp-ex.jpg",
  "images/produits/toile.jpg",
  "images/produits/transparent.jpg",
  "images/produits/tube-transport.jpg",
  "index.html",
  "manifest.webmanifest",
  "membres.js",
  "polices/BowlbyOne-Regular.ttf",
  "polices/HankenGrotesk-ExtraLight.ttf",
  "polices/HankenGrotesk-SemiBold.ttf",
  "produits.js",
  "stock-live.js",
  "style.css",
  "traductions-plus.js",
  "traductions.js"
];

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
