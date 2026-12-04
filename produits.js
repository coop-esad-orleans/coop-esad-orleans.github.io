/* =========================================================
   CATALOGUE DE LA COOP
   ---------------------------------------------------------
   Pour ajouter un produit : copie un bloc { ... } et change
   les valeurs. Les PRIX sont indicatifs : à ajuster avec
   le bureau (les cartons sont calculés à partir de la
   commande du 26/09/2026, arrondis au-dessus).

   categorie : "peinture" | "dessin" | "papiers" | "maquette" | "outils"
   visuel    : "tube" | "pot" | "pinceau" | "crayon" | "feutre"
               | "carnet" | "papier" | "plaque" | "cutter" | "regle" | "rouleau"
   image     : (optionnel) une vraie photo dans images/, remplace le visuel
   couleurs  : (optionnel) liste de teintes { nom, hex } au choix
   stock     : "ok" | "peu" | "rupture"
   badge     : (optionnel) petit texte sur la vignette
   ========================================================= */

const CATEGORIES = [
  { id: "peinture", nom: "Peinture", accroche: "Acrylique, gouache, pinceaux", couleur: "#e95a93" },
  { id: "dessin", nom: "Dessin", accroche: "Graphite, fusain, feutres", couleur: "#1d1a1a" },
  { id: "papiers", nom: "Papiers", accroche: "Carnets, blocs, cartons à dessin", couleur: "#efc95b" },
  { id: "maquette", nom: "Maquette", accroche: "Carton mousse, carton bois", couleur: "#f3efe6" },
  { id: "outils", nom: "Outils", accroche: "Découpe, mesure, collage", couleur: "#2f5bd3" },
];

const PRODUITS = [
  /* ---------- PEINTURE ---------- */
  {
    id: "coffret-acrylique",
    nom: "Coffret 6 tubes acrylique",
    detail: "Blanc, jaune, rouge, vert, bleu outremer, noir · 6 × 12 ml",
    categorie: "peinture",
    prix: 6,
    image: "images/acrylique.png",
    stock: "ok",
    badge: "Best-seller",
  },
  {
    id: "tube-acrylique",
    nom: "Tube acrylique 75 ml",
    detail: "Qualité étude, séchage rapide",
    categorie: "peinture",
    prix: 2.5,
    visuel: "tube",
    stock: "ok",
    couleurs: [
      { nom: "Blanc de titane", hex: "#f4f1ea" },
      { nom: "Jaune primaire", hex: "#f2c400" },
      { nom: "Rouge primaire", hex: "#d7262e" },
      { nom: "Magenta", hex: "#d6337f" },
      { nom: "Bleu outremer", hex: "#2b3a9e" },
      { nom: "Vert émeraude", hex: "#11845b" },
      { nom: "Noir", hex: "#1d1a1a" },
    ],
  },
  {
    id: "gouache",
    nom: "Pot de gouache 250 ml",
    detail: "Couvrante, se dilue à l'eau",
    categorie: "peinture",
    prix: 4,
    visuel: "pot",
    stock: "peu",
    couleurs: [
      { nom: "Blanc", hex: "#f4f1ea" },
      { nom: "Jaune", hex: "#f6cf1f" },
      { nom: "Rouge", hex: "#e03a2f" },
      { nom: "Bleu cyan", hex: "#1f8fd6" },
      { nom: "Noir", hex: "#1d1a1a" },
    ],
  },
  {
    id: "pinceaux",
    nom: "Lot de 5 pinceaux synthétiques",
    detail: "Ronds et plats, n° 2 à 12",
    categorie: "peinture",
    prix: 5,
    visuel: "pinceau",
    stock: "ok",
  },

  /* ---------- DESSIN ---------- */
  {
    id: "crayons-graphite",
    nom: "Set crayons graphite",
    detail: "6 duretés, de 2H à 8B",
    categorie: "dessin",
    prix: 4.5,
    visuel: "crayon",
    stock: "ok",
    badge: "Rentrée",
  },
  {
    id: "fusain",
    nom: "Fusain naturel",
    detail: "Boîte de 10 bâtons, Ø 5–8 mm",
    categorie: "dessin",
    prix: 3,
    visuel: "crayon",
    couleurFixe: "#2a2626",
    stock: "ok",
  },
  {
    id: "feutre-fin",
    nom: "Feutre noir pointe fine",
    detail: "Encre pigmentée, résiste à l'eau",
    categorie: "dessin",
    prix: 2,
    visuel: "feutre",
    stock: "ok",
    couleurs: [
      { nom: "0,1 mm", hex: "#1d1a1a" },
      { nom: "0,3 mm", hex: "#1d1a1a" },
      { nom: "0,5 mm", hex: "#1d1a1a" },
      { nom: "0,8 mm", hex: "#1d1a1a" },
    ],
    choixTexte: true,
  },

  /* ---------- PAPIERS ---------- */
  {
    id: "carnet-a5",
    nom: "Carnet de croquis A5",
    detail: "80 pages · 120 g/m² · couverture rigide",
    categorie: "papiers",
    prix: 5,
    visuel: "carnet",
    stock: "ok",
    couleurs: [
      { nom: "Noir", hex: "#1d1a1a" },
      { nom: "Rose COOP", hex: "#e95a93" },
      { nom: "Jaune COOP", hex: "#efc95b" },
    ],
  },
  {
    id: "bloc-aquarelle",
    nom: "Bloc papier aquarelle A4",
    detail: "12 feuilles · 300 g/m² · grain fin",
    categorie: "papiers",
    prix: 6,
    visuel: "papier",
    stock: "peu",
  },
  {
    id: "carton-dessin-a4",
    nom: "Carton à dessin A4+",
    detail: "26 × 33 cm · pour transporter ses travaux",
    categorie: "papiers",
    prix: 3,
    visuel: "plaque",
    couleurFixe: "#c9483c",
    stock: "ok",
  },
  {
    id: "carton-dessin-a3",
    nom: "Carton à dessin A3",
    detail: "32 × 45 cm · pour transporter ses travaux",
    categorie: "papiers",
    prix: 4,
    visuel: "plaque",
    couleurFixe: "#2f5bd3",
    stock: "ok",
  },

  /* ---------- MAQUETTE ---------- */
  {
    id: "carton-mousse-1",
    nom: "Carton mousse 1,4 mm",
    detail: "50 × 65 cm (raisin) · à l'unité",
    categorie: "maquette",
    prix: 5,
    visuel: "plaque",
    couleurFixe: "#f6f4ef",
    stock: "ok",
  },
  {
    id: "carton-mousse-3",
    nom: "Carton mousse 3 mm",
    detail: "50 × 65 cm (raisin) · à l'unité",
    categorie: "maquette",
    prix: 6,
    visuel: "plaque",
    couleurFixe: "#f6f4ef",
    stock: "ok",
    badge: "Maquette",
  },
  {
    id: "carton-mousse-5",
    nom: "Carton mousse 5 mm",
    detail: "50 × 65 cm (raisin) · à l'unité",
    categorie: "maquette",
    prix: 7,
    visuel: "plaque",
    couleurFixe: "#f6f4ef",
    stock: "peu",
  },
  {
    id: "carton-bois-075",
    nom: "Carton bois blanc 0,75 mm",
    detail: "80 × 120 cm · 375 g/m²",
    categorie: "maquette",
    prix: 3,
    visuel: "plaque",
    couleurFixe: "#e9e2d2",
    stock: "ok",
  },
  {
    id: "carton-bois-1",
    nom: "Carton bois blanc 1 mm",
    detail: "80 × 120 cm · 500 g/m²",
    categorie: "maquette",
    prix: 5.5,
    visuel: "plaque",
    couleurFixe: "#e9e2d2",
    stock: "ok",
  },

  /* ---------- OUTILS ---------- */
  {
    id: "cutter",
    nom: "Cutter + 10 lames",
    detail: "Lame sécable 9 mm, blocage à vis",
    categorie: "outils",
    prix: 4,
    visuel: "cutter",
    stock: "ok",
  },
  {
    id: "regle-metal",
    nom: "Règle métal 50 cm",
    detail: "Antidérapante, idéale pour la découpe",
    categorie: "outils",
    prix: 6.5,
    visuel: "regle",
    stock: "rupture",
  },
  {
    id: "masquage",
    nom: "Ruban de masquage",
    detail: "25 mm × 50 m · se décolle sans arracher",
    categorie: "outils",
    prix: 2.5,
    visuel: "rouleau",
    stock: "ok",
  },
];
