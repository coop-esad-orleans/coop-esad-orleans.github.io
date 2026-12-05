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
   description : texte de la fiche produit (traductions dans traductions.js)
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
    description: "Six tubes de couleurs de base pour débuter l'acrylique ou compléter sa palette. Les couleurs se mélangent facilement et sèchent vite, sur papier, carton ou toile.",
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
    description: "Un grand tube pour les couleurs que tu utilises le plus. Texture crémeuse, bon pouvoir couvrant : elle se dilue à l'eau et résiste à l'eau une fois sèche.",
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
    description: "Une gouache mate et couvrante, idéale pour les aplats, l'illustration et les recherches de couleur. Elle se retravaille à l'eau, même sèche.",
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
    description: "Cinq pinceaux en fibres synthétiques, ronds et plats, pour l'acrylique, la gouache et l'aquarelle. Un bon set de départ, facile à nettoyer.",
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
    description: "Six crayons, du plus dur (2H) au plus tendre (8B) : des traits fins pour la construction, des noirs profonds pour les ombres.",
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
    description: "Des bâtons de fusain naturel pour le croquis rapide et les grands formats. Le trait est velouté et s'estompe au doigt ou à l'estompe.",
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
    description: "Un feutre à encre pigmentée qui ne bave pas et résiste à l'eau : parfait pour l'encrage, le dessin technique et les carnets.",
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
    description: "Un carnet à couverture rigide qui te suit partout. Son papier de 120 g est assez épais pour le crayon, le feutre et un peu de lavis.",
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
    description: "Un papier épais de 300 g qui ne gondole pas sous l'eau. Son grain fin convient aux détails : idéal pour l'aquarelle et l'encre.",
    categorie: "papiers",
    prix: 6,
    visuel: "papier",
    stock: "peu",
  },
  {
    id: "carton-dessin-a4",
    nom: "Carton à dessin A4+",
    detail: "26 × 33 cm · pour transporter ses travaux",
    description: "Une pochette cartonnée pour transporter et protéger tes dessins, tes tirages et tes travaux de cours.",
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
    description: "Une pochette cartonnée pour transporter et protéger tes dessins, tes tirages et tes travaux de cours.",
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
    description: "Une plaque légère et rigide (de la mousse entre deux feuilles de papier) pour les maquettes, le montage et l'encadrement. Elle se coupe proprement au cutter.",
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
    description: "Une plaque légère et rigide (de la mousse entre deux feuilles de papier) pour les maquettes, le montage et l'encadrement. Elle se coupe proprement au cutter.",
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
    description: "Une plaque légère et rigide (de la mousse entre deux feuilles de papier) pour les maquettes, le montage et l'encadrement. Elle se coupe proprement au cutter.",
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
    description: "Un carton blanc rigide en grand format, pour les maquettes, les fonds de présentation et le travail en volume.",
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
    description: "Un carton blanc rigide en grand format, pour les maquettes, les fonds de présentation et le travail en volume.",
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
    description: "Un cutter solide avec blocage à vis et dix lames de rechange : l'outil de base pour la maquette et la découpe du papier.",
    categorie: "outils",
    prix: 4,
    visuel: "cutter",
    stock: "ok",
  },
  {
    id: "regle-metal",
    nom: "Règle métal 50 cm",
    detail: "Antidérapante, idéale pour la découpe",
    description: "Une règle en métal pour guider le cutter sans s'abîmer, avec un dos antidérapant pour des coupes bien droites.",
    categorie: "outils",
    prix: 6.5,
    visuel: "regle",
    stock: "rupture",
  },
  {
    id: "masquage",
    nom: "Ruban de masquage",
    detail: "25 mm × 50 m · se décolle sans arracher",
    description: "Un ruban adhésif en papier pour fixer tes feuilles, garder des bords nets en peinture ou assembler des maquettes provisoires.",
    categorie: "outils",
    prix: 2.5,
    visuel: "rouleau",
    stock: "ok",
  },
];
