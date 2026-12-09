/**
 * Jules : codes d'erreur et fiches de résolution (D-344, cadrage Jules agentique, étape « Expliquer »). Fonction pure, sans lecture de donnée.
 * Une personne qui colle un code vu à l'écran (par exemple REC_CODE_FAUX) reçoit le message officiel de l'écran (même texte que le message d'erreur),
 * puis les étapes de résolution. Seuls les codes du catalogue de messages sont reconnus (liste fermée) ; le code n'est jamais écrit dans le journal.
 */
import { MSG } from "@/lib/recrutement/messages";

const MOTIF = /\b(REC|CAR|ENT|IMP|GTA)_[A-Z0-9_]{2,40}\b/;

/** Code d'erreur écrit dans le texte (en majuscules ou non), ou null. */
export function codeDans(texte: string): string | null {
  const m = MOTIF.exec(texte.toUpperCase());
  return m ? m[0] : null;
}

/** Étapes propres à certains codes ; les autres codes connus reçoivent les étapes communes. */
const ETAPES: Record<string, string[]> = {
  REC_CODE_FAUX: ["Relis le code reçu par courriel, chiffre par chiffre.", "Après 5 essais, demande un nouveau code."],
  REC_CODE_EXPIRE: ["Clique sur « Renvoyer un code » : un nouveau code est envoyé.", "Le code reste valable 10 minutes."],
  REC_CODE_BLOQUE: ["Demande un nouveau code : le compteur d'essais repart de zéro."],
  REC_SIGNATURE_EXPIREE: ["Le lien n'est plus valable : demande-en un nouveau au service RH."],
  REC_TROP_DE_DEMANDES: ["Attends quelques minutes, puis réessaie : trop d'essais ont eu lieu."],
  REC_APPROBATION_REQUISE: ["Ouvre la fiche du candidat et demande l'approbation du salaire au manager de l'offre."],
};
const COMMUNES = ["Recommence l'action depuis l'écran, en vérifiant les champs signalés.", "Si le message revient, utilise « Demander à la RH » : Jules transmet ta demande."];

export interface FicheErreur { texte: string; lignes: string[] }

/** Fiche de résolution d'un code connu du catalogue ; null si le code n'existe pas. */
export function ficheErreur(code: string): FicheErreur | null {
  const message = Object.prototype.hasOwnProperty.call(MSG, code) ? MSG[code] : null;
  if (!message) return null;
  return { texte: `Voici ce que signifie ce message : « ${message} »`, lignes: ETAPES[code] ?? COMMUNES };
}
