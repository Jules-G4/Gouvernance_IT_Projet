/**
 * Libellés du tiroir de Jules et de l'accompagnement (maquette `docs/maquettes/tiroir-jules.md`, M-JUL-01 à 35). Tutoiement.
 * Jamais de nom, de solde, de score, de santé ni de 9-box dans un message du cadre.
 */
export const JULES_TIROIR = {
  deplacer: "Glisse pour déplacer",
  deplacerAria: "Déplacer le panneau de Jules (glisser, ou flèches du clavier)",
  bouton: "Jules", // M-JUL-01
  boutonAria: "Ouvrir Jules, ton assistant", // M-JUL-02
  boutonInfobulle: "Ouvrir Jules (raccourci : ?)",
  titre: "Jules", // M-JUL-03
  mention: "Ton historique reste sur cet appareil.", // M-JUL-04
  /** D-390 (AI Act art. 50 §1) : l'interaction avec une IA est annoncée dès l'ouverture. */
  mentionIa: "Jules est un assistant IA. Ses réponses peuvent être inexactes : vérifie avant d'agir.",
  mentionDuree: "Les questions récentes sont gardées 30 jours au plus.",
  toutEffacer: "Tout effacer", // M-JUL-05
  confirmation: "Effacer le fil et les questions récentes de cet appareil ?", // M-JUL-06
  effacer: "Effacer",
  garder: "Garder",
  effaceToast: "C'est effacé. Il ne reste rien sur cet appareil.", // M-JUL-07
  fermer: "Fermer Jules", // M-JUL-08
  libelleChamp: "Pose ta question à Jules", // M-JUL-09
  demander: "Demander", // M-JUL-10
  exemples: "Essaie par exemple :", // M-JUL-11
  vide: "Pose-moi une question, je te montre aussi où cliquer.", // M-JUL-12
  chargement: "Je cherche…", // M-JUL-13
  recentes: "Questions récentes", // M-JUL-14
  reposer: "Reposer la question",
  nonConservee: "Réponse non conservée. Pose la question à nouveau pour la voir à jour.", // M-JUL-15
  erreur: "Jules n'a pas pu répondre. Ta question n'est pas perdue : réessaie dans un instant.", // M-JUL-16
  reessayer: "Réessayer",
  neutre: "Je n'ai pas de réponse pour ça. Essaie une de ces questions, ou contacte ta gestionnaire RH.", // M-JUL-17
  limite: "Tu poses beaucoup de questions d'un coup. Attends environ une minute, puis réessaie.", // M-JUL-18
  session: "Ta session a expiré.",
  reconnecter: "Te reconnecter",
  regionFil: "Conversation avec Jules",
  toi: "Toi",
  jules: "Jules",
  accueilBouton: "Pose ta question à Jules", // M-JUL-19
  accueilLien: "Voir toutes mes questions possibles", // M-JUL-20
  choisir: "Choisis une réponse",
  yAller: "Y aller avec moi", // M-JUL-21 (LD : un seul bouton principal)
  pasMaintenant: "Pas maintenant", // M-JUL-22
  ici: "Ici", // M-JUL-23
  bandeau: (n: number, total: number, consigne: string) => `Jules : étape ${n} sur ${total}. ${consigne}`, // M-JUL-24
  quitter: "Sortir de la vue Jules", // LD : bouton clair qui arrête le guidage et retire toute mise en évidence
  annonce: (nom: string) => `Jules : c'est cet élément, « ${nom} ». Appuie sur Entrée.`, // M-JUL-30
  menuReplie: (entree: string) => `Ouvre le menu, puis choisis « ${entree} ».`, // M-JUL-31
  fin: "C'est là. Je reste dans le coin si tu as besoin.", // M-JUL-32
  absente: "Je ne trouve pas ce bouton sur cet écran. Tu n'y as peut-être pas accès.", // M-JUL-33
  fermerMessage: "Fermer",
  guide: { suivant: "Suivant", precedent: "Précédent", terminer: "Terminé", idees: "Idées", facultatif: "Facultatif", champ: (n: number, total: number) => `Champ ${n} sur ${total}`, introduction: "Je te guide champ par champ. Tu remplis, je t'explique.", fin: "Voilà, tu as fait le tour. Je reste dans le coin si besoin." },
  barre: { reduire: "Réduire le menu", agrandir: "Agrandir le menu", masquer: "Masquer le menu", afficher: "Afficher le menu" }, // M-JUL-34
  poignee: "Largeur du menu : utilise les flèches gauche et droite", // M-JUL-35
} as const;

/** D-341 (Jules J2) : « Demander à la RH ». Jules prépare, la personne relit et envoie, la RH répond elle-même. */
export const JULES_DEMANDE_RH = {
  bouton: "Demander à la RH",
  titre: "Demander à la RH",
  intro: "Je prépare ta demande, tu la relis et tu l'envoies. La RH la reçoit dans ses tâches et te répond elle-même.",
  categorie: "Sujet",
  choisir: "Choisis un sujet",
  categories: { absences: "Absences et congés", entretiens: "Entretiens et objectifs", recrutement: "Recrutement et arrivée", donnees: "Mes informations (fiche, coordonnées)", outil: "Un problème dans l'outil", autre: "Autre" },
  message: "Ton message",
  aide: "N'écris pas d'information de santé ni de motif médical : la RH t'en parlera directement si besoin.",
  envoyer: "Envoyer à la RH",
  annuler: "Annuler",
  envoye: "C'est envoyé. La RH a ta demande dans ses tâches et reviendra vers toi.",
  mesDemandes: "Mes demandes à la RH",
  statuts: { envoyee: "Envoyée", prise_en_charge: "Prise en charge", traitee: "Traitée" },
  aCorriger: "Vérifie ta demande avant de l'envoyer.",
  limite: "Tu as déjà 5 demandes en cours. Attends une réponse de la RH avant d'en envoyer une autre.",
  introuvable: "Cette demande n'existe plus.",
  soi: "Tu ne peux pas traiter ta propre demande.",
  etat: "Cette demande a déjà été traitée.",
  erreur: "La demande n'a pas pu être enregistrée. Réessaie dans un instant.",
  session: "Ta session a expiré. Reconnecte-toi.",
  // Page RH
  pageTitre: "Demandes des collaborateurs",
  pageIntro: "Demandes envoyées depuis Jules. Réponds toi-même à la personne (e-mail, appel, rendez-vous), puis marque la demande comme traitée. Les demandes sont supprimées au bout de 12 mois.",
  vide: "Aucune demande pour le moment",
  videTexte: "Quand un collaborateur écrit à la RH depuis Jules, sa demande arrive ici.",
  prendre: "Je m'en occupe",
  traiter: "Marquer traitée",
  repondre: "Répondre par e-mail",
  depuis: "Écrit depuis",
  par: "par",
  tache: (n: number) => (n > 1 ? `${n} demandes de collaborateurs envoyées depuis Jules à traiter.` : "1 demande de collaborateur envoyée depuis Jules à traiter."),
  tacheLien: "Traiter la demande",
} as const;

/** D-342 (Jules J4) : actions confirmées depuis le tiroir. Jules ne fait rien sans « Confirmer ». */
export const JULES_ACTIONS = {
  aConfirmer: "Je vais valider cette demande :",
  confirmer: "Confirmer",
  annuler: "Annuler",
  fait: "C'est validé. Le collaborateur est prévenu comme d'habitude.",
  echec: "Je n'ai pas pu valider cette demande. Ouvre-la à l'écran pour voir pourquoi.",
  session: "Ta session a expiré. Reconnecte-toi.",
  mention: "Proposé par Jules, à relire avant de confirmer.",
} as const;

/** D-343 : récap des questions posées à Jules (RH). */
export const JULES_RECAP = {
  titre: "Ce que les collaborateurs demandent à Jules (7 derniers jours)",
  vide: "Pas encore assez de questions pour dégager une tendance.",
  ligne: (n: number, libelle: string) => `${n} fois : « ${libelle} ».`,
  note: "Comptes anonymes : un sujet n'apparaît qu'à partir de 5 questions. Jules ne garde ni le texte tapé ni le nom des personnes.",
} as const;

/** D-660 : création d'offre, panneau « Remplis les champs » (remplace le guide champ par champ). */
export const JULES_AIDE_OFFRE = {
  accueil: "Remplis les champs. Tu as une question sur un des champs ?",
  choisir: "Choisis un champ :",
  saisie: "Ou écris ta question",
  exemple: "Ex. : que mettre dans la fourchette de salaire ?",
  demander: "Demander",
  introuvable: "Je n'ai pas trouvé de champ qui correspond. Choisis-en un dans la liste ci-dessus.",
  idees: "Idées",
  facultatif: "Facultatif",
  autre: "Une autre question",
  suivant: "Page 1 remplie. Passe à la page 2 : clique sur « Suivant ».",
  publier: "Publie ton offre !",
  question: "J'ai une question",
  fermer: "Fermer",
} as const;
