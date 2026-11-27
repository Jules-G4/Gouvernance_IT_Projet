/**
 * Modèles à copier : proposition d'embauche et convocation à un entretien (lot I). Texte pur, aucun envoi, aucune donnée interne :
 * ni note, ni motif, ni commentaire, ni autre candidature. Les champs que l'application ne connaît pas restent entre crochets à compléter.
 */
import { MENTION_RELIRE } from "./modeles-refus";

export interface ModeleTexte { id: string; libelle: string; texte: string }

const nettoyer = (v: string) => v.replace(/\s+/g, " ").trim();
const SIGNATURE = "Cordialement,\n[Ton prénom et ton nom]\n[Ton service]";

export function modeleProposition(c: { prenom: string; nom: string; poste: string }): ModeleTexte {
  const nom = `${nettoyer(c.prenom)} ${nettoyer(c.nom)}`.trim();
  const poste = nettoyer(c.poste);
  return {
    id: "proposition", libelle: "Proposition d'embauche",
    texte: `Bonjour ${nom},\n\nNous avons le plaisir de te proposer le poste de ${poste}.\n\nConditions proposées :\n- Type de contrat : [à compléter]\n- Date d'arrivée : [à compléter]\n- Rémunération brute mensuelle : [à compléter]\n- Lieu de travail : [à compléter]\n\nMerci de nous répondre avant le [date limite à compléter]. Le contrat sera transmis après ta réponse.\n\n${SIGNATURE}`,
  };
}

const TYPES: Record<string, string> = { Telephonique: "téléphonique", Visio: "en visioconférence", Presentiel: "en présentiel" };

export function modeleConvocation(c: { prenom: string; nom: string; poste: string; date: string; heure: string; duree: number; type: string }): ModeleTexte {
  const prenom = nettoyer(c.prenom);
  const poste = nettoyer(c.poste);
  const modalite = TYPES[c.type] ?? "[modalité à compléter]";
  return {
    id: `convocation-${c.date}-${c.heure}`, libelle: `Convocation du ${c.date} à ${c.heure}`,
    texte: `Bonjour ${prenom},\n\nSuite à ta candidature au poste de ${poste}, nous souhaitons t'inviter à un entretien ${modalite}.\n\nDate : ${c.date}\nHeure : ${c.heure}\nDurée prévue : ${c.duree} minutes\n\nMerci de nous confirmer ta disponibilité. En cas d'empêchement, préviens-nous au plus tôt.\n\n${SIGNATURE}`,
  };
}

export { MENTION_RELIRE };
