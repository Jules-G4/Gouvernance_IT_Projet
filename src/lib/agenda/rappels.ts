/** RG-CAL-13 (D-693) : lignes de la cloche pour les réunions. Nombres seuls, ni nom ni titre (D-540). Une panne ne dégrade jamais l'accueil. */
import type { LigneFaire } from "@/lib/accueil-faire-maintenant";
import { maintenantParis, mesReunions } from "./reunions";
import { compterNotifications, type ReunionVue } from "./reunions-regles";

export function lignesDesReunions(vues: readonly ReunionVue[]): LigneFaire[] {
  const { aRepondre, annulees } = compterNotifications(vues);
  const lien = (date: string) => ({ href: `/calendrier?vue=semaine&date=${date}`, libelle: "Voir le calendrier" });
  const lignes: LigneFaire[] = [];
  if (aRepondre) lignes.push({ id: "reunions-a-repondre", ordre: 4.5, nombre: aRepondre.n, lien: lien(aRepondre.date), texte: aRepondre.n > 1 ? `${aRepondre.n} invitations à une réunion à répondre` : "1 invitation à une réunion à répondre" });
  if (annulees) lignes.push({ id: "reunions-annulees", ordre: 6, information: true, nombre: annulees.n, lien: lien(annulees.date), texte: annulees.n > 1 ? `${annulees.n} réunions annulées` : "1 réunion annulée" });
  return lignes;
}

export async function lignesReunions(moi: number): Promise<LigneFaire[]> {
  try {
    return lignesDesReunions(await mesReunions(moi, maintenantParis().slice(0, 10), "2027-12-31"));
  } catch {
    return [];
  }
}
