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
import { contientRadical, mots } from "./normalisation";
import type { LienReponse, ProfilAssistant, VueAssistant } from "./types";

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
  /** Groupes de radicaux : au moins 2 par groupe (garde-fou testé). */
  groupes: string[][];
  /** Radicaux qui écartent la fiche (l'intention de données garde alors sa priorité). */
  sauf?: string[];
  droits: Intention["droits"];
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
  numero: 1, code: "FICHE_01", exemple: "Où créer une offre ?",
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
  numero: 2, code: "FICHE_02", exemple: "Où retrouver un entretien ?",
  questions: ["Où retrouver un entretien ?", "Où trouver mon entretien ?", "Où est mon entretien ?"],
  groupes: [["retrouv", "entretien"], ["trouv", "entretien"], ["ou", "est", "entretien"]],
  droits: TOUS, sources: ["D-084"],
  contenu: (profil, vue) => {
    const l = lien("/entretiens", "Ouvrir « Entretiens »", "/entretiens");
    if (profil === "COLLABORATEUR" || vue === "collaborateur") return { texte: "Ouvre Entretiens : tu y retrouves ton entretien.", lien: l };
    if (vue === "manager") {
      return { texte: "Ouvre Entretiens, puis choisis l'onglet :", lien: l, lignes: ["« À réaliser » : les entretiens que tu conduis.", "« Mon équipe » : le suivi de ta ligne hiérarchique.", "« Mes entretiens » : le tien."] };
    }
    return { texte: "Ouvre Entretiens, puis choisis l'onglet :", lien: l, lignes: ["« Campagnes » : le suivi des campagnes.", "« À réaliser » : les entretiens que tu conduis.", "« Mes entretiens » : le tien."] };
  },
});

const FICHE_04 = fiche({
  numero: 4, code: "FICHE_04", exemple: "Où valider les demandes de mon équipe ?",
  questions: ["Où valider les demandes de mon équipe ?", "Comment valider une demande d'absence ?", "Où traiter les demandes de congé ?"],
  groupes: [["valider", "demande"], ["valider", "absence"], ["valider", "conge"], ["traiter", "demande"], ["approuver", "demande"], ["refuser", "demande"]],
  droits: RH_MANAGER, sources: ["RG-GTA-86"],
  contenu: () => ({
    texte: "Ouvre Absences, puis l'onglet « À traiter » (page « Demandes à valider »).",
    lignes: ["Tu y trouves les demandes dont tu es le valideur : tu peux les valider ou les refuser (un refus demande un motif).", "Tes propres demandes n'y figurent jamais."],
    lien: lien("/absences/a-valider", "Ouvrir « Demandes à valider »", "/absences"),
  }),
});

// --- Processus GTA : comment ? ---------------------------------------------------------------------------------------------------------
/** On pose ses congés depuis la Vue collaborateur seulement (RG-GTA-65 point 6, D-077) : ailleurs, pas de lien vers le formulaire. */
const FICHE_09 = fiche({
  numero: 9, code: "FICHE_09", exemple: "Comment poser un congé ?",
  questions: ["Comment poser un congé ?", "Comment prendre des congés ?", "Comment demander un RTT ?", "Comment poser un CP ?"],
  groupes: [["poser", "conge"], ["prendre", "conge"], ["demander", "conge"], ["poser", "absence"], ["demander", "absence"], ["poser", "rtt"], ["demander", "rtt"], ["poser", "cp"], ["demander", "cp"]],
  sauf: ["combien", "rest", "solde"], // « Combien de RTT puis-je poser ? » reste une question de solde
  droits: TOUS, sources: ["RG-GTA-54", "RG-GTA-65", "RG-GTA-69", "RG-GTA-75", "D-077"],
  contenu: (profil, vue) => {
    const etapes = [
      "1. Ouvre Mes absences, puis « Poser un congé ».",
      "2. Choisis le type et les dates (demi-journée possible au premier et au dernier jour).",
      "3. Vérifie la durée en jours ouvrés et ton solde après validation.",
      "4. Envoie ta demande, ou enregistre-la en brouillon. Ton solde ne bouge qu'à la validation.",
    ];
    if (profil === "COLLABORATEUR" || vue === "collaborateur") return { texte: "Voici les étapes pour poser un congé :", lignes: etapes, lien: lien("/absences/nouvelle", "Ouvrir « Poser un congé »", "/absences") };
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
    lien: profil === "COLLABORATEUR" || vue === "collaborateur" ? lien("/absences/nouvelle", "Ouvrir « Poser un congé »", "/absences") : null,
  }),
});

export const FICHES: Fiche[] = [FICHE_01, FICHE_02, FICHE_04, FICHE_09, FICHE_11];
