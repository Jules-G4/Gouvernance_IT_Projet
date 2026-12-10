/**
 * Libellés de l'accueil « copilote » (D-094, D-095 ; docs/maquettes/accueil-copilote.md). Tutoiement total, aucun émoji.
 * Fichier séparé de libelles.ts pour ne pas se marcher dessus avec le lot « tutoiement » ; à fusionner plus tard si l'équipe le souhaite.
 * Jamais de santé, de 9-box, de potentiel, de nom d'une autre personne ni de score dans une phrase de Jules.
 */
const pluriel = (n: number, un: string, plusieurs: string) => (n > 1 ? plusieurs : un);

export const COPILOTE = {
  bonjour: (prenom: string) => `Bonjour ${prenom}`,
  regionAide: "Comment puis-je t'aider ?",
  allerEssentiel: "Aller à l'essentiel",
  // Bloc (2) : l'état du jour (icône + mot, jamais la couleur seule)
  toutAJour: "Tout est à jour",
  // D-153 : rien à faire, mais des suivis en cours (retour d'Elsa PAYAN : « Tout est à jour » contredisait l'entretien affiché)
  suivisEnCours: (n: number) => (n > 1 ? `Rien d'urgent : ${n} suivis en cours` : "Rien d'urgent : 1 suivi en cours"),
  actionsAttendent: (n: number) => (n > 1 ? `${n} tâches t'attendent` : "1 tâche t'attend"), // M-ACC-03
  dontEnRetard: (n: number) => `dont ${n} en retard`,
  panne: "Je n'arrive pas à tout lire pour l'instant.",
  panneSuite: "Réessaie dans un instant.",
  reessayer: "Réessayer",
  // Bloc (3)
  chercher: "Chercher une personne ou une page :",
  chercherTouche: "tape",
  questionLibelle: "Demande à Jules", // M-ACC-04
  questionIndice: "Demande n'importe quoi à Jules…",
  envoyer: "Envoyer",
  questionExemple: (q: string) => `Par exemple : ${q}`,
  toutesQuestions: "Voir toutes mes questions possibles",
  questionsPossibles: "Questions possibles",
  actionsLibelle: "Lancer une action",
} as const;

/** Phrase de Jules (section 2 de la spécification). La première qui est vraie gagne. */
export const PHRASES = {
  collabReponse: "Une réponse t'attend, je te montre où.",
  managerAJour: "Tes demandes sont à jour.",
  managerEntretiens: (n: number) => `${n} ${pluriel(n, "entretien attend", "entretiens attendent")} ta main.`,
  managerRien: "Rien à décider pour l'instant. Tu as un peu de temps devant toi.",
  rhImport: (n: number) => `${n} ${pluriel(n, "ligne d'import attend", "lignes d'import attendent")} ta correction.`,
  // Deux sujets : le verbe est toujours au pluriel
  rhDemandesEntretiens: (n: number, m: number) =>
    `${n} ${pluriel(n, "demande d'absence", "demandes d'absence")} et ${m} ${pluriel(m, "entretien", "entretiens")} sont à traiter.`,
  rhDemandes: (n: number) => `${n} ${pluriel(n, "demande d'absence est", "demandes d'absence sont")} à traiter.`,
  rhEntretiens: (n: number) => `${n} ${pluriel(n, "entretien est", "entretiens sont")} à traiter.`,
} as const;

/** Phrases d'accueil (section 8) : tirées selon le jour de l'année, jamais au hasard. Le prénom est déjà dans le titre : on ne le répète pas. */
export const VARIANTES = {
  // D-384 (audit 10/12, C8) : entre minuit et 5 h, pas de « belle journée pour avancer »
  nuit: [
    "Tu travailles tard. Voici où tu en es.",
    "Petit point de nuit. L'essentiel est là.",
    "Il est tard : voilà ce qui reste, le reste peut attendre demain.",
  ],
  matin: [
    "On regarde ta journée ensemble ?",
    "Café en main ? Voilà ce qui t'attend.",
    "Je t'ai préparé le point du matin.",
    "Belle journée pour avancer. Voici où tu en es.",
  ],
  apresMidi: [
    "Bon après-midi. Voici où tu en es.",
    "Je fais le point pour toi.",
    "Ça avance. Voilà ce qui reste.",
  ],
  soir: [
    "Bonne soirée. Voici où tu en es.",
    "Un dernier point avant de décrocher ?",
    "Voilà ce qui reste pour aujourd'hui.",
  ],
  toutFait: [
    "Tout est à jour. Même moi, je n'ai rien à te reprocher.",
    "Rien à faire. Profite, ça n'arrive pas tous les jours.",
    "Liste vide. Je mets l'eau du thé à chauffer.",
    "Tout est calme. Je surveille, tu respires.",
    "Zéro action. J'ai presque envie de te féliciter deux fois.",
  ],
} as const;

/** Actions directes par vue (section 4) : de simples liens vers des pages existantes, chacune recontrôle les droits. */
export const ACTIONS_AIDE = {
  collaborateur: [
    { href: "/absences/nouvelle", libelle: "Faire une demande d'absence" },
    { href: "/absences", libelle: "Voir mes absences" },
    { href: "/entretiens", libelle: "Mon entretien" },
    { href: "/agenda", libelle: "Mon agenda" },
  ],
  manager: [
    { href: "/absences/a-valider", libelle: "Voir les demandes" },
    { href: "/entretiens?onglet=a_realiser", libelle: "Mes entretiens" },
    { href: "/recrutement", libelle: "Mes offres" },
    { href: "/collaborateurs", libelle: "Mon équipe" },
  ],
  rh: [
    { href: "/imports", libelle: "Importer" },
    { href: "/recrutement/offres/nouvelle", libelle: "Nouvelle offre" },
    { href: "/entretiens?onglet=campagnes", libelle: "Lancer une campagne" },
    { href: "/imports?onglet=a-traiter", libelle: "Voir les incohérences" },
  ],
} as const;

/** Progression (section 7, D-095) : seulement des nombres déjà calculés. */
export const PROGRESSION = {
  titre: "Où tu en es",
  signes: (n: number, m: number) => `${n} ${pluriel(n, "entretien signé", "entretiens signés")} sur ${m}`,
  etape: (n: number, m: number, statut: string) => `Ton entretien : étape ${n} sur ${m} (${statut})`,
  voir: "Voir les entretiens",
  tableauManager: "Voir le tableau de bord de l'équipe",
  tableauErreur: "Le tableau de bord de l'équipe ne s'affiche pas pour l'instant.",
  equipeVideTitre: "Ton équipe est vide pour le moment",
} as const;

/** Visite guidée (section 9) : 3 cartes par rôle, sans humour. */
export const VISITE = {
  titreDialogue: "Visite guidée de l'accueil",
  carte: (i: number, n: number) => `Carte ${i} sur ${n}`,
  suivant: "Suivant",
  terminer: "C'est parti",
  passer: "Passer la visite",
  revoir: "Revoir la visite",
  titres: ["Voici ce que je fais pour toi", "Voici où tu trouves quoi", "Pose-moi une question quand tu veux"],
  textes: {
    collaborateur: [
      "Je te montre ce qui t'attend : ta demande, ton entretien.",
      "Tes absences, ton entretien : tout part de l'accueil. Astuce : touche / pour chercher.",
    ],
    manager: [
      "Je te montre les demandes et les entretiens qui attendent ta décision.",
      "Ton équipe, les demandes, le recrutement : tout part de l'accueil. Astuce : touche / ou Ctrl+K, depuis n'importe quelle page.",
    ],
    rh: [
      "Je te montre les imports, les demandes et la campagne en un coup d'oeil.",
      "Collaborateurs, import, recrutement, entretiens : le menu te mène partout. Astuce : touche / ou Ctrl+K pour chercher ou agir en 2 touches.",
    ],
  },
  exemples: {
    collaborateur: "Combien de jours de congés me reste-t-il ?",
    manager: "Qui est absent cette semaine ?",
    rh: "Combien de demandes sont à valider ?",
  },
  exemplePrefixe: "Par exemple : ",
} as const;

/** D-153 : bloc « Mes droits et opportunités » de l'accueil collaborateur (retours d'Elsa PAYAN du 01/12/2026). */
export const ACCUEIL_COLLAB = {
  titre: "Mes droits et opportunités",
  droits: "Mes droits",
  offres: "Offres qui pourraient t'intéresser",
} as const;
