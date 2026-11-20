/**
 * État positif de l'accueil RH (Palier 1, Q5, D-090) : « Tout est à jour » quand rien n'attend le RH.
 * Fonction pure : elle ne décide que de l'affichage d'un message, elle ne donne et ne retire aucun droit.
 * Toute donnée inconnue (null, erreur de lecture) empêche d'affirmer que tout est à jour.
 */
export interface ElementsAccueilRh {
  /** Lignes d'import en attente de décision (bannière « incohérences »). */
  importsEnAttente: number | null;
  /** Rapport de rejets non fermé (bannière « lignes rejetées »). */
  rejetsAffiches: boolean | null;
  /** Demandes d'absence à valider par la personne (null = lecture impossible). */
  absencesAValider: number | null;
  /** Entretiens (module C) : à lire, à traiter, objectifs en retard. */
  entretiensAttendus: number | null;
  /** Candidatures dans la colonne « Nouveau » (module B). */
  nouvellesCandidatures: number | null;
}

export function toutEstAJour(e: ElementsAccueilRh): boolean {
  return e.importsEnAttente === 0 && e.rejetsAffiches === false && e.absencesAValider === 0
    && e.entretiensAttendus === 0 && e.nouvellesCandidatures === 0;
}

/** ANO-P2-01 : un nombre de demandes inconnu (lecture échouée, valeur absente) reste inconnu ; jamais converti en 0. */
export function absencesAValiderPourAJour(r: { aValider: number | null } | null): number | null {
  return r ? r.aValider : null;
}
