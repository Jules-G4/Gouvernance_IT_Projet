/**
 * D-303 (RG-REC-131 à 133) : approbation du salaire proposé avant « Offre envoyée ».
 * Demande : RH gestionnaire de l'offre (D-206). Décision : manager de l'offre, ou RH en secours (offre sans manager ou manager absent ce jour).
 * Contrôles RG-REC-132 : SMIC et médiane des salaires du même poste (3 personnes minimum, jamais de salaire individuel affiché).
 * Lecture tolérante tant que la migration 31 n'est pas appliquée (aucun blocage de l'envoi dans ce cas).
 */
import { admin, droitSurCarte, echec, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { ecartMediane, mediane, peutDecider, type StatutApprobation } from "./approbation-regles";
import { lireCout } from "./cout-offre";
import { messageSmic } from "./smic";

export type ApprobationVue = {
  statut: StatutApprobation | null; salaire: number | null; demandePar: string | null; decidePar: string | null; motif: string | null;
  smic: string | null; mediane: number | null; ecart: number | null; peutDemander: boolean; peutDecider: boolean;
};

/** Statut seul (pour le contrôle du passage en « Offre envoyée ») ; undefined = table absente (migration non appliquée). */
export async function statutApprobation(carteId: string): Promise<StatutApprobation | null | undefined> {
  const r = await admin().from("rec_approbations_offre").select("statut").eq("candidature_id", carteId).maybeSingle();
  if (r.error) return undefined;
  return r.data ? (r.data as { statut: StatutApprobation }).statut : null;
}

async function managerAbsent(id: number, jour: string): Promise<boolean> {
  const r = await admin().from("demandes_absence").select("id").eq("id_collaborateur", id).eq("statut", "validee").lte("date_debut", jour).gte("date_fin", jour).limit(1);
  return !r.error && (r.data ?? []).length > 0;
}

export async function lireApprobation(ctx: CtxRec, carteId: unknown): Promise<ApprobationVue | null> {
  const d = await droitSurCarte(ctx, carteId, "approbation_lecture");
  if (!d) return null;
  const a = admin();
  const r = await a.from("rec_approbations_offre").select("statut, salaire, demande_par_libelle, decide_par_libelle, motif").eq("candidature_id", d.carte.id).maybeSingle();
  if (r.error) return null;
  const x = r.data as { statut: StatutApprobation; salaire: number | string; demande_par_libelle: string; decide_par_libelle: string | null; motif: string | null } | null;
  const o = await a.from("offres_emploi").select("intitule, poste_reference, type_contrat, cree_par").eq("id", d.offre.id).single();
  const salaire = x ? Number(x.salaire) : null;
  let med: number | null = null;
  let smic: string | null = null;
  if (salaire !== null && o.data) {
    const poste = (o.data.poste_reference as string | null) || (o.data.intitule as string);
    const s = await a.from("collaborateurs").select("salaire_brut_mensuel, taux_temps_travail").eq("intitule_poste", poste).limit(500);
    // Salaires ramenés au temps plein ; seule la médiane sort de ce service (jamais une valeur individuelle)
    med = mediane(((s.data ?? []) as { salaire_brut_mensuel: number | null; taux_temps_travail: number | null }[]).map((y) => Number(y.salaire_brut_mensuel) / (Number(y.taux_temps_travail) || 1)));
    smic = o.data.type_contrat ? messageSmic({ typeContrat: o.data.type_contrat as string, arrivee: ctx.dateRef, taux: 1, salaireMensuel: salaire }) : null;
  }
  const decider = x?.statut === "en_attente" && peutDecider({ moi: ctx.moi.id, estRh: d.acces === "rh", managerOffre: d.offre.id_manager, managerAbsent: d.offre.id_manager !== null && d.acces === "rh" ? await managerAbsent(d.offre.id_manager, ctx.dateRef) : false });
  const demander = d.acces === "rh" && o.data?.cree_par === ctx.moi.id && ["Présélectionné", "Entretien planifié"].includes(d.carte.colonne);
  if (!x && !demander) return null;
  return {
    statut: x?.statut ?? null, salaire, demandePar: x?.demande_par_libelle ?? null, decidePar: x?.decide_par_libelle ?? null, motif: x?.motif ?? null,
    smic, mediane: med, ecart: salaire === null ? null : ecartMediane(salaire, med), peutDemander: demander, peutDecider: decider,
  };
}

export async function demanderApprobation(ctx: CtxRec, carteId: unknown, brut: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, "approbation_demande");
  if (!d) return refuse;
  const salaire = lireCout(brut);
  if (salaire === "invalide" || salaire === null || salaire <= 0 || salaire > 100000) return echec("REC_SALAIRE_VALEUR");
  const r = await rpc("rec_demander_approbation", { p_carte: d.carte.id, p_salaire: salaire, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

export async function deciderApprobation(ctx: CtxRec, carteId: unknown, approuve: unknown, motif: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, "approbation_decision");
  if (!d || typeof approuve !== "boolean") return d ? echec("REC_ERREUR") : refuse;
  const absent = d.offre.id_manager !== null && d.acces === "rh" ? await managerAbsent(d.offre.id_manager, ctx.dateRef) : false;
  if (!peutDecider({ moi: ctx.moi.id, estRh: d.acces === "rh", managerOffre: d.offre.id_manager, managerAbsent: absent })) { await tracerRefus(ctx, "approbation_decision", d.offre.id, d.carte.id); return refuse; }
  const m = typeof motif === "string" ? motif.trim() : "";
  if (!approuve && (m === "" || m.length > 255)) return echec("REC_APPROBATION_MOTIF");
  const r = await rpc("rec_decider_approbation", { p_carte: d.carte.id, p_approuve: approuve, p_motif: m || null, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

/** Pour « Mes tâches » du manager : approbations en attente sur ses offres (nombre seul). */
export async function approbationsAValider(ctx: CtxRec): Promise<number> {
  const a = admin();
  const o = await a.from("offres_emploi").select("id").eq("id_manager", ctx.moi.id).limit(500);
  const ids = ((o.data ?? []) as { id: string }[]).map((x) => x.id);
  if (!ids.length) return 0;
  const c = await a.from("candidatures").select("id").in("offre_id", ids).limit(5000);
  const cartes = ((c.data ?? []) as { id: string }[]).map((x) => x.id);
  if (!cartes.length) return 0;
  const r = await a.from("rec_approbations_offre").select("candidature_id").eq("statut", "en_attente").in("candidature_id", cartes);
  return r.error ? 0 : (r.data ?? []).length;
}
