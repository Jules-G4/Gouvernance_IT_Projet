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
  // L8 (D-487) : blocages fréquents du Kanban et de l'intégration ; étapes d'usage seulement, aucune règle nouvelle
  REC_SAUT_COLONNE: ["Avance la candidature d'une seule étape à la fois.", "Les boutons de la fiche proposent la bonne étape suivante."],
  REC_RESERVE_RH: ["Cette étape est faite par le service RH.", "Utilise « Demander à la RH » pour lui signaler que le candidat est prêt."],
  REC_ENTRETIEN_REQUIS: ["Planifie l'entretien depuis la fiche du candidat.", "Recommence ensuite le déplacement."],
  REC_DEPLACEE: ["Recharge la page pour voir la nouvelle étape de la candidature.", "Recommence ensuite si l'action est toujours utile."],
  REC_MOTIF_REQUIS: ["Choisis un motif dans la liste avant de valider le refus."],
  REC_ARRIVEE_MANQUANTE: ["Renseigne la date d'arrivée du candidat, puis valide l'intégration."],
  REC_OFFRE_FERMEE: ["Une offre pourvue ou annulée est en lecture seule.", "Le service RH peut la rouvrir depuis la liste des offres si besoin."],
  REC_COMMENTAIRE_LONG: ["Raccourcis le commentaire à 255 caractères au plus."],
  REC_CRENEAU_PRIS: ["Ce créneau vient d'être pris : choisis-en un autre dans la liste."],
  REC_TROP_DE_DEMANDES: ["Attends quelques minutes, puis réessaie : trop d'essais ont eu lieu."],
};
const COMMUNES = ["Recommence l'action depuis l'écran, en vérifiant les champs signalés.", "Si le message revient, utilise « Demander à la RH » : Jules transmet ta demande."];

export interface FicheErreur { texte: string; lignes: string[] }

/** Fiche de résolution d'un code connu du catalogue ; null si le code n'existe pas. */
export function ficheErreur(code: string): FicheErreur | null {
  const message = Object.prototype.hasOwnProperty.call(MSG, code) ? MSG[code] : null;
  if (!message) return null;
  return { texte: `Voici ce que signifie ce message : « ${message} »`, lignes: ETAPES[code] ?? COMMUNES };
}
