/**
 * Modèles de message de refus à copier (D-090 P2 étape 5). Texte pur : seuls le prénom, le nom et le poste de l'offre sont insérés.
 * JAMAIS le motif interne, le commentaire RH, une note, un e-mail ou une compétence. Envoi possible par l'application (D-555, modèles « refus » de modeles-messages.ts) ; la copie reste disponible.
 */
export interface ModeleRefus { id: "direct" | "apres_entretien"; libelle: string; texte: string }

export const MENTION_RELIRE = "Relis avant d'envoyer.";
export const MENTION_NON_ENVOYE = "Vous pouvez copier ce texte, ou l'envoyer depuis l'application (RH gestionnaire de l'offre) : il part de l'adresse Jules, signé de votre nom.";

const nettoyer = (v: string) => v.replace(/\s+/g, " ").trim();

export function modelesRefus(c: { prenom: string; nom: string; poste: string }): ModeleRefus[] {
  const nom = `${nettoyer(c.prenom)} ${nettoyer(c.nom)}`.trim();
  const poste = nettoyer(c.poste);
  const signature = "Cordialement,\n[Ton prénom et ton nom]\n[Ton service]";
  return [
    {
      id: "direct", libelle: "Refus direct",
      texte: `Bonjour ${nom},\n\nNous vous remercions de l'intérêt que vous portez à notre entreprise et du temps consacré à votre candidature au poste de ${poste}.\n\nAprès étude de votre dossier, nous ne pouvons pas donner suite à votre candidature pour ce poste.\n\nNous vous souhaitons plein succès dans vos recherches.\n\n${signature}`,
    },
    {
      id: "apres_entretien", libelle: "Refus après entretien",
      texte: `Bonjour ${nom},\n\nNous vous remercions d'avoir pris le temps d'échanger avec nous pour le poste de ${poste}, et de l'intérêt que vous portez à notre entreprise.\n\nAprès réflexion, nous avons décidé de ne pas poursuivre le processus de recrutement avec vous pour ce poste.\n\nNous vous souhaitons plein succès pour la suite de vos recherches.\n\n${signature}`,
    },
  ];
}
