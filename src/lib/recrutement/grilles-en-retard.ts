/**
 * D-308, RG-REC-138 (idée 3) : relance des grilles d'entretien en retard. Entretien de recrutement passé depuis plus de 48 h (fin de l'entretien),
 * non annulé, candidature encore active, grille absente ou non terminée : une ligne dans « Mes tâches » de CHAQUE interlocuteur de l'entretien
 * (manager ou RH), jamais d'un autre. Un NOMBRE seulement, sans nom de candidat. Lecture tolérante : panne = rien.
 */
import { admin, type CtxRec } from "./contexte";
import { COLONNES_ACTIVES } from "./regles";

export const DELAI_GRILLE_HEURES = 48;

/** Calcul pur : l'entretien est-il en retard de grille à `maintenant` ? */
export function grilleEnRetard(e: { debut: string; dureeMinutes: number; statut: string; grilleTerminee: boolean }, maintenant: Date): boolean {
  if (e.statut === "annule" || e.grilleTerminee) return false;
  const fin = Date.parse(e.debut) + e.dureeMinutes * 60000;
  return maintenant.getTime() - fin > DELAI_GRILLE_HEURES * 3600000;
}

export async function nbGrillesEnRetard(ctx: CtxRec, maintenant = new Date()): Promise<number> {
  const a = admin();
  const depuis = new Date(maintenant.getTime() - 60 * 86400000).toISOString(); // 60 jours suffisent : au-delà, la candidature est close
  const e = await a.from("entretiens_recrutement").select("id, candidature_id, debut, duree_minutes, statut")
    .contains("interlocuteurs", [ctx.moi.id]).neq("statut", "annule").gte("debut", depuis).lt("debut", maintenant.toISOString()).limit(500);
  if (e.error || !e.data?.length) return 0;
  const lignes = e.data as { id: string; candidature_id: string; debut: string; duree_minutes: number; statut: string }[];
  const [g, c] = await Promise.all([
    a.from("grilles_entretien").select("entretien_id, terminee_le").in("entretien_id", lignes.map((x) => x.id)),
    a.from("candidatures").select("id").in("id", [...new Set(lignes.map((x) => x.candidature_id))]).in("colonne", COLONNES_ACTIVES as string[]),
  ]);
  if (g.error || c.error) return 0;
  const terminees = new Set((g.data as { entretien_id: string; terminee_le: string | null }[]).filter((x) => x.terminee_le).map((x) => x.entretien_id));
  const actives = new Set((c.data as { id: string }[]).map((x) => x.id));
  return lignes.filter((x) => actives.has(x.candidature_id) && grilleEnRetard({ debut: x.debut, dureeMinutes: x.duree_minutes, statut: x.statut, grilleTerminee: terminees.has(x.id) }, maintenant)).length;
}
