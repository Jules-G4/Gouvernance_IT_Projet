/**
 * Idée 4 du plan best of breed (D-305) : « chiffres du jour » de l'accueil RH. Quatre NOMBRES, jamais un nom :
 * entretiens de recrutement du jour, arrivées des 7 prochains jours, nouvelles candidatures à trier, personnes absentes aujourd'hui (absences validées).
 * RH_ADMIN en vue RH seulement (sinon null). Lecture tolérante : un chiffre en panne vaut null et n'empêche pas l'accueil de s'afficher.
 */
import { admin, type CtxRec } from "./contexte";
import { parisVersUtc } from "./regles";
import { ajouterJours } from "@/lib/absences/calendrier";

/** D-367 : entretiens et nouvelles candidatures sont PERSONNELS (mes entretiens, mes offres publiées, comme « Offres par candidature ») ; *Total = toute l'entreprise, pour la note. */
export interface ChiffresDuJour { entretiens: number | null; entretiensTotal: number | null; arrivees: number | null; nouvelles: number | null; nouvellesTotal: number | null; absents: number | null }

function entretiensJour(a: ReturnType<typeof admin>, debut: string) {
  return a.from("entretiens_recrutement").select("id", { count: "exact", head: true }).eq("statut", "planifie").gte("debut", debut); /* D-570 : entretiens à venir (aujourd'hui et après), pas seulement du jour */
}
const compte = (r: { count: number | null; error: unknown }) => (r.error ? null : r.count ?? 0);

export async function chiffresDuJourRh(ctx: CtxRec): Promise<ChiffresDuJour | null> {
  if (!ctx.estRh) return null;
  const a = admin();
  const debut = parisVersUtc(ctx.dateRef, "00:00");
  const fin = parisVersUtc(ajouterJours(ctx.dateRef, 1), "00:00");
  const nul = { count: null, error: true } as const;
  const mesOffres = await a.from("offres_emploi").select("id").eq("cree_par", ctx.moi.id).eq("statut", "publiee").limit(500).then((r) => r, () => ({ data: null, error: true }));
  const ids = ((mesOffres as { data: { id: string }[] | null }).data ?? []).map((x) => x.id);
  const [e, et, o, c, ct, abs] = await Promise.all([
    debut ? entretiensJour(a, debut).or(`cree_par.eq.${ctx.moi.id},interlocuteurs.cs.{${ctx.moi.id}}`) : Promise.resolve(nul),
    debut ? entretiensJour(a, debut) : Promise.resolve(nul),
    a.from("onboardings").select("id", { count: "exact", head: true }).gte("date_arrivee", ctx.dateRef).lte("date_arrivee", ajouterJours(ctx.dateRef, 7)),
    (mesOffres as { error: unknown }).error ? Promise.resolve(nul) : ids.length === 0 ? Promise.resolve({ count: 0, error: null }) : a.from("candidatures").select("id", { count: "exact", head: true }).eq("colonne", "Nouveau").in("offre_id", ids),
    a.from("candidatures").select("id", { count: "exact", head: true }).eq("colonne", "Nouveau"),
    a.from("demandes_absence").select("id_collaborateur").eq("statut", "validee").lte("date_debut", ctx.dateRef).gte("date_fin", ctx.dateRef).limit(1000),
  ]).catch(() => [nul, nul, nul, nul, nul, { data: null, error: true }] as const);
  const absData = (abs as { data: { id_collaborateur: number }[] | null; error: unknown });
  return {
    entretiens: compte(e as { count: number | null; error: unknown }),
    entretiensTotal: compte(et as { count: number | null; error: unknown }),
    arrivees: compte(o as { count: number | null; error: unknown }),
    nouvelles: compte(c as { count: number | null; error: unknown }),
    nouvellesTotal: compte(ct as { count: number | null; error: unknown }),
    absents: absData.error || !absData.data ? null : new Set(absData.data.map((x) => x.id_collaborateur)).size,
  };
}
