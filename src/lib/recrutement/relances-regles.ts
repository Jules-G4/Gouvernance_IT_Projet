/**
 * D-325 (RG-ONB-REL-01 à 03) : relances automatiques des pièces manquantes du dossier d'arrivée, à J-7, J-3 et J-1. Règles PURES.
 * Une relance par jalon et par personne au plus ; seulement tant que le dossier n'est pas transmis ; contient la liste des éléments manquants
 * (jamais de donnée du dossier). Tutoiement, comme les autres courriels d'accueil.
 */
import { ajouterJours } from "@/lib/absences/calendrier";
import type { TypeJustificatif } from "./arrivee-regles";
import { libelleJustificatif } from "./arrivee-regles";

/** D-680 : J-7, J-3, J-1 (remplace J-10 et J-5 de D-325) pour les pièces manquantes ou refusées. */
export const JALONS_RELANCE = [7, 3, 1] as const;
export type JalonRelance = (typeof JALONS_RELANCE)[number];

/** Jalon dû aujourd'hui (arrivée dans exactement 10 ou 5 jours), sinon null. */
export function jalonDuJour(arrivee: string, dateRef: string): JalonRelance | null {
  return JALONS_RELANCE.find((j) => ajouterJours(dateRef, j) === arrivee) ?? null;
}

export function elementsManquants(p: { obligatoires: TypeJustificatif[]; presents: TypeJustificatif[]; infosConfirmees: boolean }): string[] {
  const m = p.obligatoires.filter((t) => !p.presents.includes(t)).map((t) => libelleJustificatif(t));
  return p.infosConfirmees ? m : ["Confirmation de vos informations", ...m];
}

export function courrielRelance(p: { prenom: string; manquants: string[]; jalon: JalonRelance; lien: string }): { objet: string; corps: string } {
  return {
    objet: `Votre dossier d'arrivée : il manque encore ${p.manquants.length > 1 ? "des éléments" : "un élément"}`,
    corps: [
      `Bonjour ${p.prenom},`, "",
      `Votre arrivée approche (dans ${p.jalon} jours). Pour que tout soit prêt, il manque encore :`,
      ...p.manquants.map((m) => `- ${m}`), "",
      `Vous pouvez les compléter ici : ${p.lien}`, "",
      "Si vous avez déjà tout envoyé, merci d'ignorer ce message.", "",
      "Cordialement,", "Le service des ressources humaines",
    ].join("\n"),
  };
}
