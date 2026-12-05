/* =========================================================
   L'ÉQUIPE DE LA COOP (liste « La COOP 2026-27 »)
   ---------------------------------------------------------
   photo  : chemin de la photo dans images/equipe/ (vide = initiales)
   annee  : 1, 2, 3, 4…   filiere : DNA, AAD, DAD, EM…  (filiere vide = seulement l'année affichée)
   roles  : rôle(s) principal(aux). « Assistant ventes » est sous-entendu
            pour tout le monde (écrit une fois dans l'intro de la section).
   Les membres sont affichés par ordre alphabétique de nom.
   ========================================================= */

const MEMBRES = [
  { prenom: "Nupelda", nom: "Akyuz", annee: 4, filiere: "ACC", roles: ["Trésorière adjointe (1er semestre)", "Agent volant"], photo: "images/equipe/nupelda.jpg" },
  { prenom: "Nolan", nom: "Amestonn", annee: 3, filiere: "DAD", roles: ["Président"], photo: "images/equipe/nolan.jpg" },
  { prenom: "Aleyna", nom: "Aydogdu", annee: 4, filiere: "EMD", roles: ["Agent volant"], photo: "images/equipe/aleyna.jpg" },
  { prenom: "Emilie", nom: "Bellanger", annee: 2, filiere: "ADD", roles: ["Responsable des ventes", "Planning"], photo: "images/equipe/emilie.jpg" },
  { prenom: "Mathis", nom: "Brenon", annee: 1, filiere: "DNA", roles: ["Community manager adjoint"], photo: "images/equipe/mathis.jpg" },
  { prenom: "Elisabeth", nom: "Colda", annee: 3, filiere: "EM", roles: ["Trésorière adjointe (2nd semestre)"], photo: "images/equipe/elisabeth.jpg" },
  { prenom: "Bao", nom: "Collet", annee: 2, filiere: "AAD", roles: ["Trésorière"], photo: "images/equipe/bao.jpg" },
  { prenom: "Mathilde", nom: "Couland", annee: 1, filiere: "DNA", roles: ["Assistant ventes"], photo: "images/equipe/mathilde.jpg" },
  { prenom: "Thalie", nom: "Creuset--Emery", annee: 3, filiere: "DAD", roles: ["Vice-présidente"], photo: "images/equipe/thalie.jpg" },
  { prenom: "Antonin", nom: "Da Rocha", annee: 1, filiere: "DNA", roles: ["Graphiste adjoint"], photo: "images/equipe/antonin.jpg" },
  { prenom: "Lilou", nom: "Deloge", annee: 1, filiere: "DNA", roles: ["Graphiste adjointe", "Chargé des relations"], photo: "images/equipe/lilou.jpg" },
  { prenom: "Jhanice", nom: "Desvenne", annee: 1, filiere: "DNA", roles: ["Graphiste adjointe"], photo: "images/equipe/jhanice.jpg" },
  { prenom: "Oriane", nom: "Diais", annee: 1, filiere: "DNA", roles: ["Graphiste adjointe"], photo: "images/equipe/oriane.jpg" },
  { prenom: "Amaury", nom: "Doison", annee: 1, filiere: "DNA", roles: ["Graphiste adjoint"], photo: "images/equipe/amaury.jpg" },
  { prenom: "Ange", nom: "Douis", annee: 3, filiere: "DAD", roles: ["Responsable événements", "Graphiste adjointe"], photo: "images/equipe/ange.jpg" },
  { prenom: "Dana", nom: "Dudarenko", annee: 3, filiere: "DAD", roles: ["Chargé des stocks"], photo: "images/equipe/dana.jpg" },
  { prenom: "Pauline", nom: "Emonet", annee: 2, filiere: "AAD", roles: ["Secrétaire adjointe", "Chargé des relations"], photo: "images/equipe/pauline.jpg?v=202612051348" },
  { prenom: "Alice", nom: "Fischer", annee: 1, filiere: "DNA", roles: ["Responsable événements"], photo: "images/equipe/alice-f.jpg" },
  { prenom: "Inesa", nom: "Hakobyan", annee: 3, filiere: "DAD", roles: ["Chargé des stocks"], photo: "images/equipe/inesa.jpg" },
  { prenom: "Anais", nom: "Jori", annee: 3, filiere: "EM", roles: ["Responsable des commandes fournisseurs"], photo: "images/equipe/anais.jpg" },
  { prenom: "Amandine", nom: "Leroy-Ducardonnoy", annee: 2, filiere: "AAD", roles: ["Community manager"], photo: "images/equipe/amandine.jpg" },
  { prenom: "Alyssia", nom: "Makhloufi", annee: 3, filiere: "DAD", roles: ["Graphiste"], photo: "images/equipe/alyssia.jpg" },
  { prenom: "Aitana", nom: "Orozco", annee: 1, filiere: "AAD", roles: ["Responsable événements"], photo: "images/equipe/aitana.jpg" },
  { prenom: "Alice", nom: "Rocha", annee: 3, filiere: "EM", roles: ["Responsable des commandes fournisseurs"], photo: "images/equipe/alice-r.jpg" },
  { prenom: "Ximena", nom: "Rosales", annee: 3, filiere: "EM", roles: ["Responsable des commandes fournisseurs"], photo: "images/equipe/ximena.jpg" },
  { prenom: "Chloé", nom: "Schlichter Voiturier", annee: 2, filiere: "AAD", roles: ["Secrétaire"], photo: "images/equipe/chloe.jpg" },
  { prenom: "Amaya", nom: "Traineau", annee: 1, filiere: "AAD", roles: ["Responsable événements"], photo: "images/equipe/amaya.jpg" },
  { prenom: "Margot", nom: "Vannier-Limodin", annee: 3, filiere: "DAD", roles: ["Responsable des ventes", "Planning adjointe"], photo: "images/equipe/margot.jpg" },
  { prenom: "Julie", nom: "Halimi", annee: 3, filiere: "DAD", roles: ["Responsable des commandes fournisseurs"], photo: "images/equipe/julie.jpg" },
  { prenom: "Sonia", nom: "Likafia", annee: 3, filiere: "DAD", roles: ["Responsable des commandes fournisseurs"], photo: "images/equipe/sonia.jpg" },
  { prenom: "Dounia", nom: "Ballage", annee: 1, filiere: "DNA", roles: ["Assistant ventes"], photo: "images/equipe/dounia.jpg" },
  { prenom: "Amel", nom: "Zlif", annee: 4, filiere: "", roles: ["Agent volante"], photo: "images/equipe/amel.jpg" },
  { prenom: "Maryna", nom: "Verzun", annee: 1, filiere: "DNA", roles: ["Assistante ventes"], photo: "images/equipe/maryna.jpg" },
];
