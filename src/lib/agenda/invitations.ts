/**
 * Écran d'invitation (D-706, RG-CAL-20), SERVEUR uniquement : relit la seule invitation demandée, parmi celles de la personne connectée.
 * Réunion : organisateur ou invité (RG-CAL-11). Entretien : créneaux proposés à la personne évaluée (RG-ENT-71), jamais en vue de gestion.
 */
import { contexteRec, vueDeGestion } from "@/lib/entretiens/contexte";
import { creneauxDe, listeEntretiens } from "@/lib/entretiens/entretien";
import { maintenantParis, mesReunions } from "./reunions";
import { estIdReunion, invitationsEnAttente } from "./reunions-regles";

export type InvitationVue =
  | { type: "reunion"; id: string; titre: string; organisateur: string; jour: string; debut: string; fin: string; lieu: string; description: string }
  | { type: "entretien"; id: string; evaluateur: string; creneaux: { jour: string; heure: string; dureeMin: number }[] };

export async function chargerInvitation(moi: number, cle: string): Promise<InvitationVue | null> {
  const [genre, id] = [cle.slice(0, 3), cle.slice(4)];
  if (!estIdReunion(id)) return null;
  if (genre === "reu") {
    const r = invitationsEnAttente(await mesReunions(moi, maintenantParis().slice(0, 10), "2027-12-31")).find((x) => x.id === id);
    return r ? { type: "reunion", id, titre: r.titre, organisateur: r.organisateur, jour: r.jour, debut: r.debut, fin: r.fin, lieu: r.lieu, description: r.description } : null;
  }
  if (genre !== "ent") return null;
  const c = await contexteRec();
  if (c.etat !== "actif" || vueDeGestion(c.ctx)) return null;
  const l = await listeEntretiens(c.ctx, "mes");
  const x = l.statut === "ok" ? l.lignes.find((y) => y.id === id && (y.statut === "brouillon" || y.statut === "en_cours") && (y.planification === "propose" || y.planification === "reprogramme")) : undefined;
  if (!x) return null;
  const creneaux = ((await creneauxDe(id)) ?? []).filter((y) => y.statut === "propose").map(({ jour, heure, dureeMin }) => ({ jour, heure, dureeMin }));
  return creneaux.length ? { type: "entretien", id, evaluateur: x.evaluateur, creneaux } : null;
}

export const estCleInvitation = (v: unknown): v is string => typeof v === "string" && (v.startsWith("reu-") || v.startsWith("ent-")) && estIdReunion(v.slice(4));
