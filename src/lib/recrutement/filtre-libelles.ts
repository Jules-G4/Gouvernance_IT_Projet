/** Libellés de la recherche et des filtres (maquette M-FIL-01 à 16, RG-FIL-09, 10, 18) : fonctions pures, tutoiement partout. */

export interface Unite { un: string; plusieurs: string }
export const UNITE_CANDIDATURE: Unite = { un: "candidature", plusieurs: "candidatures" };
export const UNITE_PERSONNE: Unite = { un: "personne", plusieurs: "personnes" };

/** RG-FIL-10 point 1 : « 4 candidatures » sans filtre ; « 2 candidatures sur 4 » avec filtre ; singulier à 0 et à 1. */
export function texteCompteur(n: number, m: number, filtreActif: boolean, u: Unite): string {
  const mot = (x: number) => `${x} ${x > 1 ? u.plusieurs : u.un}`;
  return filtreActif ? `${mot(n)} sur ${m}` : mot(m);
}

export const LIBELLES_FILTRES = {
  libelleBarre: "Rechercher",
  placeholder: "Rechercher un nom ou une compétence, par ex. : Excel paie",
  /** Téléphone : la version longue serait coupée à 390 px. */
  placeholderCourt: "Nom ou compétence, ex. : Excel paie",
  aideBarre: "2 lettres au moins par mot, 5 mots au plus.",
  aideVivier: "Pour chercher par domaine, utilise le filtre Étiquette.",
  /** RG-FIL-18 : consigne permanente sous la barre. */
  consigne: "Les mots que tu saisis peuvent contenir un nom. Ne partage pas de capture d'écran de cette page : seules des personnes fictives sont autorisées en démonstration.",
  toutEffacer: "Tout effacer",
  effacerRecherche: "Effacer la recherche",
  enCours: "Recherche en cours…",
  erreurServeur: "La recherche n'a pas pu aboutir. Rien n'a été modifié ; réessaie.",
  reessayer: "Réessayer",
  videCandidatures: "Aucune candidature ne correspond à ces critères.",
  videVivier: "Aucune personne ne correspond à ces critères.",
  perimetreVide: "Aucune candidature pour le moment.",
  videAide: "Essaie d'enlever un filtre ou d'effacer tous les filtres.",
  astuce: "Astuce : « excel » trouve aussi « Microsoft Excel ».",
  ouvrirFiltres: "Filtres",
  fermer: "Fermer",
  ordre: "Tri",
  noMatchFiltre: "Ne correspond plus au filtre",
} as const;

export const retirerFiltre = (libelle: string) => `Retirer le filtre ${libelle}`;
/** RG-FIL-09 point 1 : une pastille pour la période. */
export function libellePeriode(du: string, au: string): string {
  const f = (d: string) => d.split("-").reverse().join("/");
  if (du && au) return `Du ${f(du)} au ${f(au)}`;
  if (du) return `Depuis le ${f(du)}`;
  return `Jusqu'au ${f(au)}`;
}
export const libelleBoutonFiltre = (nom: string, n: number) => (n > 0 ? `${nom} (${n})` : nom);
/** Annonce après « Tout effacer » (clavier et lecteur d'écran). */
export const annonceEffacement = (m: number, u: Unite) => `Filtres effacés, ${texteCompteur(m, m, false, u)}`;
/** Bouton principal du tiroir mobile (M-FIL-12). */
export const boutonVoir = (n: number, u: Unite) => `Voir ${n} ${n > 1 ? u.plusieurs : u.un}`;
/** Annonce d'un en-tête de colonne du Kanban : « 1 sur 1 candidature ». */
export const annonceColonne = (nom: string, n: number, m: number, actif: boolean) =>
  actif ? `${nom} : ${n} sur ${m} candidature${m > 1 ? "s" : ""}` : `${nom} : ${m} candidature${m > 1 ? "s" : ""}`;
export const titreColonne = (n: number, m: number, actif: boolean) => (actif ? `${n} sur ${m}` : `${m}`);
