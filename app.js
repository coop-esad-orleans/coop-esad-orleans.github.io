/* =========================================================
   LA COOP · fonctionnement du site
   ========================================================= */

/* ----- Réglages à modifier ----- */
const REGLAGES = {
  // Boîte à idées : les messages arrivent ici, sans nom ni adresse de l'expéditeur
  // (transmis par le service gratuit FormSubmit, voir README)
  emailIdees: "lacoop.commandes@gmail.com",
  // Adresse qui reçoit les réservations
  email: "lacoop.commandes@gmail.com",
  // Créneaux d'ouverture (lundi = 1 … vendredi = 5), en heures décimales
  jours: [1, 2, 3, 4, 5],
  creneaux: [[13, 14], [15, 16]],
};

const CLE_PANIER = "la-coop-panier";
const etat = { categorie: "tout", recherche: "", tri: "defaut", enStock: false };
const choixCouleur = {}; // id produit -> index de la couleur choisie
let panier = lirePanier();

const $ = (sel) => document.querySelector(sel);
// Un prix absent (null) s'affiche « Prix en boutique »
const euros = (n) => n == null ? T("prixBoutique") : n.toLocaleString(LANGUES[langue].locale, { style: "currency", currency: "EUR" });
// Prix d'un produit pour une variante donnée (prixVariantes si les variantes ont des prix différents)
const prixDe = (p, variante) => (p.prixVariantes && variante != null && p.prixVariantes[variante] != null ? p.prixVariantes[variante] : p.prix);
// Prix de la variante choisie (index i dans p.couleurs)
const prixChoisi = (p, i) => prixDe(p, p.couleurs ? p.couleurs[i].nom : null);
// Prix d'une ligne de panier (null si le produit n'a pas encore de prix)
const prixLigne = (p, q, variante) => { const u = prixDe(p, variante); return u == null ? null : u * q; };
// Couleur du dessin : la teinte choisie, sauf pour les choix en texte (formats, grammages)
const couleurDessin = (p, i) => (p.couleurs && !p.choixTexte ? p.couleurs[i].hex : p.couleurFixe || "#e95a93");

/* ---------------------------------------------------------
   Langue : français par défaut, ou celle du téléphone de
   l'étudiant·e si on la propose. Le choix est mémorisé.
   --------------------------------------------------------- */
const CLE_LANGUE = "la-coop-langue";
let langue = (() => {
  const l = localStorage.getItem(CLE_LANGUE) || (navigator.language || "fr").slice(0, 2);
  return LANGUES[l] ? l : "fr";
})();
const T = (cle, ...args) => {
  const v = TEXTES[langue]?.[cle] ?? TEXTES.fr[cle];
  return typeof v === "function" ? v(...args) : v;
};
const nomProduit = (p) => PRODUITS_TRAD[langue]?.[p.id]?.[0] || p.nom;
const detailProduit = (p) => PRODUITS_TRAD[langue]?.[p.id]?.[1] || p.detail;
const nomCategorie = (c) => CATEGORIES_TRAD[langue]?.[c.id]?.[0] || c.nom;
const accrocheCategorie = (c) => CATEGORIES_TRAD[langue]?.[c.id]?.[1] || c.accroche;
const nomTeinte = (n) => TEINTES_TRAD[langue]?.[n] || n;
const nomBadge = (b) => BADGES_TRAD[langue]?.[b] || b;
const sansAccents = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/* ---------------------------------------------------------
   Visuels dessinés (SVG) quand il n'y a pas de photo
   --------------------------------------------------------- */
function visuel(type, c) {
  const trait = 'stroke="#1d1a1a" stroke-width="2.5" stroke-linejoin="round"';
  const formes = {
    tube: `<g transform="rotate(-28 60 60)">
        <rect x="52" y="12" width="16" height="12" rx="2" fill="#1d1a1a"/>
        <path d="M46 24h28v62l-4 12H50l-4-12z" fill="#fff" ${trait}/>
        <rect x="46" y="48" width="28" height="26" fill="${c}" ${trait}/>
        <path d="M48 98h24" ${trait}/></g>`,
    pot: `<rect x="34" y="30" width="52" height="14" rx="3" fill="#1d1a1a"/>
        <path d="M36 44h48v48a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6z" fill="#fff" ${trait}/>
        <rect x="36" y="58" width="48" height="26" fill="${c}" ${trait}/>`,
    pinceau: [0, 1, 2].map((i) => `<g transform="rotate(${-40 + i * 14} 60 60) translate(${i * 4 - 4} 0)">
        <rect x="56" y="40" width="8" height="70" rx="3" fill="${["#e95a93", "#efc95b", "#1d1a1a"][i]}" ${trait}/>
        <rect x="55" y="26" width="10" height="16" fill="#cfcac0" ${trait}/>
        <path d="M55 26c0-10 3-16 5-18 2 2 5 8 5 18z" fill="#3b2b22" ${trait}/></g>`).join(""),
    crayon: [0, 1, 2].map((i) => `<g transform="rotate(${-35 + i * 10} 60 60) translate(${i * 9 - 9} 0)">
        <rect x="54" y="24" width="12" height="74" fill="${c}" ${trait}/>
        <path d="M54 24l6-16 6 16z" fill="#e8c9a0" ${trait}/>
        <path d="M58 13l2-5 2 5z" fill="#1d1a1a"/></g>`).join(""),
    feutre: `<g transform="rotate(-30 60 60)">
        <rect x="50" y="22" width="20" height="72" rx="4" fill="#fff" ${trait}/>
        <rect x="48" y="78" width="24" height="24" rx="4" fill="${c}" ${trait}/>
        <path d="M54 22l3-10h6l3 10z" fill="#cfcac0" ${trait}/>
        <path d="M59 12l1-5 1 5z" fill="#1d1a1a"/></g>`,
    carnet: `<rect x="30" y="20" width="62" height="82" rx="4" fill="${c}" ${trait}/>
        <rect x="74" y="20" width="6" height="82" fill="#1d1a1a" opacity=".25"/>
        <rect x="40" y="38" width="30" height="14" rx="2" fill="#fff" ${trait}/>`,
    papier: [2, 1, 0].map((i) => `<rect x="${28 + i * 6}" y="${22 + i * 6}" width="58" height="76" fill="${i ? "#fff" : "#f7f3ea"}" ${trait}/>`).join("")
        + `<path d="M40 70c8-12 16 6 24-4s12 4 16-2" fill="none" stroke="#2f5bd3" stroke-width="4" stroke-linecap="round"/>`,
    plaque: `<path d="M20 74 L64 96 L104 68 L60 46 Z" fill="${c}" ${trait}/>
        <path d="M20 74 v8 L64 104 v-8 Z" fill="${c}" ${trait} style="filter:brightness(.85)"/>
        <path d="M64 96 v8 L104 76 v-8 Z" fill="${c}" ${trait} style="filter:brightness(.7)"/>
        <path d="M26 60 L64 80 L98 56 L60 36 Z" fill="${c}" ${trait} opacity=".9"/>`,
    cutter: `<g transform="rotate(-35 60 60)">
        <path d="M54 28h14v58a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4z" fill="#efc95b" ${trait}/>
        <path d="M56 28V14l10 6v8z" fill="#d9d6cf" ${trait}/>
        <rect x="58" y="44" width="6" height="14" rx="2" fill="#1d1a1a"/></g>`,
    regle: `<g transform="rotate(-30 60 60)">
        <rect x="18" y="50" width="84" height="20" rx="2" fill="#d9d6cf" ${trait}/>
        ${Array.from({ length: 11 }, (_, i) => `<path d="M${24 + i * 7.5} 50v${i % 2 ? 6 : 10}" stroke="#1d1a1a" stroke-width="2"/>`).join("")}</g>`,
    rouleau: `<ellipse cx="60" cy="60" rx="34" ry="34" fill="#efe1b8" ${trait}/>
        <ellipse cx="60" cy="60" rx="16" ry="16" fill="#fff" ${trait}/>
        <path d="M86 82l18 12" stroke="#efe1b8" stroke-width="14"/>`,
  };
  return `<svg viewBox="0 0 120 120" aria-hidden="true">${formes[type] || formes.papier}</svg>`;
}

/* ---------------------------------------------------------
   Rayons : menu + tuiles
   --------------------------------------------------------- */
// Objet dessiné dans chaque tuile de rayon : [forme, couleur]
const OBJETS_RAYONS = {
  dessin: ["crayon", "#e95a93"],
  feutres: ["feutre", "#efc95b"],
  peinture: ["pinceau", "#efc95b"],
  carnets: ["carnet", "#e95a93"],
  papiers: ["papier", "#efc95b"],
  maquette: ["plaque", "#e95a93"],
  gravure: ["cutter", "#efc95b"],
  colle: ["tube", "#efc95b"],
  outils: ["regle", "#efc95b"],
  papeterie: ["rouleau", "#e95a93"],
};

function afficherRayons() {
  // Barre des rayons : pastille de couleur + nom + nombre d'articles
  const boutons = [{ id: "tout", couleur: "conic-gradient(var(--rose) 0 25%, var(--jaune) 0 50%, #2f5bd3 0 75%, var(--encre) 0)" }, ...CATEGORIES]
    .map((c) => {
      const nb = c.id === "tout" ? PRODUITS.length : PRODUITS.filter((p) => p.categorie === c.id).length;
      const nom = c.id === "tout" ? T("toutVoir") : nomCategorie(c);
      return `<button data-categorie="${c.id}">
        <span class="rayon-pastille" style="background:${c.couleur}" aria-hidden="true"></span>${nom}<span class="rayon-nb">${nb}</span>
      </button>`;
    }).join("");
  $("#rayons").innerHTML = boutons;

  $("#tuiles").innerHTML = CATEGORIES.map((c) => {
    const nb = PRODUITS.filter((p) => p.categorie === c.id).length;
    const [forme, teinte] = OBJETS_RAYONS[c.id] || ["papier", "#fff"];
    return `<button class="tuile tuile-${c.id}" data-categorie="${c.id}" style="--fond:${c.couleur}">
      <span class="tuile-nom">${nomCategorie(c)}</span>
      <span class="tuile-accroche">${accrocheCategorie(c)}</span>
      <span class="tuile-nb">${T("nbProduits", nb)}<span class="tuile-fleche" aria-hidden="true">→</span></span>
      <span class="tuile-objet" aria-hidden="true">${visuel(forme, teinte)}</span>
    </button>`;
  }).join("");

  document.querySelectorAll("[data-categorie]").forEach((b) =>
    b.addEventListener("click", () => {
      choisirCategorie(b.dataset.categorie);
      // On descend jusqu'au catalogue, déjà filtré sur le rayon choisi
      $("#catalogue").scrollIntoView({ behavior: "smooth" });
    })
  );
}

function choisirCategorie(id) {
  etat.categorie = id;
  document.querySelectorAll("#rayons button").forEach((b) =>
    b.classList.toggle("actif", b.dataset.categorie === id)
  );
  const cat = CATEGORIES.find((c) => c.id === id);
  $("#titre-catalogue").textContent = cat ? nomCategorie(cat) : T("toutCatalogue");
  afficherProduits();
}

/* ---------------------------------------------------------
   Catalogue
   --------------------------------------------------------- */
function produitsFiltres() {
  const mots = sansAccents(etat.recherche).split(/\s+/).filter(Boolean);
  let liste = PRODUITS.filter((p) => {
    if (etat.categorie !== "tout" && p.categorie !== etat.categorie) return false;
    if (etat.enStock && toutEpuise(p)) return false;
    const cat = CATEGORIES.find((c) => c.id === p.categorie);
    const texte = sansAccents([p.nom, p.detail, nomProduit(p), detailProduit(p), p.categorie, nomCategorie(cat),
      ...(p.couleurs || []).flatMap((c) => [c.nom, nomTeinte(c.nom)])].join(" "));
    return mots.every((m) => texte.includes(m));
  });
  const tris = {
    "prix-croissant": (a, b) => (a.prix ?? Infinity) - (b.prix ?? Infinity),
    "prix-decroissant": (a, b) => (b.prix ?? -Infinity) - (a.prix ?? -Infinity),
    nom: (a, b) => nomProduit(a).localeCompare(nomProduit(b), langue),
  };
  if (tris[etat.tri]) liste = [...liste].sort(tris[etat.tri]);
  return liste;
}

const STOCKS = { ok: "stockOk", peu: "stockPeu", rupture: "stockRupture" };

/* ---------------------------------------------------------
   Stock en direct : stock-live.js remplit window.STOCK_LIVE
   à partir de la base Supabase (mise à jour par la caisse SumUp
   et la page de gestion). Sans connexion, on garde le champ
   « stock » de produits.js.
   --------------------------------------------------------- */
function etatStock(p, i) {
  const v = p.couleurs ? p.couleurs[i].nom : null;
  const s = window.STOCK_LIVE && window.STOCK_LIVE.pour(p.id, v);
  return s || { etat: p.stock, n: null };
}
// Un produit est épuisé si toutes ses variantes le sont
const toutEpuise = (p) => (p.couleurs || [null]).every((_, k) => etatStock(p, k).etat === "rupture");
const texteStock = (s) => (s.etat === "peu" && s.n != null ? T("stockReste", s.n) : T(STOCKS[s.etat]));
// Appelée par stock-live.js à chaque changement de stock
window.rafraichirStock = () => {
  afficherProduits();
  if (typeof ficheOuverte !== "undefined" && ficheOuverte) remplirFiche();
};

function carte(p) {
  const i = choixCouleur[p.id] || 0;
  const couleur = couleurDessin(p, i);
  const image = p.image
    ? `<img src="${p.image}" alt="${nomProduit(p)}" loading="lazy">`
    : visuel(p.visuel, couleur);
  const pastilles = p.couleurs
    ? `<div class="teintes ${p.choixTexte ? "teintes-texte" : ""}" role="group" aria-label="${T("teinteAria")}">
        ${p.couleurs.map((c, j) => p.choixTexte
          ? `<button class="teinte-texte ${j === i ? "choisie" : ""} ${etatStock(p, j).etat === "rupture" ? "epuisee" : ""}" data-teinte="${j}">${nomTeinte(c.nom)}</button>`
          : `<button class="teinte ${j === i ? "choisie" : ""} ${etatStock(p, j).etat === "rupture" ? "epuisee" : ""}" data-teinte="${j}" style="--teinte:${c.hex}" title="${nomTeinte(c.nom)}" aria-label="${nomTeinte(c.nom)}"></button>`
        ).join("")}
      </div>
      <p class="teinte-nom">${nomTeinte(p.couleurs[i].nom)}</p>`
    : "";
  const st = etatStock(p, i);
  const rupture = st.etat === "rupture";
  return `<article class="produit" data-id="${p.id}" tabindex="0" aria-label="${nomProduit(p)}">
    <div class="produit-visuel">
      ${p.badge ? `<span class="badge">${nomBadge(p.badge)}</span>` : ""}
      ${image}
    </div>
    <div class="produit-corps">
      <p class="produit-rayon">${nomCategorie(CATEGORIES.find((c) => c.id === p.categorie))}</p>
      <h3>${nomProduit(p)}</h3>
      <p class="produit-detail">${detailProduit(p)}</p>
      ${pastilles}
      <div class="produit-bas">
        <span class="prix ${prixChoisi(p, i) == null ? "prix-boutique" : ""}">${euros(prixChoisi(p, i))}</span>
        <span class="stock stock-${st.etat}">${texteStock(st)}</span>
      </div>
      <button class="bouton bouton-plein bouton-large ajouter" ${rupture ? "disabled" : ""}>
        ${rupture ? T("indisponible") : T("ajouter")}
      </button>
    </div>
  </article>`;
}

function afficherProduits() {
  const liste = produitsFiltres();
  $("#grille").innerHTML = liste.map(carte).join("");
  $("#nb-resultats").textContent = T("nbProduits", liste.length);
  $("#vide").hidden = liste.length > 0;
}

// Un seul écouteur pour toute la grille
$("#grille").addEventListener("click", (e) => {
  const fiche = e.target.closest(".produit");
  if (!fiche) return;
  const produit = PRODUITS.find((p) => p.id === fiche.dataset.id);

  const teinte = e.target.closest("[data-teinte]");
  if (teinte) {
    choixCouleur[produit.id] = Number(teinte.dataset.teinte);
    fiche.outerHTML = carte(produit);
    return;
  }
  if (e.target.closest(".ajouter")) {
    const couleur = produit.couleurs ? produit.couleurs[choixCouleur[produit.id] || 0].nom : null;
    ajouterAuPanier(produit.id, couleur);
    montrerToast(T("ajoute", `${nomProduit(produit)}${couleur ? " · " + nomTeinte(couleur) : ""}`));
    return;
  }
  // Partout ailleurs sur la carte : on ouvre la fiche produit
  ouvrirFiche(produit.id, fiche);
});
// Au clavier : Entrée sur une carte ouvre aussi la fiche
$("#grille").addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || !e.target.matches(".produit")) return;
  ouvrirFiche(e.target.dataset.id, e.target);
});

/* ---------------------------------------------------------
   Panier (gardé dans le navigateur)
   --------------------------------------------------------- */
function lirePanier() {
  try {
    const lu = JSON.parse(localStorage.getItem(CLE_PANIER)) || [];
    return lu.filter((l) => PRODUITS.some((p) => p.id === l.id));
  } catch {
    return [];
  }
}
function sauverPanier() {
  localStorage.setItem(CLE_PANIER, JSON.stringify(panier));
  afficherPanier();
}

function ajouterAuPanier(id, couleur) {
  const ligne = panier.find((l) => l.id === id && l.couleur === couleur);
  if (ligne) ligne.quantite++;
  else panier.push({ id, couleur, quantite: 1 });
  sauverPanier();
  const pastille = $("#compteur-panier");
  pastille.classList.remove("saute");
  void pastille.offsetWidth; // relance l'animation
  pastille.classList.add("saute");
}

function afficherPanier() {
  const nb = panier.reduce((s, l) => s + l.quantite, 0);
  $("#compteur-panier").textContent = nb;
  $("#panier-compte").textContent = nb;
  $("#panier-compte").hidden = nb === 0;

  if (!panier.length) {
    $("#panier-lignes").innerHTML = `<div class="panier-vide">
      <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 24h44l-5 28a4 4 0 0 1-4 3H19a4 4 0 0 1-4-3z" fill="#efc95b" stroke="#1d1a1a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M22 24l8-14M42 24l-8-14" fill="none" stroke="#1d1a1a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M24 34v12M32 34v12M40 34v12" fill="none" stroke="#1d1a1a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>
      <p class="panier-vide-titre">${T("panierVide")}</p>
      <p>${T("panierVideSous")}</p>
      <button class="bouton bouton-plein" id="panier-vers-catalogue">${T("voirCatalogue")}</button>
    </div>`;
    $("#panier-vers-catalogue").onclick = () => { ouvrirPanier(false); $("#catalogue").scrollIntoView({ behavior: "smooth" }); };
  } else {
    $("#panier-lignes").innerHTML = panier.map((l, i) => {
      const p = PRODUITS.find((x) => x.id === l.id);
      const teinte = !p.choixTexte && p.couleurs && p.couleurs.find((c) => c.nom === l.couleur);
      const mini = p.image ? `<img src="${p.image}" alt="">` : visuel(p.visuel, teinte ? teinte.hex : p.couleurFixe || "#e95a93");
      return `<div class="ligne" data-index="${i}">
        <div class="ligne-visuel">${mini}</div>
        <div class="ligne-infos">
          <p class="ligne-nom">${nomProduit(p)}</p>
          ${l.couleur ? `<p class="ligne-couleur">${nomTeinte(l.couleur)}</p>` : ""}
          <div class="quantite">
            <button data-action="moins" aria-label="${T("retirerUn")}">−</button>
            <span>${l.quantite}</span>
            <button data-action="plus" aria-label="${T("ajouterUn")}">+</button>
          </div>
        </div>
        <div class="ligne-prix">
          <strong>${euros(prixLigne(p, l.quantite, l.couleur))}</strong>
          <button class="lien" data-action="suppr">${T("retirer")}</button>
        </div>
      </div>`;
    }).join("");
  }
  $("#total").textContent = texteTotal();
  $("#reserver").disabled = !panier.length;
  $("#carte-case").classList.toggle("cochee", ajoutCarte);
  $("#carte-statut").hidden = !ajoutCarte;
  document.querySelectorAll("#carte-statut [data-statut]").forEach((b) =>
    b.setAttribute("aria-checked", String(b.dataset.statut === statutCarte))
  );
}

// Carte adhérent·e : 2,50 € une seule fois, ajoutée si l'étudiant·e ne l'a pas encore
// 2,50 € pour les étudiant·es, 5 € pour les enseignant·es
var PRIX_CARTE = { etudiant: 2.5, prof: 5 };
var ajoutCarte = localStorage.getItem("la-coop-carte") === "oui";
var statutCarte = localStorage.getItem("la-coop-carte-statut") === "prof" ? "prof" : "etudiant";
const totalArticles = () =>
  panier.reduce((s, l) => s + (prixDe(PRODUITS.find((p) => p.id === l.id), l.couleur) ?? 0) * l.quantite, 0);
function totalPanier() { return totalArticles() + (ajoutCarte ? PRIX_CARTE[statutCarte] : 0); }
// Des articles du panier n'ont pas encore de prix sur le site ?
const prixManquants = () => panier.some((l) => prixDe(PRODUITS.find((p) => p.id === l.id), l.couleur) == null);
// Le total affiché : « 5,00 € + prix en boutique » s'il manque des prix
function texteTotal() {
  if (!prixManquants()) return euros(totalPanier());
  return totalPanier() > 0 ? `${euros(totalPanier())} + ${T("prixBoutiqueCourt")}` : T("prixBoutique");
}

$("#carte-statut").addEventListener("click", (e) => {
  const b = e.target.closest("[data-statut]");
  if (!b) return;
  statutCarte = b.dataset.statut;
  localStorage.setItem("la-coop-carte-statut", statutCarte);
  afficherPanier();
});

$("#ajout-carte").checked = ajoutCarte;
$("#ajout-carte").addEventListener("change", (e) => {
  ajoutCarte = e.target.checked;
  localStorage.setItem("la-coop-carte", ajoutCarte ? "oui" : "non");
  afficherPanier();
});

$("#panier-lignes").addEventListener("click", (e) => {
  const bouton = e.target.closest("[data-action]");
  if (!bouton) return;
  const i = Number(bouton.closest(".ligne").dataset.index);
  const action = bouton.dataset.action;
  if (action === "plus") panier[i].quantite++;
  if (action === "moins") panier[i].quantite--;
  if (action === "suppr" || panier[i].quantite < 1) panier.splice(i, 1);
  sauverPanier();
});

$("#vider").addEventListener("click", () => {
  panier = [];
  sauverPanier();
});

$("#reserver").addEventListener("click", () => {
  const nom = $("#nom-client").value.trim();
  const lignes = panier.map((l) => {
    const p = PRODUITS.find((x) => x.id === l.id);
    const u = prixDe(p, l.couleur);
    const prix = u == null ? "prix en boutique" : (u * l.quantite).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
    return `- ${l.quantite} × ${p.nom}${l.couleur ? " (" + l.couleur + ")" : ""} : ${prix}`;
  });
  const corps = [
    "Bonjour la COOP,",
    "",
    "Je voudrais réserver :",
    ...(ajoutCarte ? [`- Carte adhérent·e ${statutCarte === "prof" ? "enseignant·e" : "étudiant·e"} (je ne l'ai pas encore) : ${euros(PRIX_CARTE[statutCarte])}`] : []),
    ...lignes,
    "",
    `Total : ${totalPanier().toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}${prixManquants() ? " + articles au prix en boutique" : ""}`,
    langue !== "fr" ? `(Langue du site : ${LANGUES[langue].nom})` : "",
    nom ? `\n${nom}` : "",
  ].join("\n");
  const sujet = `Réservation${nom ? " · " + nom : ""}`;
  window.location.href = `mailto:${REGLAGES.email}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
});

/* Ouvrir / fermer le tiroir */
function ouvrirPanier(ouvert) {
  $("#panier").classList.toggle("ouvert", ouvert);
  $("#panier").setAttribute("aria-hidden", String(!ouvert));
  $("#voile").hidden = !ouvert;
  document.body.classList.toggle("bloque", ouvert);
}
$("#ouvrir-panier").addEventListener("click", () => { choisirOnglet("articles"); ouvrirPanier(true); });
// « Carte adhérent·e » sur l'accueil : ouvre le panier, directement sur la carte
function choisirOnglet(nom) {
  document.querySelectorAll(".panier-onglets [data-onglet]").forEach((b) =>
    b.setAttribute("aria-selected", String(b.dataset.onglet === nom))
  );
  $("#panier-lignes").hidden = nom !== "articles";
  $("#carte").hidden = nom !== "carte";
}
$(".panier-onglets").addEventListener("click", (e) => {
  const b = e.target.closest("[data-onglet]");
  if (b) choisirOnglet(b.dataset.onglet);
});
function montrerCarte() {
  choisirOnglet("carte");
  ouvrirPanier(true);
}
document.querySelectorAll('a[href="#carte"]').forEach((a) => a.addEventListener("click", (e) => {
  e.preventDefault();
  montrerCarte();
}));
// Un ancien lien …/#carte ouvre lui aussi le panier sur la carte
if (location.hash === "#carte") montrerCarte();
$("#fermer-panier").addEventListener("click", () => ouvrirPanier(false));
$("#voile").addEventListener("click", () => ouvrirPanier(false));
document.addEventListener("keydown", (e) => e.key === "Escape" && ouvrirPanier(false));

/* ---------------------------------------------------------
   Petits plus
   --------------------------------------------------------- */
let minuteurToast;
function montrerToast(texte) {
  const t = $("#toast");
  t.textContent = texte + " ";
  const voir = document.createElement("button");
  voir.className = "lien";
  voir.id = "toast-voir";
  voir.textContent = T("voirPanier");
  t.append(voir);
  t.classList.add("visible");
  $("#toast-voir").onclick = () => ouvrirPanier(true);
  clearTimeout(minuteurToast);
  minuteurToast = setTimeout(() => t.classList.remove("visible"), 3200);
}

// « Ouvert maintenant » / « Fermé » selon l'heure
function majStatut() {
  const d = new Date();
  const h = d.getHours() + d.getMinutes() / 60;
  const ouvert = REGLAGES.jours.includes(d.getDay()) && REGLAGES.creneaux.some(([a, b]) => h >= a && h < b);
  const statut = $("#statut-ouverture");
  statut.textContent = ouvert ? T("ouvert") : T("ferme");
  statut.classList.toggle("ouvert", ouvert);
  majHoraires(d, h, ouvert);
}

// Bloc « Horaires » : la semaine (aujourd'hui entouré) et la prochaine ouverture
function majHoraires(d, h, ouvert) {
  const ordre = [1, 2, 3, 4, 5, 6, 0]; // la semaine commence le lundi
  const semaine = $("#semaine");
  semaine.setAttribute("aria-label", T("semaineAria"));
  semaine.innerHTML = ordre.map((j) => {
    const classes = [REGLAGES.jours.includes(j) ? "ouvre" : "", j === d.getDay() ? "aujourdhui" : ""].join(" ");
    return `<li class="${classes}" title="${T("joursLongs")[j]}">${T("joursCourts")[j]}</li>`;
  }).join("");

  const ligne = $("#infos-statut");
  ligne.classList.toggle("ouvert", ouvert);
  if (ouvert) {
    const fin = REGLAGES.creneaux.find(([a, b]) => h >= a && h < b)[1];
    ligne.textContent = T("ouvertJusqua", fin);
    return;
  }
  // Cherche le prochain créneau, aujourd'hui puis les jours suivants
  for (let k = 0; k < 8; k++) {
    const jour = (d.getDay() + k) % 7;
    if (!REGLAGES.jours.includes(jour)) continue;
    const debut = REGLAGES.creneaux.map(([a]) => a).find((a) => k > 0 || a > h);
    if (debut === undefined) continue;
    const quand = k === 0 ? T("aujourdhui") : k === 1 ? T("demain") : T("jourDe", T("joursLongs")[jour]);
    ligne.textContent = T("reouverture", quand, debut);
    return;
  }
}

$("#recherche").addEventListener("input", (e) => {
  etat.recherche = e.target.value;
  afficherProduits();
});
$("#recherche").addEventListener("keydown", (e) => {
  if (e.key === "Enter") $("#catalogue").scrollIntoView({ behavior: "smooth" });
});
$("#tri").addEventListener("change", (e) => {
  etat.tri = e.target.value;
  afficherProduits();
});
$("#filtre-stock").addEventListener("change", (e) => {
  etat.enStock = e.target.checked;
  afficherProduits();
});
$("#tout-voir").addEventListener("click", () => {
  $("#recherche").value = "";
  etat.recherche = "";
  choisirCategorie("tout");
});

// Hauteur de l'en-tête rose : la barre des rayons se colle juste dessous
function majHauteurEntete() {
  const colle = getComputedStyle($(".entete")).position === "sticky";
  document.documentElement.style.setProperty("--haut-entete", (colle ? $(".entete").offsetHeight : 0) + "px");
}
window.addEventListener("resize", majHauteurEntete);
window.addEventListener("orientationchange", () => setTimeout(majHauteurEntete, 200));
majHauteurEntete();

/* Démarrage */
document.querySelectorAll(".objet[data-visuel]").forEach((o) => {
  o.innerHTML = visuel(o.dataset.visuel, o.dataset.couleur || "#e95a93");
});
appliquerLangue(langue);
afficherPanier();
setInterval(majStatut, 60000);

/* ---------------------------------------------------------
   Changement de langue
   --------------------------------------------------------- */
function appliquerLangue(l) {
  langue = l;
  localStorage.setItem(CLE_LANGUE, l);
  document.documentElement.lang = l;
  document.title = T("titre");
  document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = T(el.dataset.t)));
  document.querySelectorAll("[data-t-html]").forEach((el) => (el.innerHTML = T(el.dataset.tHtml)));
  document.querySelectorAll("[data-t-placeholder]").forEach((el) => (el.placeholder = T(el.dataset.tPlaceholder)));
  document.querySelectorAll("[data-t-aria]").forEach((el) => el.setAttribute("aria-label", T(el.dataset.tAria)));
  document.querySelectorAll("[data-t-alt]").forEach((el) => (el.alt = T(el.dataset.tAlt)));
  $("#langue-nom").textContent = LANGUES[l].nom;
  document.querySelectorAll("#langues-menu [data-langue]").forEach((b) =>
    b.setAttribute("aria-checked", String(b.dataset.langue === l))
  );
  afficherEquipe();
  afficherSujetsIdees();
  if (ficheOuverte) remplirFiche();
  afficherRayons();
  choisirCategorie(etat.categorie);
  afficherPanier();
  majStatut();
}

// Menu de la bulle : chaque langue est écrite dans sa propre langue
$("#langues-menu").innerHTML = Object.entries(LANGUES).map(([id, l]) =>
  `<li role="none"><button role="menuitemradio" data-langue="${id}" lang="${id}" aria-checked="${id === langue}">
     <span class="langue-code">${l.code}</span>${l.nom}
   </button></li>`).join("");

function ouvrirMenuLangue(ouvert) {
  $("#langues-menu").hidden = !ouvert;
  $("#langues-bulle").setAttribute("aria-expanded", String(ouvert));
  if (ouvert) $(`#langues-menu [data-langue="${langue}"]`).focus();
}
$("#langues-bulle").addEventListener("click", () => ouvrirMenuLangue($("#langues-menu").hidden));
$("#langues-menu").addEventListener("click", (e) => {
  const b = e.target.closest("[data-langue]");
  if (!b) return;
  appliquerLangue(b.dataset.langue);
  ouvrirMenuLangue(false);
  $("#langues-bulle").focus();
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("#langues")) ouvrirMenuLangue(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("#langues-menu").hidden) ouvrirMenuLangue(false);
});

/* ---------------------------------------------------------
   L'équipe (membres.js) : photo, ou initiales en attendant
   --------------------------------------------------------- */
// « Trésorière adjointe (1er semestre) » : la précision passe dessous, en petit
function formatRole(texte) {
  const m = texte.match(/^(.*?)\s*\((.+)\)$/);
  return m ? `${m[1]}<small>${m[2]}</small>` : texte;
}

function afficherEquipe() {
  const liste = [...MEMBRES].sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  const couleurs = ["var(--rose)", "var(--jaune)", "#2f5bd3", "var(--encre)"];
  $("#equipe-grille").innerHTML = liste.map((m, i) => {
    const nomComplet = `${m.prenom} ${m.nom.toUpperCase()}`;
    const visuel = m.photo
      ? `<img src="${m.photo}" alt="${nomComplet}" loading="lazy">`
      : `<span class="initiales" style="--fond:${couleurs[i % 4]}" aria-hidden="true">${m.prenom[0]}${m.nom[0]}</span>`;
    return `<li class="membre" style="--r:${[-2, 1.5, -1, 2, -1.5][i % 5]}deg">
      <div class="membre-photo">${visuel}</div>
      <p class="membre-nom">${m.prenom}<br><strong>${m.nom.toUpperCase()}</strong></p>
      <ul class="membre-roles">${(m.roles || []).map((r) => `<li>${formatRole(ROLES_TRAD[langue]?.[r] || r)}</li>`).join("")}</ul>
      ${m.annee ? `<p class="membre-classe">${T("classe", m.annee, m.filiere)}</p>` : ""}
    </li>`;
  }).join("");
}

/* ---------------------------------------------------------
   Fiche produit : volet plein écran qui monte du bas
   --------------------------------------------------------- */
var ficheOuverte = null;      // id du produit affiché
var ficheQuantite = 1;
var ficheDeclencheur = null;  // carte cliquée, pour y revenir à la fermeture

function ouvrirFiche(id, declencheur) {
  ficheOuverte = id;
  ficheQuantite = 1;
  ficheDeclencheur = declencheur || null;
  remplirFiche();
  const fiche = $("#fiche");
  fiche.setAttribute("aria-hidden", "false");
  fiche.scrollTop = 0;
  requestAnimationFrame(() => fiche.classList.add("ouverte"));
  document.body.classList.add("bloque");
  setTimeout(() => $("#fiche-fermer").focus(), 350);
}

function fermerFiche() {
  if (!ficheOuverte) return;
  const fiche = $("#fiche");
  fiche.classList.remove("ouverte");
  fiche.setAttribute("aria-hidden", "true");
  document.body.classList.remove("bloque");
  ficheOuverte = null;
  if (ficheDeclencheur && document.contains(ficheDeclencheur)) ficheDeclencheur.focus();
}

const STOCKS_LONGS = { ok: "stockOkLong", peu: "stockPeuLong", rupture: "stockRuptureLong" };

function remplirFiche() {
  const p = PRODUITS.find((x) => x.id === ficheOuverte);
  const cat = CATEGORIES.find((c) => c.id === p.categorie);
  const i = choixCouleur[p.id] || 0;
  const couleur = couleurDessin(p, i);

  $("#fiche-visuel").innerHTML = p.image ? `<img src="${p.image}" alt="${nomProduit(p)}">` : visuel(p.visuel, couleur);
  $("#fiche-visuel").style.setProperty("--fond-rayon", cat.couleur);
  $("#fiche-rayon").textContent = nomCategorie(cat);
  $("#fiche-nom").textContent = nomProduit(p);
  $("#fiche-detail").textContent = detailProduit(p);
  $("#fiche-prix").textContent = euros(prixChoisi(p, i));
  const st = etatStock(p, i);
  $("#fiche-stock").textContent = st.etat === "peu" && st.n != null ? T("stockResteLong", st.n) : T(STOCKS_LONGS[st.etat]);
  $("#fiche-stock").className = "fiche-stock stock-" + st.etat;
  $("#fiche-description").textContent = DESCRIPTIONS_TRAD[langue]?.[p.id] || p.description || "";

  $("#fiche-teintes").innerHTML = p.couleurs
    ? `<p class="fiche-label">${T(p.choixTexte ? "choix" : "teinte")} : <strong>${nomTeinte(p.couleurs[i].nom)}</strong></p>
       <div class="teintes ${p.choixTexte ? "teintes-texte" : ""}" role="group" aria-label="${T("teinteAria")}">
       ${p.couleurs.map((c, j) => p.choixTexte
          ? `<button class="teinte-texte ${j === i ? "choisie" : ""} ${etatStock(p, j).etat === "rupture" ? "epuisee" : ""}" data-teinte="${j}">${nomTeinte(c.nom)}</button>`
          : `<button class="teinte ${j === i ? "choisie" : ""} ${etatStock(p, j).etat === "rupture" ? "epuisee" : ""}" data-teinte="${j}" style="--teinte:${c.hex}" title="${nomTeinte(c.nom)}" aria-label="${nomTeinte(c.nom)}"></button>`
        ).join("")}</div>`
    : "";

  const rupture = st.etat === "rupture";
  $("#fiche-qte").textContent = ficheQuantite;
  $("#fiche-ajouter").disabled = rupture;
  $("#fiche-ajouter").textContent = rupture ? T("indisponible") : T("ajouter");
  $("#fiche-moins").disabled = rupture || ficheQuantite <= 1;
  $("#fiche-plus").disabled = rupture;
}

$("#fiche-teintes").addEventListener("click", (e) => {
  const b = e.target.closest("[data-teinte]");
  if (!b) return;
  choixCouleur[ficheOuverte] = Number(b.dataset.teinte);
  remplirFiche();
  afficherProduits(); // la carte du catalogue suit la teinte choisie
});
$("#fiche-moins").addEventListener("click", () => { ficheQuantite = Math.max(1, ficheQuantite - 1); remplirFiche(); });
$("#fiche-plus").addEventListener("click", () => { ficheQuantite++; remplirFiche(); });
$("#fiche-ajouter").addEventListener("click", () => {
  const p = PRODUITS.find((x) => x.id === ficheOuverte);
  const couleur = p.couleurs ? p.couleurs[choixCouleur[p.id] || 0].nom : null;
  for (let k = 0; k < ficheQuantite; k++) ajouterAuPanier(p.id, couleur);
  montrerToast(T("ajoute", `${ficheQuantite > 1 ? ficheQuantite + " × " : ""}${nomProduit(p)}${couleur ? " · " + nomTeinte(couleur) : ""}`));
  ficheQuantite = 1;
  remplirFiche();
});
$("#fiche-fermer").addEventListener("click", fermerFiche);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fermerFiche(); });

/* ---------------------------------------------------------
   Boîte à idées : message anonyme envoyé à la COOP
   ---------------------------------------------------------
   Le formulaire ne demande ni nom ni adresse mail. Il est
   transmis par FormSubmit (formsubmit.co) à l'adresse de la
   COOP : le mail reçu ne contient que le sujet et le message.
   --------------------------------------------------------- */
var SUJETS_IDEES = [
  { id: "commandes", cle: "sujetCommandes", couleur: "var(--jaune)" },
  { id: "gateaux", cle: "sujetGateaux", couleur: "var(--rose)" },
  { id: "vie", cle: "sujetVie", couleur: "#2f5bd3" },
  { id: "evenements", cle: "sujetEvenements", couleur: "#fff" },
  { id: "autre", cle: "sujetAutre", couleur: "#f1ebe1" },
];
// Noms en français dans le mail, pour l'équipe
var SUJETS_FR = { commandes: "Les commandes de la COOP", gateaux: "La vente de gâteaux", vie: "La vie étudiante", evenements: "Les événements", autre: "Autre chose" };
var ideeSujet = null;
var ideeDernierEnvoi = 0;

function afficherSujetsIdees() {
  if (!SUJETS_IDEES) return; // pas encore prêt au tout premier affichage
  $("#idees-sujets-apercu").innerHTML = SUJETS_IDEES.map((s) => `<li style="--pastille:${s.couleur}">${T(s.cle)}</li>`).join("");
  $("#idees-choix").innerHTML = SUJETS_IDEES.map((s) =>
    `<button type="button" role="radio" aria-checked="${s.id === ideeSujet}" data-sujet="${s.id}" style="--pastille:${s.couleur}">${T(s.cle)}</button>`
  ).join("");
}

function ouvrirIdees(ouvert) {
  $("#fenetre-idees").hidden = !ouvert;
  $("#voile-idees").hidden = !ouvert;
  document.body.classList.toggle("bloque", ouvert);
  if (ouvert) setTimeout(() => $("#idees-choix button").focus(), 50);
}
$("#idees-ouvrir").addEventListener("click", () => ouvrirIdees(true));
$("#idees-ouvrir-image").addEventListener("click", () => ouvrirIdees(true));
$("#idees-fermer").addEventListener("click", () => ouvrirIdees(false));
$("#voile-idees").addEventListener("click", () => ouvrirIdees(false));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#fenetre-idees").hidden) ouvrirIdees(false); });

// 1. Choix du sujet : le champ de texte s'ouvre ensuite
$("#idees-choix").addEventListener("click", (e) => {
  const b = e.target.closest("[data-sujet]");
  if (!b) return;
  ideeSujet = b.dataset.sujet;
  afficherSujetsIdees();
  $("#idees-message").disabled = false;
  $("#idees-message").focus();
  $("#idees-erreur").hidden = true;
});
$("#idees-message").addEventListener("input", (e) => {
  $("#idees-compteur").textContent = `${e.target.value.length} / 1000`;
});

// 2. Envoi
$("#form-idees").addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = $("#idees-message").value.trim();
  const erreur = $("#idees-erreur");
  if (!ideeSujet || message.length < 3 || !$("#idees-accord").checked) {
    erreur.textContent = T("ideesManque");
    erreur.hidden = false;
    return;
  }
  if ($("#idees-pot").value) return;                       // un robot a rempli le piège
  if (Date.now() - ideeDernierEnvoi < 30000) return;       // pas d'envoi en rafale

  const bouton = $("#idees-envoyer");
  bouton.disabled = true;
  bouton.textContent = T("ideesEnvoi");
  erreur.hidden = true;
  try {
    const reponse = await fetch(`https://formsubmit.co/ajax/${REGLAGES.emailIdees}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        _subject: `Boîte à idées · ${SUJETS_FR[ideeSujet]}`,
        _template: "box",
        _captcha: "false",
        Sujet: SUJETS_FR[ideeSujet],
        Message: message,
        "Langue du site": LANGUES[langue].nom,
      }),
    });
    if (!reponse.ok) throw new Error(reponse.status);
    // FormSubmit répond 200 même quand il refuse (formulaire pas encore activé…)
    const resultat = await reponse.json().catch(() => ({}));
    if (String(resultat.success) !== "true") throw new Error(resultat.message || "refusé");
    ideeDernierEnvoi = Date.now();
    $("#idees-formulaire").hidden = true;
    $("#idees-merci").hidden = false;
  } catch {
    erreur.textContent = T("ideesErreur");
    erreur.hidden = false;
  } finally {
    bouton.disabled = false;
    bouton.textContent = T("ideesEnvoyer");
  }
});

// Après l'envoi : on vide tout pour une nouvelle idée
$("#idees-autre").addEventListener("click", () => {
  ideeSujet = null;
  $("#form-idees").reset();
  $("#idees-message").disabled = true;
  $("#idees-compteur").textContent = "0 / 1000";
  afficherSujetsIdees();
  $("#idees-merci").hidden = true;
  $("#idees-formulaire").hidden = false;
});

// Premier affichage des sujets, maintenant que la liste existe
afficherSujetsIdees();
