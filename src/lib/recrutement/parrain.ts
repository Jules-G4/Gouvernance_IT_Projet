/**
 * D-303 (RG-ONB-PAR-01 à 03) : parrain d'intégration.
 * RH (vue RH) : choisit le parrain sur le dossier d'onboarding. Le parrain : voit seulement nom, poste, date d'arrivée de la recrue et ses 3 tâches,
 * et les coche. Droits relus côté serveur ; écritures par fonctions SQL tracées. Lecture tolérante tant que la migration 30 n'est pas appliquée.
 */
import { admin, echec, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { echeanceParrain, parrainageEnCours, parrainPossible, TACHES_PARRAIN } from "./parrain-regles";

export type OptionParrain = { id: number; libelle: string };
export type TacheParrainVue = { numero: number; libelle: string; echeance: string; faite: boolean };
export type FilleulVue = { onboardingId: string; prenom: string; nom: string; poste: string; arrivee: string; taches: TacheParrainVue[] };

async function contexteOnboarding(onboardingId: string) {
  const a = admin();
  const ob = await a.from("onboardings").select("id, candidature_id, date_arrivee, id_collaborateur, parrain_id").eq("id", onboardingId).maybeSingle();
  if (ob.error || !ob.data) return null;
  const c = await a.from("candidatures").select("offre_id, prenom, nom, collaborateur_id").eq("id", ob.data.candidature_id).single();
  const o = c.data ? await a.from("offres_emploi").select("intitule, code_service, id_manager").eq("id", c.data.offre_id).single() : null;
  return o?.data && c.data ? { ob: ob.data as { id: string; date_arrivee: string; id_collaborateur: number | null; parrain_id: number | null }, cand: c.data, offre: o.data } : null;
}

async function tachesFaites(onboardingIds: string[]): Promise<Map<string, number[]>> {
  const m = new Map<string, number[]>();
  if (!onboardingIds.length) return m;
  const r = await admin().from("onboarding_parrain_taches").select("onboarding_id, numero").in("onboarding_id", onboardingIds);
  for (const x of (r.data ?? []) as { onboarding_id: string; numero: number }[]) m.set(x.onboarding_id, [...(m.get(x.onboarding_id) ?? []), x.numero]);
  return m;
}

/** D-370 : la recrue ne peut pas être son propre parrain, même si sa fiche collaborateur n'est pas encore reliée (candidat interne, homonyme exact). */
export const memePersonne = (a: { prenom: string; nom: string }, b: { prenom: string; nom: string }) => `${a.prenom} ${a.nom}`.trim().toLowerCase() === `${b.prenom} ${b.nom}`.trim().toLowerCase();

const vueTaches = (arrivee: string, faites: number[]): TacheParrainVue[] => TACHES_PARRAIN.map((t) => ({ numero: t.numero, libelle: t.libelle, echeance: echeanceParrain(t.numero, arrivee), faite: faites.includes(t.numero) }));

/** Pour la fiche d'onboarding (RH) : parrain actuel, ses tâches, et la liste des parrains possibles. */
export async function parrainDuDossier(ctx: CtxRec, onboardingId: string): Promise<{ actuel: OptionParrain | null; options: OptionParrain[]; taches: TacheParrainVue[] } | null> {
  if (!ctx.estRh) return null;
  const k = await contexteOnboarding(onboardingId).catch(() => null);
  if (!k) return null;
  const col = await admin().from("collaborateurs").select("id_collaborateur, prenom, nom, intitule_poste, code_service, date_embauche, date_fin_contrat").eq("code_service", k.offre.code_service ?? "").limit(500);
  const lignes = (col.data ?? []) as { id_collaborateur: number; prenom: string; nom: string; intitule_poste: string | null; code_service: string | null; date_embauche: string | null; date_fin_contrat: string | null }[];
  const lib = (x: (typeof lignes)[number]) => `${x.prenom} ${x.nom}${x.intitule_poste ? `, ${x.intitule_poste}` : ""}`;
  const options = lignes.filter((x) => parrainPossible({ id: x.id_collaborateur, service: x.code_service, embauche: x.date_embauche, fin: x.date_fin_contrat }, { service: k.offre.code_service, manager: k.offre.id_manager }, k.ob.id_collaborateur ?? (k.cand as { collaborateur_id?: number | null }).collaborateur_id ?? null, ctx.dateRef) && !memePersonne(x, k.cand))
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr")).map((x) => ({ id: x.id_collaborateur, libelle: lib(x) }));
  let actuel: OptionParrain | null = null;
  if (k.ob.parrain_id) {
    const p = await admin().from("collaborateurs").select("id_collaborateur, prenom, nom, intitule_poste, code_service, date_embauche, date_fin_contrat").eq("id_collaborateur", k.ob.parrain_id).maybeSingle();
    if (p.data) actuel = { id: p.data.id_collaborateur, libelle: lib(p.data as (typeof lignes)[number]) };
  }
  const faites = (await tachesFaites([onboardingId]).catch(() => new Map<string, number[]>())).get(onboardingId) ?? [];
  return { actuel, options, taches: vueTaches(k.ob.date_arrivee, faites) };
}

export async function choisirParrain(ctx: CtxRec, onboardingId: unknown, parrainId: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "onboarding_ecriture", null, null); return refuse; }
  if (!idOpaque(onboardingId) || !(parrainId === null || (Number.isInteger(parrainId) && (parrainId as number) > 0))) return echec("REC_ERREUR");
  const r = await rpc("rec_choisir_parrain", { p_onboarding: onboardingId, p_parrain: parrainId, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

/** RG-ONB-PAR-03 : les recrues dont je suis le parrain (nom, poste, arrivée, mes 3 tâches), parrainages en cours seulement. */
export async function mesFilleuls(ctx: CtxRec): Promise<FilleulVue[]> {
  const a = admin();
  const r = await a.from("onboardings").select("id, candidature_id, date_arrivee").eq("parrain_id", ctx.moi.id).limit(50);
  if (r.error) return []; // migration 30 non appliquée
  const obs = ((r.data ?? []) as { id: string; candidature_id: string; date_arrivee: string }[]).filter((x) => parrainageEnCours(x.date_arrivee, ctx.dateRef));
  if (!obs.length) return [];
  const c = await a.from("candidatures").select("id, prenom, nom, offre_id").in("id", obs.map((x) => x.candidature_id));
  const cands = new Map(((c.data ?? []) as { id: string; prenom: string; nom: string; offre_id: string }[]).map((x) => [x.id, x]));
  const o = await a.from("offres_emploi").select("id, intitule").in("id", [...new Set([...cands.values()].map((x) => x.offre_id))]);
  const postes = new Map(((o.data ?? []) as { id: string; intitule: string }[]).map((x) => [x.id, x.intitule]));
  const faites = await tachesFaites(obs.map((x) => x.id));
  return obs.flatMap((x) => {
    const k = cands.get(x.candidature_id);
    return k ? [{ onboardingId: x.id, prenom: k.prenom, nom: k.nom, poste: postes.get(k.offre_id) ?? "", arrivee: x.date_arrivee, taches: vueTaches(x.date_arrivee, faites.get(x.id) ?? []) }] : [];
  }).sort((p, q) => p.arrivee.localeCompare(q.arrivee));
}

export async function cocherTacheParrain(ctx: CtxRec, onboardingId: unknown, numero: unknown, fait: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!idOpaque(onboardingId) || !Number.isInteger(numero) || (numero as number) < 1 || (numero as number) > 3 || typeof fait !== "boolean") return echec("REC_ERREUR");
  const r = await rpc("rec_cocher_tache_parrain", { p_onboarding: onboardingId, p_numero: numero, p_fait: fait, p_collaborateur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok && r.code === "REC_ACCES_REFUSE") { await tracerRefus(ctx, "parrain_tache", null, null); return refuse; }
  return r.ok ? { statut: "ok" } : echec(r.code);
}
