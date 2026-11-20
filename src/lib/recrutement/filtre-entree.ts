/**
 * Touche Entrée de la barre de recherche (RG-FIL-16 point 8, ANO-FIL-01) : les mots ne deviennent des pastilles QUE si le serveur a accepté la recherche.
 * Si la réponse du serveur n'est pas encore connue (envoi différé de 300 ms, réponse en route), Entrée envoie la recherche tout de suite et ATTEND
 * le verdict ; un mot refusé (sensible, trop court…) ne crée aucune pastille et n'est rien mémorisé : le texte reste dans le champ.
 */
export type DecisionEntree = "ignorer" | "valider" | "envoyer_et_attendre" | "attendre";

export function decisionEntree(e: { lectureOk: boolean; messageAffiche: boolean; erreurServeur: boolean; motsSaisis: number; demandeCourante: string; derniereEnvoyee: string; chargement: boolean }): DecisionEntree {
  if (!e.lectureOk || e.messageAffiche || e.erreurServeur || e.motsSaisis === 0) return "ignorer";
  if (e.demandeCourante !== e.derniereEnvoyee) return "envoyer_et_attendre"; // rien n'est encore parti pour ce texte
  if (e.chargement) return "attendre"; // parti, réponse pas revenue
  return "valider"; // verdict déjà connu : accepté (sinon le message ou l'erreur serait affiché)
}

/** Verdict reçu : pastille seulement si aucun message ni erreur ET si le texte n'a pas changé entre-temps. */
export const verdictAccepte = (v: { messageAffiche: boolean; erreurServeur: boolean; texteAttendu: string; texteCourant: string }): boolean =>
  !v.messageAffiche && !v.erreurServeur && v.texteAttendu === v.texteCourant;
