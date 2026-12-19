/**
 * Accompagnement « Y aller » (D-100, D-101 contrôle 8) : liste FERMÉE de repères, retrouvés par table de correspondance.
 * La valeur de l'adresse (`?jules=`) n'est jamais insérée dans un sélecteur ni dans du HTML : on regarde seulement si elle est une clé de la table.
 * Une valeur inconnue, un repère absent de la page, un bouton interdit : même comportement, AUCUN halo et AUCUN message (on ne devine pas un droit).
 * Le paramètre ne change aucun droit : le serveur décide de l'accès à la page et au bouton, comme avant.
 */
import { JULES_TIROIR as T } from "@/lib/libelles-jules";
import { URL_IMPORTS } from "@/lib/liens";
import { GUIDE_ACCUEIL, GUIDE_CALENDRIER_RECRUTEMENT, GUIDE_KANBAN, GUIDE_MARCHE_PA, GUIDE_PEOPLE_ANALYTICS, GUIDE_RAPPORTS_PA, GUIDE_CAMPAGNE, GUIDE_DELEGATION, GUIDE_ENTRETIENS, GUIDE_HISTORIQUE_ABSENCES, GUIDE_IMPORT, GUIDE_IMPORTS_A_TRAITER, GUIDE_SUIVRE_ABSENCES, GUIDE_TALENTS, GUIDE_TROUVER_COLLABORATEUR, GUIDE_VIVIER, GUIDE_DECISION_ABSENCE, GUIDE_DEMANDE_RECRUTEMENT, GUIDE_ONBOARDING, GUIDE_ONBOARDING_FIN, GUIDE_POSE_ABSENCE, GUIDE_REPONSE_DEMANDES, GUIDE_STATS_RECRUTEMENT, GUIDE_SUIVI_DEMANDES } from "./guides-formulaires";
import type { CodeChemin } from "./types";

export const PARAMETRE = "jules";
export interface Etape {
  repere: string;
  /** Adresse (href) exacte de l'élément visé : menu ou bouton/onglet de la page. Jamais une donnée de personne. */
  cible: string;
  /** « champ » : élément d'un formulaire, cible = identifiant exact ; Jules explique et donne des idées (guides-formulaires.ts). */
  zone: "menu" | "page" | "champ" | "formulaire";
  nom: string;
  consigne: string;
  /** Zone « champ » : à quoi sert le champ et comment le remplir. */
  explication?: string;
  /** Zone « champ » : idées proposées à la personne. */
  idees?: readonly string[];
  /** Zone « champ » : champ facultatif (dit à la personne). */
  facultatif?: boolean;
  /** Zone « champ » (D-561) : identifiant d'un bouton de la page (ex. « Suivant » d'un formulaire en pages) à actionner une fois si le champ visé n'est pas encore affiché. */
  prealable?: string;
  /** Sous 1024 px, quand la cible n'est pas dans la barre du bas : autre entrée, du menu réel, qui y mène (ANO-QA-02). */
  mobile?: { cible: string; consigne: string };
}

export const CHEMINS: Readonly<Record<CodeChemin, readonly Etape[]>> = {
  "creer-offre": [
    { repere: "creer-offre-1", cible: "/recrutement", zone: "menu", nom: "Recrutement", consigne: "Clique sur « Recrutement »." },
    { repere: "creer-offre-2", cible: "/recrutement/offres/nouvelle", zone: "page", nom: "Nouvelle offre", consigne: "Clique sur « Nouvelle offre »." },
    // D-640 : plus de parcours champ par champ ; une seule étape, le panneau « Remplis les champs » (components/jules/AideOffre.tsx)
    { repere: "creer-offre-3", cible: "/recrutement/offres/nouvelle", zone: "formulaire", nom: "Nouvelle offre", consigne: "Remplis les champs." },
  ],
  "poser-conge": [
    { repere: "poser-conge-1", cible: "/absences", zone: "menu", nom: "Absences", consigne: "Clique sur « Absences »." },
    { repere: "poser-conge-2", cible: "/absences/nouvelle", zone: "page", nom: "Faire une demande d'absence", consigne: "Clique sur « Faire une demande d'absence »." },
    ...GUIDE_POSE_ABSENCE,
  ],
  valider: [
    { repere: "valider-1", cible: "/absences/a-valider", zone: "page", nom: "Demandes à valider", consigne: "Voilà les demandes qui t'attendent. Clique sur « Demandes à valider »." },
    ...GUIDE_DECISION_ABSENCE,
  ],
  onboarding: [
    { repere: "onboarding-1", cible: "/onboarding", zone: "menu", nom: "Onboarding/Offboarding", consigne: "Clique sur « Onboarding/Offboarding » dans le menu." },
    ...GUIDE_ONBOARDING,
    ...GUIDE_ONBOARDING_FIN,
  ],
  importer: [
    { repere: "importer-1", cible: "/collaborateurs", zone: "menu", nom: "Collaborateurs", consigne: "Clique sur « Collaborateurs »." },
    { repere: "importer-2", cible: URL_IMPORTS, zone: "page", nom: "Importer", consigne: "Clique sur « Importer », puis choisis ton fichier." },
    ...GUIDE_IMPORT,
  ],
  "suivre-absences": [
    { repere: "suivre-absences-1", cible: "/absences", zone: "menu", nom: "Absences", consigne: "Clique sur « Absences »." },
    ...GUIDE_SUIVRE_ABSENCES,
  ],
  "historique-absences": [
    { repere: "historique-absences-1", cible: "/absences", zone: "menu", nom: "Absences", consigne: "Clique sur « Absences »." },
    { repere: "historique-absences-2", cible: "/absences/historique", zone: "page", nom: "Historique", consigne: "Clique sur l'onglet « Historique »." },
    ...GUIDE_HISTORIQUE_ABSENCES,
  ],
  delegation: [
    { repere: "delegation-1", cible: "/absences", zone: "menu", nom: "Absences", consigne: "Clique sur « Absences »." },
    { repere: "delegation-2", cible: "/absences/delegation", zone: "page", nom: "Délégation", consigne: "Clique sur l'onglet « Délégation »." },
    ...GUIDE_DELEGATION,
  ],
  accueil: [
    { repere: "accueil-1", cible: "/", zone: "menu", nom: "Accueil", consigne: "Clique sur « Accueil » : tu y trouves l'agenda et tes points à traiter." },
    ...GUIDE_ACCUEIL,
  ],
  "imports-a-traiter": [
    { repere: "imports-a-traiter-1", cible: "/collaborateurs", zone: "menu", nom: "Collaborateurs", consigne: "Clique sur « Collaborateurs »." },
    { repere: "imports-a-traiter-2", cible: URL_IMPORTS, zone: "page", nom: "Importer", consigne: "Clique sur « Importer »." },
    { repere: "imports-a-traiter-3", cible: "/imports?onglet=a-traiter", zone: "page", nom: "À traiter", consigne: "Clique sur l'onglet « À traiter »." },
    ...GUIDE_IMPORTS_A_TRAITER,
  ],
  "trouver-collaborateur": [
    { repere: "trouver-collaborateur-1", cible: "/collaborateurs", zone: "menu", nom: "Collaborateurs", consigne: "Clique sur « Collaborateurs » (« Équipe » pour un manager)." },
    ...GUIDE_TROUVER_COLLABORATEUR,
  ],
  "demande-recrutement": [
    { repere: "demande-recrutement-1", cible: "/recrutement", zone: "menu", nom: "Recrutement", consigne: "Clique sur « Recrutement » (« Mes offres » pour un manager)." },
    { repere: "demande-recrutement-2", cible: "/recrutement/demandes", zone: "page", nom: "Demandes", consigne: "Clique sur l'onglet « Demandes »." },
    { repere: "demande-recrutement-3", cible: "/recrutement/demandes/nouvelle", zone: "page", nom: "Faire une demande", consigne: "Clique sur « Faire une demande »." },
    ...GUIDE_DEMANDE_RECRUTEMENT,
  ],
  "suivre-demande": [
    { repere: "suivre-demande-1", cible: "/recrutement", zone: "menu", nom: "Recrutement", consigne: "Clique sur « Recrutement » (« Mes offres » pour un manager)." },
    { repere: "suivre-demande-2", cible: "/recrutement/demandes", zone: "page", nom: "Demandes", consigne: "Clique sur l'onglet « Demandes »." },
    ...GUIDE_SUIVI_DEMANDES,
  ],
  "repondre-demande": [
    { repere: "repondre-demande-1", cible: "/recrutement", zone: "menu", nom: "Recrutement", consigne: "Clique sur « Recrutement »." },
    { repere: "repondre-demande-2", cible: "/recrutement/demandes", zone: "page", nom: "Demandes", consigne: "Clique sur l'onglet « Demandes »." },
    ...GUIDE_REPONSE_DEMANDES,
  ],
  recrutement: [
    { repere: "recrutement-1", cible: "/recrutement", zone: "menu", nom: "Recrutement", consigne: "Clique sur « Recrutement » (« Mes offres » pour un manager, « Offres ouvertes » pour un collaborateur)." },
    ...GUIDE_KANBAN,
  ],
  "calendrier-recrutement": [
    { repere: "calendrier-recrutement-1", cible: "/recrutement", zone: "menu", nom: "Recrutement", consigne: "Clique sur « Recrutement » (« Mes offres » pour un manager)." },
    { repere: "calendrier-recrutement-2", cible: "/recrutement/calendrier", zone: "page", nom: "Calendrier", consigne: "Clique sur l'onglet « Calendrier »." },
    ...GUIDE_CALENDRIER_RECRUTEMENT,
  ],
  vivier: [
    { repere: "vivier-1", cible: "/recrutement", zone: "menu", nom: "Recrutement", consigne: "Clique sur « Recrutement »." },
    { repere: "vivier-2", cible: "/recrutement/vivier", zone: "page", nom: "Vivier", consigne: "Clique sur l'onglet « Vivier »." },
    ...GUIDE_VIVIER,
  ],
  "statistiques-recrutement": [
    { repere: "statistiques-recrutement-1", cible: "/people-analytics", zone: "menu", nom: "People analytics", consigne: "Clique sur « People analytics »." },
    { repere: "statistiques-recrutement-2", cible: "/people-analytics?onglet=talent", zone: "page", nom: "Talent", consigne: "Clique sur l'onglet « Talent » (le recrutement y est détaillé)." },
    ...GUIDE_STATS_RECRUTEMENT,
  ],
  "creer-campagne": [
    { repere: "creer-campagne-1", cible: "/entretiens", zone: "menu", nom: "Entretiens", consigne: "Clique sur « Entretiens » (onglet « Campagnes »)." },
    ...GUIDE_CAMPAGNE,
  ],
  "people-analytics": [
    { repere: "people-analytics-1", cible: "/people-analytics", zone: "menu", nom: "People analytics", consigne: "Clique sur « People analytics »." },
    ...GUIDE_PEOPLE_ANALYTICS,
  ],
  "rapport-pa": [
    { repere: "rapport-pa-1", cible: "/people-analytics", zone: "menu", nom: "People analytics", consigne: "Clique sur « People analytics »." },
    { repere: "rapport-pa-2", cible: "/people-analytics?onglet=rapports", zone: "page", nom: "Rapports", consigne: "Clique sur l'onglet « Rapports »." },
    ...GUIDE_RAPPORTS_PA,
  ],
  "marche-pa": [
    { repere: "marche-pa-1", cible: "/people-analytics", zone: "menu", nom: "People analytics", consigne: "Clique sur « People analytics »." },
    { repere: "marche-pa-2", cible: "/people-analytics?onglet=marche", zone: "page", nom: "Marché", consigne: "Clique sur l'onglet « Marché »." },
    ...GUIDE_MARCHE_PA,
  ],
  entretiens: [
    { repere: "entretiens-1", cible: "/entretiens", zone: "menu", nom: "Entretiens", consigne: "Clique sur « Entretiens », puis choisis l'onglet indiqué." },
    ...GUIDE_ENTRETIENS,
  ],
  talents: [
    { repere: "talents-1", cible: "/entretiens", zone: "menu", nom: "Entretiens", consigne: "Clique sur « Entretiens »." },
    { repere: "talents-2", cible: "/entretiens?onglet=talents", zone: "page", nom: "Talents", consigne: "Clique sur l'onglet « Talents »." },
    ...GUIDE_TALENTS,
  ],
};

/** Table fermée : repère de l'adresse → (chemin, numéro d'étape). */
const TABLE: ReadonlyMap<string, { chemin: CodeChemin; etape: number }> = new Map(
  (Object.entries(CHEMINS) as [CodeChemin, readonly Etape[]][]).flatMap(([chemin, etapes]) => etapes.map((e, i) => [e.repere, { chemin, etape: i + 1 }] as const)),
);
export const REPERES_AUTORISES: readonly string[] = [...TABLE.keys()];

/** Repère de l'adresse → (chemin, étape), ou null pour TOUTE valeur qui n'est pas une clé de la table (texte piégé, autre type, vide). */
export function repereDepuisParametre(v: unknown): { chemin: CodeChemin; etape: number } | null {
  return typeof v === "string" && v.length <= 40 ? TABLE.get(v) ?? null : null;
}

export const nombreEtapes = (c: CodeChemin): number => CHEMINS[c].length;
export const etapeDe = (c: CodeChemin, n: number): Etape | null => CHEMINS[c][n - 1] ?? null;

/** Adresse de l'étape suivante : même page que la cible cliquée, plus le repère de la liste fermée (aucun nom, aucun identifiant). */
export function adresseAvecRepere(href: string, repere: string): string {
  return `${href}${href.includes("?") ? "&" : "?"}${PARAMETRE}=${repere}`;
}

/** Retire le paramètre de l'adresse (usage unique), garde le reste. */
export function sansParametre(chemin: string, recherche: string, ancre: string): string {
  const p = new URLSearchParams(recherche);
  p.delete(PARAMETRE);
  const q = p.toString();
  return `${chemin}${q ? `?${q}` : ""}${ancre}`;
}

export const TEXTES = { bandeau: T.bandeau, fin: T.fin };
