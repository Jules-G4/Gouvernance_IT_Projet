/**
 * Libellés du tableau de bord RH « Où en est l'entreprise ? » (M-TBRH-01 à 90, docs/maquettes/tableau-de-bord-rh.md). Tutoiement.
 * Aucun libellé ne nomme un type d'absence, une personne ou un motif : le tableau ne montre que des chiffres (RG-TBRH-13).
 */
import type { CarteTbrh } from "@/lib/tableau-de-bord-rh/services";

/** Nombre français au dixième : 9,6 ; 0,0 ; 8,0. */
export const nombreFr = (x: number) => x.toFixed(1).replace(".", ",");
const pluriel = (n: number, un: string, plusieurs: string) => (n > 1 ? plusieurs : un);
const MAJ = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export const TBRH = {
  titreBloc: "Où en est l'entreprise ?",
  voirTableau: "Voir le tableau de bord",
  masquerTableau: "Masquer le tableau de bord",
  liaison: "Mes tâches te dit quoi faire. Ici, tu vois où en est l'entreprise.",
  cartes: {
    effectifs: "Effectifs", repartition: "Répartition", absences: "Absences", recrutement: "Recrutement", entretiens: "Entretiens", onboarding: "Onboarding",
  } satisfies Record<CarteTbrh, string>,
  periode: { aujourdhui: "Aujourd'hui", origine: "Depuis l'origine", enCours: "En cours", mois: (moisAnnee: string) => MAJ(moisAnnee) },
  voirDetail: "Voir le détail",
  voirDetailPour: (carte: string) => `Voir le détail, ${carte}`,

  // États (M-TBRH-70 à 73, 31, 21, 22, 90)
  chargement: "Chargement de la carte",
  indisponible: "Cette carte est momentanément indisponible.",
  reessayer: "Réessayer",
  limite: "Réessaie dans un instant.",
  refus: "Oups, cette page n'est pas pour toi.",
  baseVide: "Aucune donnée pour l'instant. Importe d'abord le fichier des collaborateurs.",
  importer: "Importer",
  nonApplicable: "Non applicable",
  nonApplicableLegende: "Pas assez de jours ou de personnes pour calculer.",
  tropReduit: "Effectif trop réduit pour être détaillé.",
  aucunActif: "Aucune personne active pour l'instant.",
  protection: "Pour protéger les personnes, les groupes de moins de 5 personnes sont regroupés.",
  infoProtection: "Pourquoi ce regroupement ?",

  effectifs: {
    legende: (n: number) => pluriel(n, "personne active", "personnes actives"),
    flux: (entrees: number, sorties: number, mois: string) => `Entrées : ${entrees} · Sorties : ${sorties} (${mois})`,
  },
  repartition: {
    legende: (n: number) => pluriel(n, "service représenté", "services représentés"),
    parService: "Par service",
    parContrat: "Par type de contrat",
    voirPour: (libelle: string) => `Voir les personnes actives : ${libelle}`,
    valeur: (nombre: number, pourcent: number) => `${nombre} · ${nombreFr(pourcent)} %`,
    resume: (titre: string, lignes: { libelle: string; nombre: number; pourcent: number }[]) =>
      `${titre} : ${lignes.map((l) => `${l.libelle} ${l.nombre} (${nombreFr(l.pourcent)} %)`).join(", ")}.`,
  },
  absences: {
    legende: "taux d'absence du mois",
    absents: (n: number) => `Absents aujourd'hui : ${n}`,
    jourNonOuvre: "Jour non ouvré",
    absentsNonApplicable: "Absents aujourd'hui : non applicable",
    taux: (x: number) => `${nombreFr(x)} %`,
  },
  recrutement: {
    legende: (n: number) => pluriel(n, "offre ouverte", "offres ouvertes"),
    aucune: "Aucune offre ouverte.",
    enCours: (n: number) => `${n} ${pluriel(n, "candidature en cours", "candidatures en cours")} (toutes offres, hors refusées et intégrées)`,
    delai: (jours: number, offres: number) => `Délai moyen : ${nombreFr(jours)} jours${offres === 1 ? " (1 offre)" : ""}`,
    delaiAucun: "Délai moyen : —",
    resume: (etapes: { libelle: string; nombre: number }[]) => `Candidats par étape : ${etapes.map((e) => `${e.libelle} ${e.nombre}`).join(", ")}.`,
  },
  entretiens: {
    legende: "d'entretiens signés",
    jauge: "Signés",
    aucune: "Aucune campagne en cours.",
    campagnes: (n: number) => `${n} ${pluriel(n, "campagne suivie", "campagnes suivies")}`,
    enRetard: (n: number) => `${n} ${pluriel(n, "entretien en retard", "entretiens en retard")}`,
  },
  onboarding: {
    legende: (n: number) => pluriel(n, "fiche en cours", "fiches en cours"),
    aucun: "Aucun onboarding en cours.",
    jauge: "Avancement",
    avancement: (n: number) => `Avancement moyen : ${n} %`,
  },

  // Bulle de Jules (M-TBRH-80 à 84) : cinq phrases fixes, choisies par règle, sans IA ni donnée sensible
  jules: {
    entretiensEnRetard: "Des entretiens dépassent la date de clôture : tu les retrouves dans Mes tâches.",
    petitsGroupes: "Les petits groupes sont regroupés pour protéger les personnes.",
    arrivees: "Des arrivées sont en cours : l'avancement est dans la carte Onboarding.",
    offres: "Des offres sont ouvertes : regarde où en sont les candidatures.",
    calme: (n: number) => `Tout est calme ce mois-ci : ${n} ${pluriel(n, "personne active", "personnes actives")}.`,
  },
} as const;

/** Où mène « Voir le détail » : un écran existant, avec ses propres droits ; jamais de filtre pré-rempli ni de lien nominatif (RG-TBRH-13). */
export const LIEN_DETAIL: Record<CarteTbrh, string> = {
  effectifs: "/collaborateurs",
  repartition: "/collaborateurs",
  absences: "/absences",
  recrutement: "/recrutement",
  entretiens: "/entretiens",
  onboarding: "/recrutement/onboarding",
};
