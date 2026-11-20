/**
 * Fil de la conversation avec Jules : ce qui se garde, ce qui se perd (D-100, D-101). Fonctions pures, sans navigateur.
 *  - une réponse de DONNÉES (solde…) n'est jamais conservée : à la fermeture du tiroir elle devient « réponse non conservée » ;
 *  - une réponse sensible ou sans code (hors rôle, non comprise, erreur) disparaît à la fermeture du tiroir ;
 *  - le texte tapé n'entre jamais dans ce qui est écrit : on garde le code, et la question est celle de la liste fermée du serveur.
 */
import type { EntreeFil } from "./memoire";
import type { CodeChemin, MemoireReponse, ReponseAssistant } from "./types";

export type EtatEchange = "attente" | "ok" | "neutre" | "limite" | "erreur" | "session" | "restaure";
export interface Echange {
  id: number;
  /** Texte affiché : la question de la liste fermée si le serveur a donné un code, sinon ce que la personne a tapé (en mémoire seulement). */
  question: string;
  etat: EtatEchange;
  reponse?: ReponseAssistant;
  /** Présent seulement si le SERVEUR a déclaré cette réponse mémorisable. */
  memoire?: MemoireReponse | null;
  /** « Y aller » proposé par le serveur (menu réel de la personne) ; jamais écrit dans le navigateur, jamais relu. */
  chemin?: CodeChemin;
}

/** Après fermeture du tiroir : seules restent les réponses mémorisables ; une réponse de donnée perd son contenu. */
export function epurerFil(fil: readonly Echange[]): Echange[] {
  return fil
    .filter((x) => !!x.memoire && (x.etat === "ok" || x.etat === "restaure"))
    .map((x) => (x.memoire!.donnees ? { id: x.id, question: x.question, etat: "restaure" as const, memoire: x.memoire } : x));
}

/** Ce qui peut être écrit dans l'onglet : codes, et texte fixe d'une réponse de fiche ; jamais une réponse de donnée. */
export function versEntrees(fil: readonly Echange[]): EntreeFil[] {
  const sortie: EntreeFil[] = [];
  for (const x of fil) {
    if (!x.memoire || (x.etat !== "ok" && x.etat !== "restaure")) continue;
    if (x.memoire.donnees) sortie.push({ c: x.memoire.code, k: true });
    else sortie.push({ c: x.memoire.code, k: false, ...(x.reponse ? { t: x.reponse.texte, l: x.reponse.lignes } : {}) });
  }
  return sortie;
}

/** Fil relu depuis l'onglet : la question vient de la liste fermée ; le lien n'est JAMAIS restauré (il vient d'une nouvelle réponse du serveur). */
export function depuisEntrees(entrees: readonly EntreeFil[], catalogue: ReadonlyMap<string, string>, premierId: number): Echange[] {
  return entrees.map((x, i) => ({
    id: premierId + i,
    question: catalogue.get(x.c) ?? x.c,
    etat: "restaure" as const,
    memoire: { code: x.c, question: catalogue.get(x.c) ?? x.c, donnees: x.k },
    ...(!x.k && x.t ? { reponse: { statut: "ok" as const, texte: x.t, lignes: x.l ?? [], lien: null } } : {}),
  }));
}
