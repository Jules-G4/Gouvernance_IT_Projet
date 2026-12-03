/**
 * Textes de l'analyse des CV et de la correspondance avec l'offre (maquette docs/maquettes/analyse-cv.md, M-ACV-01 à 11 ; D-140).
 * Tutoiement à l'intérieur de l'application (D-094). Aucun texte ne présente le pourcentage comme un verdict (RG-REC-59).
 */
import type { RaisonNonCalcule, ResumeCorrespondance } from "@/lib/recrutement/correspondance";

export const LIBELLES_CORRESPONDANCE = {
  // M-ACV-01 : texte d'exemple de la barre de recherche
  placeholder: "Cherche un nom, une compétence ou un mot du CV, par ex. : GPEC paie",
  placeholderCourt: "Nom, compétence ou mot du CV",
  placeholderVivier: "Cherche un nom, une étiquette ou un mot du CV",
  // Filtre et tri (RG-FIL-19, 20)
  filtre: "Correspondance",
  toutes: "Toutes",
  seuil: (s: number) => `${s} % et plus`,
  tri: "Correspondance (décroissante)",
  // M-ACV-04
  afficherNonCalculees: "Afficher",
  pastilleNonCalculees: "+ non calculées",
  // Fiche (RG-REC-58)
  titreBloc: "Correspondance avec l'offre",
  trouvees: "Trouvées",
  manquantes: "Manquantes",
  aucune: "aucune",
  aideLecture: "Aide à la lecture : ne remplace pas l'examen du CV. Aucune décision n'est prise automatiquement.", // M-ACV-02
  commentCalcule: "Comment c'est calculé ?",
  explication: "Les compétences de l'offre et celles des collaborateurs qui occupent ce poste sont cherchées, mot pour mot, dans le texte du CV. Chaque compétence compte une fois. Les synonymes et les abréviations ne sont pas reconnus.", // M-ACV-03
  nonCalcule: "Non calculé",
  enCours: "Analyse du CV en cours…", // M-ACV-09
  enCoursCourt: "Analyse…",
  // Recherche dans le CV (RG-FIL-21)
  trouveDansCv: "Trouvé dans le CV :",
  ouvrirCv: "Ouvrir le CV",
  // Vivier (RG-FIL-22)
  comparer: "Comparer à l'offre",
  aucuneOffre: "Aucune offre",
  choisirOffre: "Choisis d'abord une offre à comparer.", // M-ACV-10
  pastilleComparee: (intitule: string) => `Comparée à : ${intitule}`,
} as const;

/** M-ACV-04 : « N candidature(s) non calculée(s) n'est (ne sont) pas filtrée(s). » */
export function texteNonCalculees(n: number, unite: "candidature" | "personne" = "candidature"): string {
  if (unite === "personne") return n > 1 ? `${n} personnes non calculées ne sont pas filtrées.` : "1 personne non calculée n'est pas filtrée.";
  return n > 1 ? `${n} candidatures non calculées ne sont pas filtrées.` : "1 candidature non calculée n'est pas filtrée.";
}

/** M-ACV-05 à 08 : raison d'un « Non calculé ». */
export const RAISONS_NON_CALCULE: Record<RaisonNonCalcule, string> = {
  sans_cv: "Pas de CV : rien à analyser.",
  cv_lien: "CV en lien : non analysé. Ouvre le lien pour le lire.",
  cv_illisible: "Ce CV ne contient pas de texte lisible (par exemple un document scanné). Ouvre-le pour le lire.",
  offre_sans_mot_cle: "L'offre n'a pas de compétence et le poste n'a pas de titulaire actif : rien à comparer. Ajoute des compétences à l'offre pour obtenir une correspondance.",
};

/** Texte court du badge (carte, ligne de liste). */
export function texteBadge(c: ResumeCorrespondance): string {
  if (c.etat === "calcule") return `${c.pourcentage} %`;
  return c.etat === "en_cours" ? LIBELLES_CORRESPONDANCE.enCoursCourt : LIBELLES_CORRESPONDANCE.nonCalcule;
}

/** Nom accessible du badge (sélecteur stable des tests E2E, maquette §9). */
export function nomAccessibleBadge(c: ResumeCorrespondance): string {
  if (c.etat === "calcule") return `Correspondance avec l'offre : ${c.pourcentage} %`;
  if (c.etat === "en_cours") return `Correspondance avec l'offre : ${LIBELLES_CORRESPONDANCE.enCours}`;
  return `Correspondance avec l'offre : ${LIBELLES_CORRESPONDANCE.nonCalcule}. ${RAISONS_NON_CALCULE[c.raison]}`;
}

/** Phrase de synthèse du bloc de la fiche. */
export function phraseSynthese(trouvees: number, total: number): string {
  if (trouvees === 0) return `aucune des ${total} compétences de l'offre n'a été trouvée dans le CV`;
  return `${trouvees} compétence${trouvees > 1 ? "s" : ""} de l'offre trouvée${trouvees > 1 ? "s" : ""} dans le CV sur ${total}`;
}
