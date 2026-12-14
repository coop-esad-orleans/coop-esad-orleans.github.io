/* =========================================================
   STOCK EN DIRECT
   ---------------------------------------------------------
   Lit le stock dans la base Supabase de la COOP, puis reste
   à l'écoute : chaque vente SumUp (synchro chaque minute) et
   chaque modification depuis la page de gestion s'affichent
   tout de suite sur le site, sans recharger la page.
   Le stock est suivi par bouton de caisse ; on additionne
   ici les boutons de chaque fiche et de chaque variante.
   La clé ci-dessous est PUBLIQUE (lecture seule) : on peut la
   laisser dans le site. Modifier le stock demande une connexion.
   ========================================================= */
(() => {
  const URL_SUPABASE = "https://dsnmsyjmjbwxvyzfjlgw.supabase.co";
  const CLE_PUBLIQUE = "sb_publishable_pt8rFjoEIp2bp1CF3vZLVQ_zJRxF0R1";
  if (!window.supabase || CLE_PUBLIQUE.startsWith("A_REMPLIR")) return;

  const client = window.supabase.createClient(URL_SUPABASE, CLE_PUBLIQUE);
  const lignes = new Map(); // nom_caisse -> { produit_id, variantes, quantite, seuil }

  window.STOCK_LIVE = {
    // État du stock d'une fiche (et d'une variante) : { etat: "ok" | "peu" | "rupture", n }
    // null si ces articles ne sont pas encore comptés (le site affiche alors « En stock »)
    pour(produitId, variante) {
      let n = 0, seuil = 0, compte = false;
      for (const l of lignes.values()) {
        if (l.produit_id !== produitId) continue;
        if (variante != null && l.variantes.length && !l.variantes.includes(variante)) continue;
        if (l.quantite == null) continue;
        compte = true; n += l.quantite; seuil = Math.max(seuil, l.seuil);
      }
      if (!compte) return null;
      return { etat: n <= 0 ? "rupture" : n <= seuil ? "peu" : "ok", n };
    },
  };

  let attente = null;
  const rafraichir = () => { clearTimeout(attente); attente = setTimeout(() => window.rafraichirStock && window.rafraichirStock(), 150); };

  async function charger() {
    const { data, error } = await client.from("articles").select("nom_caisse, produit_id, variantes, quantite, seuil");
    if (error) { console.warn("Stock en direct indisponible :", error.message); return; }
    lignes.clear();
    for (const l of data) lignes.set(l.nom_caisse, l);
    rafraichir();
  }

  client.channel("stock-coop")
    .on("postgres_changes", { event: "*", schema: "public", table: "articles" }, (msg) => {
      if (msg.eventType === "DELETE") lignes.delete(msg.old.nom_caisse);
      else lignes.set(msg.new.nom_caisse, msg.new);
      rafraichir();
    })
    .subscribe((statut) => { if (statut === "SUBSCRIBED") charger(); });

  // Au retour sur l'onglet (téléphone en veille…), on relit tout pour être sûr d'être à jour
  document.addEventListener("visibilitychange", () => { if (!document.hidden) charger(); });
  charger();
})();
