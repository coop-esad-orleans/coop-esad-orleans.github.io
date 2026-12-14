/* =========================================================
   APP LA COOP · installation sur le téléphone
   ---------------------------------------------------------
   - Active le mode hors connexion (sw.js).
   - Android / Chrome : le bouton « Installer » ouvre la
     fenêtre d'installation du téléphone.
   - iPhone / iPad (Safari) : Apple ne permet pas d'installer
     en un clic ; le bouton ouvre un petit guide en 3 gestes.
   - Rien ne s'affiche si l'app est déjà installée, ou si la
     bannière a été fermée (elle revient après 30 jours).
   ========================================================= */
(() => {
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    // Mise à jour automatique : dès qu'une nouvelle version est publiée,
    // le téléphone la télécharge et la page se recharge toute seule.
    const avaitUneVersion = !!navigator.serviceWorker.controller; // pas de rechargement au tout premier lancement
    let enregistrement = null;
    let rechargementPrevu = false;

    // On attend un moment calme : panier ou fiche fermés, personne en train d'écrire
    const occupe = () => {
      const el = document.activeElement;
      return document.body.classList.contains("bloque") ||
        (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA") && el.value);
    };
    const recharger = () => {
      if (document.visibilityState === "visible" && occupe()) { setTimeout(recharger, 3000); return; }
      location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!avaitUneVersion || rechargementPrevu) return;
      rechargementPrevu = true;
      recharger();
    });

    // Va voir s'il y a du nouveau en ligne
    const verifier = () => { if (enregistrement && navigator.onLine) enregistrement.update().catch(() => {}); };

    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" })
        .then((r) => { enregistrement = r; })
        .catch(() => {});
    });
    // Quand on revient dans l'app (elle était en arrière-plan), et toutes les 5 minutes
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") verifier(); });
    window.addEventListener("online", verifier);
    setInterval(verifier, 5 * 60 * 1000);
  }

  const dejaInstallee = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (dejaInstallee) { document.documentElement.classList.add("app-installee"); return; }

  const ua = navigator.userAgent;
  const estIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const estSafariIOS = estIOS && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
  const CLE = "la-coop-app-banniere";
  const fermeeRecemment = () => Number(localStorage.getItem(CLE) || 0) > Date.now() - 30 * 864e5;

  const banniere = document.getElementById("app-banniere");
  const guide = document.getElementById("app-guide-ios");
  const boutonsInstaller = document.querySelectorAll("[data-installer-app]");
  let invite = null;

  const montrer = (ok) => {
    boutonsInstaller.forEach((b) => (b.hidden = !ok));
    if (banniere) banniere.hidden = !ok || fermeeRecemment();
  };

  // Android / Chrome / Edge : le navigateur propose l'installation
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); invite = e; montrer(true); });
  window.addEventListener("appinstalled", () => { invite = null; montrer(false); });

  // iPhone / iPad dans Safari : on montre le guide
  if (estSafariIOS) montrer(true);

  async function installer() {
    if (invite) {
      invite.prompt();
      const { outcome } = await invite.userChoice;
      invite = null;
      if (outcome === "accepted") montrer(false);
    } else if (estIOS && guide) {
      if (!estSafariIOS) guide.classList.add("autre-navigateur");
      guide.hidden = false;
    }
  }
  boutonsInstaller.forEach((b) => b.addEventListener("click", installer));
  document.getElementById("app-banniere-fermer")?.addEventListener("click", () => {
    localStorage.setItem(CLE, String(Date.now())); banniere.hidden = true;
  });
  guide?.addEventListener("click", (e) => { if (e.target === guide || e.target.closest("[data-fermer-guide]")) guide.hidden = true; });
})();
