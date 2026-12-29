/**
 * RG-CAL-13 (D-693, D-706) : lignes de la cloche pour les réunions. Une ligne NOMMÉE par invitation (titre, personne qui invite, date) ; les annulations restent un nombre.
 * Les créneaux d'entretien sont annoncés par le module C (D-699) : jamais de seconde ligne ici. Une panne ne dégrade jamais l'accueil.
 */
import type { LigneFaire } from "@/lib/accueil-faire-maintenant";
import { jourLong } from "./regles";
import { maintenantParis, mesReunions } from "./reunions";
import { compterNotifications, invitationsEnAttente, type ReunionVue } from "./reunions-regles";

const MAX_LIGNES = 5;

export function lignesDesReunions(vues: readonly ReunionVue[]): LigneFaire[] {
  const { annulees } = compterNotifications(vues);
  const attente = invitationsEnAttente(vues);
  const lignes: LigneFaire[] = attente.slice(0, MAX_LIGNES).map((r, i) => ({
    id: `reunion-invitation-${r.id}`, ordre: 0.15 + i / 1000, attention: true, nombre: 1,
    texte: `${r.titre} · invitation de ${r.organisateur} : ${jourLong(r.jour)}, ${r.debut}–${r.fin}`,
    lien: { href: `/calendrier?vue=semaine&date=${r.jour}&invitation=reu-${r.id}`, libelle: "À répondre" },
  }));
  if (attente.length > MAX_LIGNES) lignes.push({ id: "reunions-autres", ordre: 0.16, nombre: attente.length - MAX_LIGNES, texte: `${attente.length - MAX_LIGNES} autres invitations à une réunion à répondre`, lien: { href: `/calendrier?vue=mois&date=${attente[MAX_LIGNES].jour}`, libelle: "Voir le calendrier" } });
  if (annulees) lignes.push({ id: "reunions-annulees", ordre: 6, information: true, nombre: annulees.n, lien: { href: `/calendrier?vue=semaine&date=${annulees.date}`, libelle: "Voir le calendrier" }, texte: annulees.n > 1 ? `${annulees.n} réunions annulées` : "1 réunion annulée" });
  return lignes;
}

export async function lignesReunions(moi: number): Promise<LigneFaire[]> {
  try {
    return lignesDesReunions(await mesReunions(moi, maintenantParis().slice(0, 10), "2027-12-31"));
  } catch {
    return [];
  }
}
