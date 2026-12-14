/* =========================================================
   CATALOGUE · textes ajoutés (français)
   ---------------------------------------------------------
   Les noms, détails et descriptions en français sont dans
   produits.js. Ici : les petits textes de l'interface liés
   au nouveau catalogue (prix absents, choix de variante).
   Les autres langues sont dans les fichiers voisins
   (en.js, es.js, ko.js, uk.js, zh.js).
   ========================================================= */
Object.assign(TEXTES.fr, {
  appInstaller: "Installer l'app La COOP",
  appInstallerCourt: "Installer",
  appTitre: "L'app La COOP",
  appBanniere: "Le catalogue et le stock dans ta poche, même sans réseau.",
  appIosTitre: "Installe La COOP sur ton iPhone",
  appIosSafari: "Ouvre d'abord cette page dans Safari.",
  appIos1: "Touche le bouton Partager",
  appIos2: "Choisis « Sur l'écran d'accueil »",
  appIos3: "Touche « Ajouter » : l'icône COOP apparaît !",
  appIosOk: "C'est noté",
  stockReste: (n) => `Plus que ${n}`,
  stockResteLong: (n) => `Plus que ${n} exemplaire${n > 1 ? "s" : ""} à la COOP, ne tarde pas !`,
  stockRupture: "Épuisé",
  stockRuptureLong: "Épuisé pour le moment, repasse bientôt",
  prixBoutique: "Prix en boutique",
  prixBoutiqueCourt: "prix en boutique",
  choix: "Choix",
  recherche: "Rechercher : posca, bristol, carton plume…",
});
