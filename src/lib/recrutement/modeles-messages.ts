/**
 * RG-REC-120 (D-282) : messages au candidat à copier, selon l'étape (accusé de réception, proposition et confirmation d'entretien,
 * envoi et relance de l'offre). Même principe que les modèles de refus (D-090) : texte pur, AUCUN envoi par l'application ;
 * seuls le prénom, le nom, le poste, la date de l'entretien planifié (type, lien de visio) et la date de réponse attendue sont insérés.
 * JAMAIS une note, une appréciation de grille, un motif, un commentaire RH ni une compétence. Le refus garde ses propres modèles (modeles-refus.ts).
 * RG-REC-126 (D-293) : le texte relu peut désormais être ENVOYÉ par l'application (messages-candidat.ts) ; contrôles purs ci-dessous.
 */
import { dateCourte, dateHeure } from "@/lib/format";

export interface ModeleMessage { id: string; libelle: string; objet: string; texte: string }
export interface DonneesMessage {
  prenom: string; nom: string; poste: string;
  /** Prochain entretien planifié (le plus proche), sinon null. */
  entretien: { debut: string; type: string; lienVisio: string | null } | null;
  /** Date de réponse attendue saisie dans le suivi de l'offre (AAAA-MM-JJ), sinon null. */
  delaiReponse: string | null;
}

const nettoyer = (v: string) => v.replace(/\s+/g, " ").trim();
const SIGNATURE = "Cordialement,\n[Ton prénom et ton nom]\n[Ton service]";
/** RG-REC-126 point 3 : à l'envoi, la signature laissée telle quelle est remplacée par le nom de la personne connectée. */
export const signer = (texte: string, signataire: string) =>
  texte.replace("[Ton prénom et ton nom]", signataire).replace("[Ton service]", "Service des ressources humaines");
/** RG-REC-126 point 2 : un crochet restant (créneau, adresse, date…) bloque l'envoi ; 5 000 caractères au plus. */
export const LONGUEUR_MAX_MESSAGE = 5000;
export function controleMessage(texte: unknown): "REC_MESSAGE_VIDE" | "REC_MESSAGE_LONG" | "REC_MESSAGE_A_COMPLETER" | null {
  if (typeof texte !== "string" || !texte.trim()) return "REC_MESSAGE_VIDE";
  if (texte.length > LONGUEUR_MAX_MESSAGE) return "REC_MESSAGE_LONG";
  return /\[[^\]\n]{1,80}\]/.test(texte) ? "REC_MESSAGE_A_COMPLETER" : null;
}

/** RG-REC-120 point 1 : prochain entretien planifié à partir de maintenant (le plus proche), jamais un entretien annulé ou passé. */
export function prochainEntretien<T extends { debut: string; statut: string }>(liste: T[], maintenant: Date): T | null {
  const t = maintenant.getTime();
  return [...liste].filter((e) => e.statut === "planifie" && new Date(e.debut).getTime() >= t).sort((a, b) => a.debut.localeCompare(b.debut))[0] ?? null;
}

function lieuEntretien(e: NonNullable<DonneesMessage["entretien"]>): string {
  if (e.type === "Visio") return e.lienVisio ? `en visio, à ce lien : ${e.lienVisio}` : "en visio (le lien vous sera envoyé)";
  if (e.type === "Téléphonique") return "par téléphone (nous vous appellerons)";
  return "dans nos locaux, [adresse à compléter]";
}

/** RG-REC-120 point 2 : modèles proposés pour une colonne ; liste vide pour « Intégré » (dossier d'arrivée). */
export function modelesEtape(colonne: string, d: DonneesMessage): ModeleMessage[] {
  const nom = `${nettoyer(d.prenom)} ${nettoyer(d.nom)}`.trim();
  const poste = nettoyer(d.poste);
  const bonjour = `Bonjour ${nom},`;
  const accuse: ModeleMessage = {
    id: "accuse", libelle: "Accusé de réception", objet: `Votre candidature au poste de ${poste}`,
    texte: `${bonjour}\n\nNous avons bien reçu votre candidature au poste de ${poste} et vous remercions de l'intérêt que vous portez à notre entreprise.\n\nNotre équipe l'étudie avec attention et reviendra vers vous rapidement.\n\n${SIGNATURE}`,
  };
  const proposition: ModeleMessage = {
    id: "proposition", libelle: "Proposition d'entretien", objet: `Entretien pour le poste de ${poste}`,
    texte: `${bonjour}\n\nVotre candidature au poste de ${poste} a retenu notre attention et nous souhaiterions échanger avec vous.\n\nPourriez-vous nous indiquer vos disponibilités parmi les créneaux suivants ?\n- [créneau 1]\n- [créneau 2]\n- [créneau 3]\n\n${SIGNATURE}`,
  };
  switch (colonne) {
    case "Nouveau": return [accuse];
    case "Présélectionné": return [proposition, accuse];
    case "Entretien planifié": {
      const e = d.entretien;
      const quand = e ? `le ${dateHeure(e.debut)}, ${lieuEntretien(e)}` : "le [date et heure], [lieu ou lien de visio]";
      return [
        { id: "confirmation", libelle: "Confirmation d'entretien", objet: `Confirmation de votre entretien pour le poste de ${poste}`,
          texte: `${bonjour}\n\nNous vous confirmons votre entretien pour le poste de ${poste} ${quand}.\n\nEn cas d'empêchement, merci de nous prévenir en répondant à ce message.\n\nAu plaisir d'échanger avec vous,\n\n${SIGNATURE}` },
        proposition,
      ];
    }
    case "Offre envoyée": {
      const avant = d.delaiReponse ? `avant le ${dateCourte(d.delaiReponse)}` : "avant le [date]";
      return [
        { id: "offre", libelle: "Envoi de l'offre", objet: `Notre proposition pour le poste de ${poste}`,
          texte: `${bonjour}\n\nNous avons le plaisir de vous proposer le poste de ${poste}. Vous trouverez notre offre de contrat en pièce jointe.\n\nNous vous remercions de nous faire part de votre réponse ${avant}, en nous retournant l'offre datée et signée.\n\nNous restons à votre disposition pour toute question.\n\n${SIGNATURE}` },
        { id: "relance", libelle: "Relance de l'offre", objet: `Votre réponse à notre proposition pour le poste de ${poste}`,
          texte: `${bonjour}\n\nNous revenons vers vous au sujet de notre proposition pour le poste de ${poste}. Votre réponse est attendue ${avant}.\n\nN'hésitez pas à nous contacter si vous avez des questions avant de vous décider.\n\n${SIGNATURE}` },
      ];
    }
    case "Refusé": return [ // D-551 : les refus partent aussi depuis l'adresse Jules (texte formel, vouvoiement, signature du RH connecté)
      { id: "refus_direct", libelle: "Refus", objet: `Suite de votre candidature au poste de ${poste}`,
        texte: `${bonjour}\n\nNous vous remercions de l'intérêt que vous portez à notre entreprise et du temps consacré à votre candidature au poste de ${poste}.\n\nAprès étude attentive de votre dossier, nous ne pouvons malheureusement pas donner suite à votre candidature pour ce poste.\n\nNous vous souhaitons plein succès dans vos recherches.\n\n${SIGNATURE}` },
      { id: "refus_apres_entretien", libelle: "Refus après entretien", objet: `Suite à notre entretien pour le poste de ${poste}`,
        texte: `${bonjour}\n\nNous vous remercions d'avoir pris le temps d'échanger avec nous pour le poste de ${poste}, et de l'intérêt que vous portez à notre entreprise.\n\nAprès réflexion, nous avons décidé de ne pas poursuivre le processus de recrutement avec vous pour ce poste.\n\nNous vous souhaitons plein succès pour la suite de vos recherches.\n\n${SIGNATURE}` },
    ];
    default: return [];
  }
}
