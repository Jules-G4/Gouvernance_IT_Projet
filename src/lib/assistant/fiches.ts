/**
 * Fiches de Jules Copilot (D-091) : réponses écrites à l'avance (texte fixe + un lien), choisies par mots-clés.
 * Aucune lecture de donnée personnelle ni de la base, aucune IA, aucun appel externe : une fiche explique et oriente.
 *
 * Reconnaissance (piège n°1 de docs/produit/jules-copilote-20-fiches.md) :
 *  - une fiche se déclenche par un groupe d'AU MOINS 2 radicaux ; le groupe le plus long l'emporte, fiches et intentions de données confondues ;
 *  - à égalité de score, la FICHE gagne sur l'intention de données (« Où créer une offre d'emploi ? » explique, il ne liste pas les offres) ;
 *  - une fiche peut déclarer des radicaux `sauf` : s'ils apparaissent, elle ne se déclenche pas et l'intention de données garde sa priorité
 *    (« Combien de RTT puis-je poser ? » reste une question de solde).
 * Rôle et vue sont contrôlés avant toute réponse ; hors rôle ou hors vue, la réponse est la réponse NEUTRE commune (service.ts).
 * Les liens viennent du menu réel (navigation.ts) et ne sont jamais donnés à une personne dont le menu ne contient pas la rubrique.
 */
import { entreesLaterales, type Role } from "@/components/coquille/navigation";
import { scoreIntention, TOUS, RH_MANAGER, RH_SEUL, estAutorisee, exemplesPour, type Intention } from "./intentions";
import { NAVIGATION } from "@/lib/libelles";
import { contientRadical, mots } from "./normalisation";
import type { CodeChemin, LienReponse, ProfilAssistant, VueAssistant } from "./types";

/** Lien d'une fiche : `menu` est l'adresse de la rubrique du menu qui contient la page (le lien n'est donné que si le menu la montre). */
export interface LienFiche extends LienReponse { menu: string }

export interface ContenuFiche { texte: string; lignes?: string[]; lien?: LienFiche | null }

export interface Fiche {
  numero: number;
  /** Code écrit dans le journal à la place du texte : « FICHE_09 ». */
  code: string;
  /** Question proposée dans la liste d'aide. */
  exemple: string;
  /** Autres formulations qui doivent retrouver cette fiche (testées). */
  questions: string[];
  /** Formulations de plus, utilisées seulement par le moteur de compréhension (proximité, fautes de frappe) : le choix par radicaux ne les lit pas. */
  plus?: string[];
  /** Groupes de radicaux : au moins 2 par groupe (garde-fou testé). */
  groupes: string[][];
  /** Radicaux qui écartent la fiche (l'intention de données garde alors sa priorité). */
  sauf?: string[];
  droits: Intention["droits"];
  /** Fiche sensible (D-101) : candidature, entretien, performance, 9-box, salaire, santé. Elle s'affiche, puis disparaît : jamais dans les questions récentes ni le fil conservé. */
  sensible?: boolean;
  /** Chemin accompagné « Y aller » : proposé seulement si la fiche donne un lien autorisé par le menu réel de la personne. */
  chemin?: CodeChemin;
  /** Règles (RG-…) et décisions (D-…) dont le texte découle : leur existence dans docs/ est testée. */
  sources: string[];
  /** Texte écrit pour le rôle ET la vue de la personne (le serveur les a relus). */
  contenu(profil: ProfilAssistant, vue: VueAssistant): ContenuFiche;
}

export { TOUS, RH_MANAGER, RH_SEUL };

/** Rôle du menu affiché : la vue plafonne le profil (layout : roleNav). */
export const roleDuMenu = (profil: ProfilAssistant, vue: VueAssistant): Role =>
  profil === "COLLABORATEUR" || vue === "collaborateur" ? "COLLABORATEUR" : vue === "rh" ? "RH_ADMIN" : "MANAGER";

/** Le lien n'est conservé que si la rubrique du menu réel de cette personne le contient. Sinon : aucun lien. */
export function lienAutorise(lien: LienFiche | null | undefined, profil: ProfilAssistant, vue: VueAssistant): LienReponse | null {
  if (!lien) return null;
  const menu = entreesLaterales(roleDuMenu(profil, vue), null);
  return menu.some((e) => e.href === lien.menu) ? { href: lien.href, libelle: lien.libelle } : null;
}

/** Fiche la plus précise (plus grand groupe), hors fiches écartées par un radical `sauf`. À égalité : la première de la liste. */
export function scoreFiche(texte: string, fiches: readonly Fiche[] = FICHES): { f: Fiche; score: number } | null {
  const m = mots(texte);
  let meilleure: { f: Fiche; score: number } | null = null;
  for (const f of fiches) {
    if (f.sauf?.some((r) => contientRadical(m, r))) continue;
    for (const g of f.groupes) {
      if (g.every((r) => contientRadical(m, r)) && (!meilleure || g.length > meilleure.score)) meilleure = { f, score: g.length };
    }
  }
  return meilleure;
}

export type Choix = { type: "fiche"; fiche: Fiche } | { type: "intention"; intention: Intention };

/** Choix entre fiche et intention de données : le plus grand score ; à égalité, la fiche. Aucune lecture de donnée. */
export function choisir(texte: string, fiches: readonly Fiche[] = FICHES): Choix | null {
  const f = scoreFiche(texte, fiches);
  const d = scoreIntention(texte);
  if (f && (!d || f.score >= d.score)) return { type: "fiche", fiche: f.f };
  if (d) return { type: "intention", intention: d.i };
  return null;
}

/** Ce que Jules sait faire pour cette personne : questions de données, puis fiches (rôle et vue). */
export const exemplesAide = (profil: ProfilAssistant, vue: VueAssistant, fiches: readonly Fiche[] = FICHES): string[] => [
  ...exemplesPour(profil, vue),
  ...fiches.filter((f) => estAutorisee(f, profil, vue)).map((f) => f.exemple),
];

// ---------------------------------------------------------------------------
// Les fiches du lot D-091 (ajoutées étape par étape)
// ---------------------------------------------------------------------------
const fiche = (f: Fiche): Fiche => f;
const lien = (href: string, libelle: string, menu: string): LienFiche => ({ href, libelle, menu });

// --- Navigation : où ? ---------------------------------------------------------------------------------------------------------------
const FICHE_01 = fiche({
  numero: 1, code: "FICHE_01", chemin: "creer-offre", exemple: "Où créer une offre ?",
  questions: ["Où créer une offre ?", "Comment créer une offre d'emploi ?", "Où ouvrir un poste ?", "Comment publier une offre ?"],
  groupes: [["creer", "offre"], ["cree", "offre"], ["creation", "offre"], ["publier", "offre"], ["ajouter", "offre"], ["ouvrir", "poste"]],
  droits: RH_SEUL, sources: ["RG-REC-02", "RG-REC-05"],
  contenu: () => ({
    texte: "Va dans Recrutement, puis clique sur « Nouvelle offre ». L'offre démarre en brouillon : tu la publies quand elle est prête.",
    lien: lien("/recrutement/offres/nouvelle", "Ouvrir « Nouvelle offre »", "/recrutement"),
  }),
});

/** Onglets réels : voir `ongletsDisponibles` (src/lib/entretiens/onglets.ts) ; un test compare ces textes à ce calcul. */
const FICHE_02 = fiche({
  numero: 2, code: "FICHE_02", sensible: true, exemple: "Où retrouver un entretien ?",
  questions: ["Où retrouver un entretien ?", "Où trouver mon entretien ?", "Où est mon entretien ?"],
  groupes: [["retrouv", "entretien"], ["trouv", "entretien"], ["ou", "est", "entretien"]],
  droits: TOUS, sources: ["D-084"],
  contenu: (profil, vue) => {
    const l = lien("/entretiens", "Ouvrir « Entretiens »", "/entretiens");
    if (profil === "COLLABORATEUR" || vue === "collaborateur") return { texte: "Ouvre Entretiens : tu y retrouves ton entretien.", lien: l };
    if (vue === "manager") {
      return { texte: "Ouvre Entretiens, puis choisis l'onglet :", lien: l, lignes: ["« Mon équipe » : toute ta ligne hiérarchique ; le filtre « À faire » montre les entretiens que tu conduis.", "Ton propre entretien : change de vue (Collaborateur) avec le sélecteur en haut à gauche."] };
    }
    return { texte: "Ouvre Entretiens, puis choisis l'onglet :", lien: l, lignes: ["« Campagnes » : le suivi des campagnes.", "« Mes évaluations à conduire » (visible seulement s'il y en a) : les entretiens que tu conduis.", "Ton propre entretien : change de vue (Collaborateur) avec le sélecteur en haut à gauche."] };
  },
});

const FICHE_04 = fiche({
  numero: 4, code: "FICHE_04", chemin: "valider", exemple: "Où valider les demandes de mon équipe ?",
  questions: ["Où valider les demandes de mon équipe ?", "Comment valider une demande d'absence ?", "Où traiter les demandes de congé ?"],
  groupes: [["valider", "demande"], ["valider", "absence"], ["valider", "conge"], ["traiter", "demande"], ["approuver", "demande"], ["refuser", "demande"]],
  // D-342 : « Quelles demandes dois-je valider ? », « Combien… » demandent la LISTE (intention ABSENCES_A_VALIDER), pas le chemin
  sauf: ["quel", "combien", "dois"],
  droits: RH_MANAGER, sources: ["RG-GTA-86"],
  contenu: () => ({
    texte: "Ouvre Absences, puis l'onglet « À faire » (page « Demandes à valider »).",
    lignes: ["Tu y trouves les demandes dont tu es le valideur : tu peux les valider ou les refuser (un refus demande un motif).", "Tes propres demandes n'y figurent jamais."],
    lien: lien("/absences/a-valider", "Ouvrir « Demandes à valider »", "/absences"),
  }),
});

// --- Processus GTA : comment ? ---------------------------------------------------------------------------------------------------------
/** On pose ses congés depuis la Vue collaborateur seulement (RG-GTA-65 point 6, D-077) : ailleurs, pas de lien vers le formulaire. */
const FICHE_09 = fiche({
  numero: 9, code: "FICHE_09", chemin: "poser-conge", exemple: "Comment poser un congé ?",
  questions: ["Comment faire une demande d'absence ?", "Comment poser un congé ?", "Comment prendre des congés ?", "Comment demander un RTT ?", "Comment poser un CP ?"],
  groupes: [["poser", "conge"], ["prendre", "conge"], ["demander", "conge"], ["poser", "absence"], ["demander", "absence"], ["poser", "rtt"], ["demander", "rtt"], ["poser", "cp"], ["demander", "cp"], ["faire", "demande", "absence"]],
  sauf: ["combien", "rest", "solde"], // « Combien de RTT puis-je poser ? » reste une question de solde
  droits: TOUS, sources: ["RG-GTA-54", "RG-GTA-65", "RG-GTA-69", "RG-GTA-75", "D-077"],
  contenu: (profil, vue) => {
    const etapes = [
      `1. Ouvre « ${NAVIGATION.absencesCollaborateur} » (« ${NAVIGATION.conges} » dans la barre du bas du téléphone), puis « Faire une demande d'absence ».`,
      "2. Choisis le type et les dates (demi-journée possible au premier et au dernier jour).",
      "3. Vérifie la durée en jours ouvrés et ton solde après validation.",
      "4. Envoie ta demande, ou enregistre-la en brouillon. Ton solde ne bouge qu'à la validation.",
    ];
    if (profil === "COLLABORATEUR" || vue === "collaborateur") return { texte: "Voici les étapes pour faire une demande d'absence :", lignes: etapes, lien: lien("/absences/nouvelle", "Ouvrir « Faire une demande d'absence »", "/absences") };
    return { texte: "On pose ses congés depuis la Vue collaborateur : choisis-la dans « Changer de vue » (en haut), puis suis ces étapes :", lignes: etapes };
  },
});

/** Exemple chiffré vérifié par un test avec le calcul réel (src/lib/absences/calendrier.ts) : 21/12/2026 au 04/01/2027 = 9 jours ouvrés. */
const FICHE_11 = fiche({
  numero: 11, code: "FICHE_11", exemple: "Comment sont comptés les jours d'absence ?",
  questions: ["Comment sont comptés les jours d'absence ?", "Comment est calculée la durée d'un congé ?", "Les jours fériés comptent-ils ?", "Une demi-journée compte combien ?"],
  groupes: [["compt", "jour"], ["compt", "absence"], ["compt", "conge"], ["calcul", "jour"], ["calcul", "duree"], ["jour", "ouvre"], ["ferie", "compt"], ["ferie", "conge"], ["ferie", "absence"], ["demi", "journee"]],
  sauf: ["rest", "solde"],
  droits: TOUS, sources: ["RG-GTA-50", "RG-GTA-51", "RG-GTA-52", "RG-GTA-55"],
  contenu: (profil, vue) => ({
    texte: "Les jours sont comptés en jours ouvrés : du lundi au vendredi, sans les jours fériés. Une demi-journée compte 0,5 jour.",
    lignes: ["Exemple : du 21/12/2026 au 04/01/2027, cela fait 9 jours ouvrés (le 25/12 et le 01/01 sont fériés)."],
    lien: profil === "COLLABORATEUR" || vue === "collaborateur" ? lien("/absences/nouvelle", "Ouvrir « Faire une demande d'absence »", "/absences") : null,
  }),
});

// --- Processus Recrutement et Talent ---------------------------------------------------------------------------------------------------
/** Colonnes et réserves : RG-REC-09, 11, 12, 13 ; noms vérifiés par un test contre `COLONNES` (src/lib/recrutement/regles.ts). */
const FICHE_13 = fiche({
  numero: 13, code: "FICHE_13", sensible: true, exemple: "Comment avancer un candidat ?",
  questions: ["Comment avancer un candidat ?", "Comment déplacer un candidat dans le Kanban ?", "Comment refuser un candidat ?"],
  groupes: [["avanc", "candidat"], ["avanc", "candidature"], ["deplacer", "candidat"], ["deplacer", "carte"], ["refuser", "candidat"], ["changer", "etape", "candidat"]],
  droits: RH_MANAGER, sources: ["RG-REC-09", "RG-REC-11", "RG-REC-12", "RG-REC-13"],
  contenu: (profil) => ({
    texte: "Ouvre Recrutement (« Mes offres » pour un manager), puis l'offre concernée : tu déplaces la carte du candidat d'une colonne à la fois (glisser-déposer ou bouton « Déplacer »).",
    lignes: [
      "Les colonnes : Nouveau, Présélectionné, Entretien planifié, Offre envoyée, Intégré.",
      "Un refus demande un motif choisi dans une liste.",
      profil === "RH_ADMIN"
        ? "« Offre envoyée » et « Intégré » sont réservés au service RH : c'est à toi de les passer."
        : "« Offre envoyée » et « Intégré » sont réservés au service RH. Tu agis sur les offres qui te sont rattachées.",
    ],
    lien: lien("/recrutement", "Ouvrir « Recrutement »", "/recrutement"),
  }),
});

/** « Vu et pris connaissance » : RG-ENT-09 (ce n'est pas un accord), RG-ENT-10 (Signé : non modifiable, sauf le suivi des objectifs). */
const FICHE_15 = fiche({
  numero: 15, code: "FICHE_15", sensible: true, exemple: "Que signifie « Vu et pris connaissance » ?",
  questions: ["Que signifie « Vu et pris connaissance » ?", "À quoi sert « Vu et pris connaissance » ?", "Comment signer mon entretien ?"],
  groupes: [["pris", "connaissance"], ["vu", "connaissance"], ["signer", "entretien"], ["signature", "entretien"]],
  droits: TOUS, sources: ["RG-ENT-09", "RG-ENT-10"],
  contenu: () => ({
    texte: "« Vu et pris connaissance » : tu confirmes avoir lu ton entretien. Ce n'est pas un accord.",
    lignes: [
      "Tu peux ajouter tes commentaires avant de cliquer.",
      "Le bouton apparaît quand ton entretien est Soumis (prêt à lire).",
      "Ensuite l'évaluateur le finalise : l'entretien devient Signé et n'est plus modifiable (seul le suivi des objectifs reste ouvert).",
    ],
    lien: lien("/entretiens", "Ouvrir « Entretiens »", "/entretiens"),
  }),
});

// --- Rôles et permissions (confrontées à docs/rgpd/matrice-droits.md : VUE-01 à 03, ABS-16, ABS-17, PB-01, RG-ENT-13) ------------------
/** La vue plafonne les droits (RG-GTA-98). Un collaborateur n'a qu'une vue : le texte ne révèle pas le rôle réel d'une autre personne. */
const FICHE_17 = fiche({
  numero: 17, code: "FICHE_17", exemple: "À quoi sert la vue Collaborateur ?",
  questions: ["À quoi sert la vue Collaborateur ?", "Comment changer de vue ?", "Pourquoi changer de vue ?"],
  groupes: [["sert", "vue"], ["sert", "vues"], ["chang", "vue"], ["chang", "vues"]],
  droits: TOUS, sources: ["RG-GTA-98", "D-077"],
  contenu: (profil) => profil === "COLLABORATEUR"
    ? { texte: "Tu n'as qu'une vue : la tienne, avec seulement tes propres informations." }
    : {
      texte: "La vue Collaborateur te donne les droits d'un collaborateur, même si tu es RH ou manager : tu ne vois que tes propres informations.",
      lignes: ["C'est dans cette vue que tu poses tes congés.", "Pour changer de vue, utilise « Changer de vue » dans l'en-tête."],
    },
});

/** D-006 (ligne hiérarchique), RG-ENT-13 (évaluateur), PB-01 (offres rattachées). Version courte, sans talents ni candidats, pour un collaborateur ou la vue Collaborateur. */
const FICHE_18 = fiche({
  numero: 18, code: "FICHE_18", exemple: "Que peut faire un manager ?",
  questions: ["Que peut faire un manager ?", "Que peuvent faire les managers ?", "Quels sont les droits d'un manager ?", "Quel est le rôle d'un manager ?"],
  groupes: [["peut", "manager"], ["peuvent", "manager"], ["droit", "manager"], ["role", "manager"]],
  droits: TOUS, sources: ["D-006", "RG-ENT-13", "RG-GTA-86"],
  contenu: (profil, vue) => profil === "COLLABORATEUR" || vue === "collaborateur"
    ? { texte: "Un manager suit son équipe : ses absences et ses entretiens." }
    : {
      texte: "Un manager voit sa ligne hiérarchique (ses collaborateurs directs et indirects). Il peut :",
      lignes: ["valider ou refuser les absences dont il est le valideur ;", "conduire les entretiens dont il est l'évaluateur ;", "suivre les candidatures des offres qui lui sont rattachées."],
      lien: lien("/collaborateurs", profil === "RH_ADMIN" ? "Ouvrir « Collaborateurs »" : "Ouvrir « Équipe »", "/collaborateurs"),
    },
});

/**
 * ABS-16 / RG-GTA-85 : type et dates, sans commentaire ni pièce jointe, dans les vues d'équipe (D-151) ; un collaborateur ne voit que lui-même (QR-21) ;
 * le valideur voit sa demande pour la traiter (RG-GTA-86) ; le service RH consulte le détail (ABS-17). L'agenda est un widget de l'Accueil (D-078).
 */
const FICHE_19 = fiche({
  numero: 19, code: "FICHE_19", exemple: "Qui voit mes absences ?",
  questions: ["Qui voit mes absences ?", "Qui peut voir mes absences ?", "Mon manager voit-il mes absences ?", "Mes collègues peuvent-ils voir mes absences ?"],
  groupes: [["qui", "voit", "absence"], ["qui", "voir", "absence"], ["manager", "voit", "absence"], ["manager", "voir", "absence"], ["collegue", "voir", "absence"], ["collegue", "voit", "absence"], ["visible", "absence"]],
  droits: TOUS, sources: ["RG-GTA-62", "RG-GTA-85", "RG-GTA-86", "D-051", "D-078"],
  contenu: () => ({
    texte: "Dans l'agenda de l'Accueil, les managers de ta ligne hiérarchique et le service RH voient le type de l'absence et les dates, jamais le commentaire ni les documents justificatifs.",
    lignes: ["Tes collègues ne voient pas tes absences.", "Pour traiter ta demande, ton valideur en voit le détail, sauf ce qui relève du service RH : le type d'une absence traitée par le service RH ne lui est jamais montré. Le service RH peut aussi la consulter."],
    lien: lien("/", "Ouvrir l'Accueil (agenda)", "/"),
  }),
});

/** Imports : bouton « Importer » de la page Collaborateurs, réservé au RH_ADMIN en vue RH (D-099 : plus d'entrée dans la barre latérale). Fiche 6 de `jules-copilote-20-fiches.md`. */
const FICHE_06 = fiche({
  numero: 6, code: "FICHE_06", chemin: "importer", exemple: "Où importer le fichier des collaborateurs ?",
  questions: ["Où importer le fichier des collaborateurs ?", "Comment importer un fichier CSV ?", "Où charger le fichier des collaborateurs ?"],
  groupes: [["import", "fichier"], ["import", "csv"], ["charger", "fichier"]],
  droits: RH_SEUL, sources: ["RG-GTA-28", "D-050"],
  contenu: () => ({
    texte: "Ouvre Collaborateurs, puis clique sur « Importer » : tu choisis ton fichier, puis tu lis le rapport. Les lignes à corriger sont dans « À traiter ».",
    lien: lien("/collaborateurs", "Ouvrir « Collaborateurs »", "/collaborateurs"),
  }),
});

/** Onboarding : entrée du menu du RH, D-250 (RG-REC-30 : fiche générée à « Intégré »). Sensible : il découle d'une candidature. */
const FICHE_21 = fiche({
  numero: 21, code: "FICHE_21", sensible: true, chemin: "onboarding", exemple: "Où retrouver l'onboarding d'une nouvelle arrivée ?",
  questions: ["Où retrouver l'onboarding d'une nouvelle arrivée ?", "Où est l'onboarding ?", "Comment préparer l'onboarding ?"],
  groupes: [["onboarding", "retrouv"], ["onboarding", "ou", "est"], ["onboarding", "prepar"], ["onboarding", "trouv"]],
  droits: RH_SEUL, sources: ["RG-REC-30"],
  contenu: () => ({
    texte: "Ouvre « Onboarding » dans le menu : tu y retrouves les fiches des personnes intégrées, avec leur checklist.",
    lien: lien("/onboarding", "Ouvrir « Onboarding »", "/onboarding"),
  }),
});

export const FICHES: Fiche[] = [FICHE_01, FICHE_02, FICHE_04, FICHE_06, FICHE_09, FICHE_11, FICHE_13, FICHE_15, FICHE_17, FICHE_18, FICHE_19, FICHE_21];

// ---------------------------------------------------------------------------
// Vitrine : scénario de démonstration de 90 secondes (docs/produit/jules-copilote-20-fiches.md, section 6)
// ---------------------------------------------------------------------------
export interface EtapeDemo { temps: string; qui: "collaborateur" | "rh" | "rh_vue_collaborateur" | "tous"; fiche: number }
/** Pas de changement de compte : la vue Collaborateur de la personne RH suffit. La fiche 1 posée par le collaborateur montre la réponse neutre. */
export const SCENARIO_DEMO: readonly EtapeDemo[] = [
  { temps: "0:00 à 0:15", qui: "collaborateur", fiche: 9 },
  { temps: "0:15 à 0:30", qui: "collaborateur", fiche: 11 },
  { temps: "0:30 à 0:45", qui: "collaborateur", fiche: 1 },
  { temps: "0:45 à 1:00", qui: "rh", fiche: 1 },
  { temps: "0:45 à 1:00", qui: "rh", fiche: 13 },
  { temps: "1:00 à 1:15", qui: "rh_vue_collaborateur", fiche: 18 },
  { temps: "1:15 à 1:30", qui: "tous", fiche: 19 },
];

/** D-285 : en vue RH, les questions du cœur de métier (recrutement, onboarding) passent en tête : créer une offre, avancer un candidat, onboarding, entretien. */
export const PRIORITE_VUE_RH: readonly number[] = [1, 13, 21, 2];

/** Questions proposées (accueil, tiroir de Jules, page /assistant) : en vue RH, d'abord le cœur de métier (D-285) ; puis le scénario de démonstration (dans l'ordre), puis le reste de ce que Jules sait faire. */
export function suggestionsPour(profil: ProfilAssistant, vue: VueAssistant, fiches: readonly Fiche[] = FICHES): string[] {
  const connues = exemplesAide(profil, vue, fiches);
  const tete = vue === "rh" ? PRIORITE_VUE_RH : [];
  const demo = [...new Set([...tete, ...SCENARIO_DEMO.map((e) => e.fiche)])]
    .map((n) => fiches.find((f) => f.numero === n))
    .filter((f): f is Fiche => !!f && connues.includes(f.exemple))
    .map((f) => f.exemple);
  return [...demo, ...connues.filter((q) => !demo.includes(q))];
}
