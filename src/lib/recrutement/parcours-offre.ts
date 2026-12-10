// D-352 : parcours « Faire une offre » en 4 étapes ordonnées (calcul pur : l'état se lit sur la carte, rien n'est décidé à la place de la personne).
import type { Colonne } from "./regles";

export type EtatEtape = "fait" | "en_cours" | "a_venir";
export interface EtapeOffre { numero: number; titre: string; aide: string; etat: EtatEtape }

/** Étapes : 1 salaire approuvé, 2 carte en « Offre envoyée », 3 conditions et signature, 4 réponse du candidat. */
export function etapesOffre(o: { colonne: Colonne; signature: "en_attente" | "signee" | "refusee" | "annulee" | null; reponse: "acceptee" | "refusee" | null }): EtapeOffre[] {
  const envoyee = o.colonne === "Offre envoyée";
  const signee = o.signature === "signee";
  const repondu = o.reponse !== null || signee || o.signature === "refusee";
  const e1: EtatEtape = envoyee ? "fait" : "en_cours";
  const e2: EtatEtape = envoyee ? "fait" : "a_venir";
  const e3: EtatEtape = !envoyee ? "a_venir" : signee || o.signature === "refusee" ? "fait" : "en_cours";
  const e4: EtatEtape = !envoyee ? "a_venir" : repondu ? "fait" : e3 === "fait" ? "en_cours" : "a_venir";
  return [
    { numero: 1, titre: "Faire approuver le salaire", aide: "Bloc « Approbation de l'offre » : le salaire proposé est validé avant l'envoi.", etat: e1 },
    { numero: 2, titre: "Passer la carte en « Offre envoyée »", aide: "Dans le tableau, après approbation et avec un entretien planifié ou réalisé.", etat: e2 },
    { numero: 3, titre: "Renseigner les conditions et envoyer la signature", aide: "Bloc « Suivi de l'offre » : rémunération, date d'entrée, lieu, puis le lien de signature.", etat: e3 },
    { numero: 4, titre: "Noter la réponse, puis intégrer", aide: "Réponse du candidat, puis cliquer sur « Intégrer » (le profil du collaborateur est créé à ce moment-là) avec la date d'arrivée.", etat: e4 },
  ];
}
