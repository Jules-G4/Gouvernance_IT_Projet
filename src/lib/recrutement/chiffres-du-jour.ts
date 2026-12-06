/**
 * Idée 4 du plan best of breed (D-305) : « chiffres du jour » de l'accueil RH. Quatre NOMBRES, jamais un nom :
 * entretiens de recrutement du jour, arrivées des 7 prochains jours, nouvelles candidatures à trier, personnes absentes aujourd'hui (absences validées).
 * RH_ADMIN en vue RH seulement (sinon null). Lecture tolérante : un chiffre en panne vaut null et n'empêche pas l'accueil de s'afficher.
 */
import { admin, type CtxRec } from "./contexte";
import { parisVersUtc } from "./regles";
import { ajouterJours } from "@/lib/absences/calendrier";

export interface ChiffresDuJour { entretiens: number | null; arrivees: number | null; nouvelles: number | null; absents: number | null }

const compte = (r: { count: number | null; error: unknown }) => (r.error ? null : r.count ?? 0);

export async function chiffresDuJourRh(ctx: CtxRec): Promise<ChiffresDuJour | null> {
  if (!ctx.estRh) return null;
  const a = admin();
  const debut = parisVersUtc(ctx.dateRef, "00:00");
  const fin = parisVersUtc(ajouterJours(ctx.dateRef, 1), "00:00");
  const [e, o, c, abs] = await Promise.all([
    debut && fin ? a.from("entretiens_recrutement").select("id", { count: "exact", head: true }).eq("statut", "planifie").gte("debut", debut).lt("debut", fin) : Promise.resolve({ count: null, error: true }),
    a.from("onboardings").select("id", { count: "exact", head: true }).gte("date_arrivee", ctx.dateRef).lte("date_arrivee", ajouterJours(ctx.dateRef, 7)),
    a.from("candidatures").select("id", { count: "exact", head: true }).eq("colonne", "Nouveau"),
    a.from("demandes_absence").select("id_collaborateur").eq("statut", "validee").lte("date_debut", ctx.dateRef).gte("date_fin", ctx.dateRef).limit(1000),
  ]).catch(() => [{ count: null, error: true }, { count: null, error: true }, { count: null, error: true }, { data: null, error: true }] as const);
  const absData = (abs as { data: { id_collaborateur: number }[] | null; error: unknown });
  return {
    entretiens: compte(e as { count: number | null; error: unknown }),
    arrivees: compte(o as { count: number | null; error: unknown }),
    nouvelles: compte(c as { count: number | null; error: unknown }),
    absents: absData.error || !absData.data ? null : new Set(absData.data.map((x) => x.id_collaborateur)).size,
  };
}
