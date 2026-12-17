/* =========================================================
   PAGE DE GESTION DU STOCK (bureau de la COOP)
   ---------------------------------------------------------
   - connexion par e-mail et mot de passe (comptes créés dans Supabase) ;
   - stock suivi par bouton de caisse SumUp ;
   - mise à jour en direct (ventes SumUp, autres membres connectés).
   ========================================================= */
const URL_SUPABASE = "https://dsnmsyjmjbwxvyzfjlgw.supabase.co";
const CLE_PUBLIQUE = "sb_publishable_pt8rFjoEIp2bp1CF3vZLVQ_zJRxF0R1";

const $ = (s) => document.querySelector(s);
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const client = window.supabase.createClient(URL_SUPABASE, CLE_PUBLIQUE);

let articles = new Map();     // nom_caisse -> ligne
let inconnus = [];
let filtreTuile = "";

const etatDe = (a) => (a.quantite == null ? "nc" : a.quantite <= 0 ? "rupture" : a.quantite <= a.seuil ? "peu" : "ok");
const LIBELLES = { nc: "Pas compté", rupture: "Épuisé", peu: "Presque épuisé", ok: "En stock" };

function toast(t) {
  const el = $("#toast"); el.textContent = t; el.hidden = false;
  clearTimeout(toast.m); toast.m = setTimeout(() => (el.hidden = true), 2600);
}

/* ---------- Connexion ---------- */
$("#form-connexion").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("#erreur-connexion").hidden = true;
  const { error } = await client.auth.signInWithPassword({ email: $("#email").value.trim(), password: $("#mdp").value });
  if (error) { $("#erreur-connexion").textContent = "Connexion refusée : vérifie l'adresse et le mot de passe."; $("#erreur-connexion").hidden = false; }
});
$("#deconnexion").addEventListener("click", () => client.auth.signOut());

client.auth.onAuthStateChange((_evt, session) => {
  const connecte = !!session;
  $("#ecran-connexion").hidden = connecte;
  $("#ecran-gestion").hidden = !connecte;
  $("#zone-compte").hidden = !connecte;
  if (connecte) { $("#qui").textContent = session.user.email; verifierBureau(); }
});

/* Un compte connecté mais absent de la liste du bureau ne peut rien modifier : on le dit et on déconnecte */
async function verifierBureau() {
  const { data, error } = await client.rpc("est_bureau");
  if (!error && data === false) {
    await client.auth.signOut();
    $("#erreur-connexion").textContent = "Ce compte n'est pas dans la liste du bureau de la COOP. Demande à un·e membre du bureau de t'ajouter.";
    $("#erreur-connexion").hidden = false;
    return;
  }
  demarrer();
}

/* ---------- Données ---------- */
let demarre = false;
async function demarrer() {
  if (demarre) return; demarre = true;
  await Promise.all([chargerArticles(), chargerInconnus(), chargerJournal(), chargerSynchro()]);
  client.channel("gestion-coop")
    .on("postgres_changes", { event: "*", schema: "public", table: "articles" }, (m) => {
      if (m.eventType === "DELETE") articles.delete(m.old.nom_caisse); else articles.set(m.new.nom_caisse, m.new);
      afficher(); chargerJournal();
    })
    .on("postgres_changes", { event: "*", schema: "public", table: "sumup_inconnus" }, () => chargerInconnus())
    .subscribe();
  setInterval(chargerSynchro, 30000);
}

async function chargerArticles() {
  const { data, error } = await client.from("articles").select("*").order("ordre");
  if (error) return toast("Erreur de lecture : " + error.message);
  articles = new Map(data.map((a) => [a.nom_caisse, a]));
  const ecrans = [...new Set(data.map((a) => a.ecran))];
  $("#filtre-ecran").innerHTML = `<option value="">Tous les écrans de caisse</option>` + ecrans.map((e) => `<option>${esc(e)}</option>`).join("");
  afficher();
}

async function chargerInconnus() {
  const { data } = await client.from("sumup_inconnus").select("*").order("derniere_vente", { ascending: false });
  inconnus = data || [];
  $("#bloc-inconnus").hidden = !inconnus.length;
  const options = [...articles.values()].map((a) => `<option value="${esc(a.nom_caisse)}">${esc(a.ecran)} · ${esc(a.nom_detaille)}</option>`).join("");
  $("#liste-inconnus").innerHTML = inconnus.map((i, k) => `
    <div class="inconnu">
      <div><strong>« ${esc(i.nom_sumup)} »</strong><br><small>${i.quantite_vendue} vendu(s) non décompté(s)${i.derniere_vente ? " · dernière vente " + new Date(i.derniere_vente).toLocaleString("fr-FR") : ""}</small></div>
      <select data-k="${k}"><option value="">Relier à l'article…</option>${options}</select>
      <button class="bouton" data-relier="${k}">Relier</button>
      <button class="lien" data-ignorer="${k}">Ignorer</button>
    </div>`).join("");
}
$("#liste-inconnus").addEventListener("click", async (e) => {
  const r = e.target.closest("[data-relier]"), ig = e.target.closest("[data-ignorer]");
  if (r) {
    const i = inconnus[r.dataset.relier]; const cible = $(`#liste-inconnus select[data-k="${r.dataset.relier}"]`).value;
    if (!cible) return toast("Choisis d'abord l'article.");
    const { error } = await client.from("alias").upsert({ nom_sumup: i.nom_sumup, nom_caisse: cible });
    if (error) return toast(error.message);
    await client.from("sumup_inconnus").delete().eq("nom_sumup", i.nom_sumup);
    toast("Relié : les prochaines ventes seront décomptées. Corrige le stock à la main si besoin.");
    chargerInconnus();
  }
  if (ig) { await client.from("sumup_inconnus").delete().eq("nom_sumup", inconnus[ig.dataset.ignorer].nom_sumup); chargerInconnus(); }
});

async function chargerJournal() {
  const { data } = await client.from("mouvements").select("*").order("quand", { ascending: false }).limit(25);
  const SRC = { sumup: "Vente caisse", remboursement: "Remboursement", gestion: "Correction", inventaire: "Inventaire" };
  $("#journal").innerHTML = (data || []).map((m) => `
    <li><span class="j-date">${new Date(m.quand).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}</span>
      <span class="j-src j-${m.source}">${SRC[m.source] || m.source}</span>
      <span class="j-nom">${esc(articles.get(m.nom_caisse)?.nom_detaille || m.nom_caisse)}</span>
      <strong class="${m.delta < 0 ? "moins" : "plus"}">${m.delta > 0 ? "+" : ""}${m.delta}</strong></li>`).join("") || "<li>Aucun mouvement pour l'instant.</li>";
}

async function chargerSynchro() {
  const { data } = await client.from("sync_etat").select("*");
  const e = Object.fromEntries((data || []).map((x) => [x.cle, x]));
  const lecture = e.derniere_lecture?.maj ? new Date(e.derniere_lecture.maj) : null;
  const erreur = e.derniere_erreur?.valeur;
  const vieux = !lecture || Date.now() - lecture > 5 * 60000;
  const p = $("#synchro-pastille");
  if (erreur) { p.className = "pastille rouge"; $("#synchro-titre").textContent = "Synchro SumUp en erreur"; $("#synchro-texte").textContent = erreur; }
  else if (vieux) { p.className = "pastille orange"; $("#synchro-titre").textContent = "Synchro SumUp en attente"; $("#synchro-texte").textContent = lecture ? "Dernière lecture des ventes : " + lecture.toLocaleString("fr-FR") : "Pas encore lancée (clé SumUp à configurer)."; }
  else { p.className = "pastille verte"; $("#synchro-titre").textContent = "Synchro SumUp active"; $("#synchro-texte").textContent = "Ventes de la caisse lues à " + lecture.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) + " · relue chaque minute"; }
}

/* ---------- Affichage ---------- */
// Pas de rafraîchissement pendant qu'on tape une quantité : on attend la fin de la saisie
let enAttente = false;
document.addEventListener("focusout", (e) => { if (enAttente && e.target.closest?.("#tableau")) { enAttente = false; setTimeout(afficher, 50); } });
function afficher() {
  if (document.activeElement && document.activeElement.closest?.("#tableau") && document.activeElement.tagName === "INPUT") { enAttente = true; return; }
  const liste = [...articles.values()].sort((a, b) => a.ordre - b.ordre);
  const nb = { rupture: 0, peu: 0, ok: 0, nc: 0 }; liste.forEach((a) => nb[etatDe(a)]++);
  for (const k in nb) $("#nb-" + k).textContent = nb[k];

  const q = $("#recherche").value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const ecran = $("#filtre-ecran").value, fe = $("#filtre-etat").value || filtreTuile;
  const vis = liste.filter((a) => {
    const t = (a.nom_detaille + " " + a.nom_caisse + " " + a.ecran).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const et = etatDe(a);
    return (!q || t.includes(q)) && (!ecran || a.ecran === ecran) &&
      (!fe || (fe === "alerte" ? et === "rupture" || et === "peu" : et === fe));
  });
  const groupes = {}; vis.forEach((a) => (groupes[a.ecran] ||= []).push(a));
  $("#tableau").innerHTML = Object.entries(groupes).map(([e, l]) => `
    <section class="groupe">
      <h3>${esc(e)} <span>${l.length}</span></h3>
      ${l.map(ligne).join("")}
    </section>`).join("") || `<p class="vide">Aucun article ne correspond.</p>`;
}

function ligne(a) {
  const et = etatDe(a), id = esc(a.nom_caisse);
  return `<div class="ligne etat-${et}" data-nom="${id}">
    <div class="l-nom"><strong>${esc(a.nom_detaille)}</strong><small>Caisse : ${esc(a.nom_caisse)}${a.produit_id ? "" : " · pas en ligne"}</small></div>
    <span class="badge b-${et}">${LIBELLES[et]}</span>
    <div class="l-qte">
      <button class="mini" data-delta="-1" title="Retirer 1">−1</button>
      <input type="number" min="0" class="qte" value="${a.quantite ?? ""}" placeholder="?" aria-label="Quantité en stock">
      <button class="mini" data-delta="1" title="Ajouter 1">+1</button>
      <button class="mini" data-delta="10" title="Ajouter 10">+10</button>
    </div>
    <label class="l-seuil">Seuil <input type="number" min="0" class="seuil" value="${a.seuil}"></label>
  </div>`;
}

/* ---------- Actions ---------- */
$("#tableau").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-delta]"); if (!b) return;
  const nom = b.closest(".ligne").dataset.nom;
  const { error } = await client.rpc("ajuster_stock", { p_nom: nom, p_delta: Number(b.dataset.delta), p_source: "gestion" });
  if (error) toast("Erreur : " + error.message);
});
$("#tableau").addEventListener("keydown", async (e) => {
  if (e.key !== "Enter") return;
  const champ = e.target, nom = champ.closest?.(".ligne")?.dataset.nom; if (!nom) return;
  champ.blur();
});
$("#tableau").addEventListener("change", async (e) => {
  const champ = e.target, nom = champ.closest(".ligne")?.dataset.nom; if (!nom) return;
  const v = champ.value === "" ? null : Math.max(0, parseInt(champ.value, 10));
  if (champ.classList.contains("qte")) {
    if (v == null) return;
    const { error } = await client.rpc("fixer_stock", { p_nom: nom, p_quantite: v });
    toast(error ? "Erreur : " + error.message : "Stock enregistré");
  }
  if (champ.classList.contains("seuil")) {
    const { error } = await client.from("articles").update({ seuil: v ?? 0 }).eq("nom_caisse", nom);
    toast(error ? "Erreur : " + error.message : "Seuil enregistré");
  }
});
$("#recherche").addEventListener("input", afficher);
$("#filtre-ecran").addEventListener("change", afficher);
$("#filtre-etat").addEventListener("change", () => { filtreTuile = ""; afficher(); });
document.querySelectorAll(".tuile").forEach((t) => t.addEventListener("click", () => {
  filtreTuile = filtreTuile === t.dataset.filtre ? "" : t.dataset.filtre; $("#filtre-etat").value = "";
  document.querySelectorAll(".tuile").forEach((x) => x.classList.toggle("actif", x.dataset.filtre === filtreTuile));
  afficher();
}));
