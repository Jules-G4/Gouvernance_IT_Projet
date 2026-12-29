/**
 * Avis interne d'une tierce personne (RG-ENT-99, D-673, matrice 11.15) : constantes et libellés partagés entre le serveur et l'écran.
 * Aucun accès aux données ici : le fichier peut être importé par un composant client.
 */
export const AVIS_MAX = 1000;
export const AVIS_INFO_EVALUE = "Ton évaluateur peut demander l'avis d'un manager ou de la RH sur ton bilan.";
export const AVIS_BANDEAU_COMPLET = "Tu ne vois que le bilan et les souhaits ; tu ne peux rien modifier.";
export const AVIS_BANDEAU_BILAN = "Tu ne vois que le bilan ; tu ne peux rien modifier.";

/** Ce que l'évaluateur lit de l'avis (jamais la personne évaluée, jamais la RH hors évaluateur, jamais le PDF). */
export interface AvisEvaluateur { etat: "demande" | "recu"; personne: { id: number; nom: string }; le: string; commentaire?: string }

/** Ce que la personne sollicitée lit : le bilan et, selon sa position, les souhaits ; rien d'autre. */
export interface VueAvis {
  entretienId: string; evalue: string; campagne: string; demandeur: string; bilan: string | null;
  souhaits: { type: string; horizon: string; poste: string; competences: string; commentaire: string } | null; souhaitsVisibles: boolean;
  commentaire: string | null; repondu: boolean; reponduLe: string | null;
}

/** « Avis demandé à Hugo LEROY le 28/12 » : jour et mois seulement (l'année est celle de la campagne). */
export const jourMois = (iso: string): string => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
