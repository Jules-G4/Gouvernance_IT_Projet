/**
 * D-330, D-331 (RG-PA-RAP-01 à 05) : constructeur de rapports et comparaison avec des références externes saisies. SERVEUR UNIQUEMENT.
 * RH_ADMIN en vue RH seulement (refus neutre tracé). Le navigateur n'envoie que des CODES (jeu, dimension, mesure) revalidés ici ; les données lues sont
 * réduites à des catégories (jamais de nom, d'e-mail ni d'identifiant) avant l'agrégation PURE de rapports-regles.
 */
import { estActifLe } from "@/lib/absences/valideur";
import { admin, echec, refuse, tracerRefus, type CtxRec, type Echec, type Refus } from "@/lib/recrutement/contexte";
import {
  agreger, comparer, DIMENSIONS_EFFECTIFS, DIMENSIONS_RECRUTEMENT, MESURES_EFFECTIFS, MESURES_RECRUTEMENT, turnover12Mois, validerReference,
  type ComparaisonMarche, type LigneEffectif, type LigneRecrutement, type Rapport,
} from "./rapports-regles";

const ans = (de: string, a: string) => Math.max(0, (Date.parse(`${a}T00:00:00Z`) - Date.parse(`${de}T00:00:00Z`)) / (365.25 * 86400000));

async function lignesEffectifs(jour: string) {
  const { data, error } = await admin().from("collaborateurs").select("code_service, type_contrat, categorie, date_embauche, date_fin_contrat, salaire_brut_mensuel, taux_temps_travail").limit(5000);
  if (error) throw new Error("effectifs");
  const il = Date.parse(`${jour}T00:00:00Z`) - 365 * 86400000;
  const actifs: LigneEffectif[] = [];
  let departs = 0;
  for (const p of data ?? []) {
    const actif = estActifLe({ dateEmbauche: p.date_embauche, dateFin: p.date_fin_contrat }, jour);
    if (actif) actifs.push({ service: p.code_service ?? "", contrat: p.type_contrat ?? "", categorie: p.categorie ?? "", ancienneteAns: ans(p.date_embauche, jour), tempsPartiel: Number(p.taux_temps_travail) < 1, salaire: Number(p.salaire_brut_mensuel) || 0 });
    else if (p.date_fin_contrat && p.date_fin_contrat < jour && Date.parse(`${p.date_fin_contrat}T00:00:00Z`) >= il) departs += 1;
  }
  return { actifs, departs };
}

async function lignesRecrutement(): Promise<LigneRecrutement[]> {
  const a = admin();
  const [c, o] = await Promise.all([
    a.from("candidatures").select("source, colonne, date_candidature, offre_id").limit(5000),
    a.from("offres_emploi").select("id, code_service").limit(2000),
  ]);
  if (c.error || o.error) throw new Error("recrutement");
  const svc = new Map((o.data ?? []).map((x) => [x.id as string, (x.code_service as string | null) ?? ""]));
  return (c.data ?? []).map((x) => ({ source: x.source as string, etape: x.colonne as string, mois: String(x.date_candidature).slice(0, 7), service: svc.get(x.offre_id as string) ?? "", integre: x.colonne === "Intégré" }));
}

export type ReponseRapport = { statut: "ok"; rapport: Rapport } | Refus | Echec;

export async function executerRapport(ctx: CtxRec, brut: { jeu?: unknown; dimension?: unknown; mesure?: unknown }): Promise<ReponseRapport> {
  if (!ctx.estRh) { await tracerRefus(ctx, "rapport_pa", null, null); return refuse; }
  if (brut.jeu === "effectifs") {
    const dim = DIMENSIONS_EFFECTIFS.find((d) => d.code === brut.dimension), mes = MESURES_EFFECTIFS.find((m) => m.code === brut.mesure);
    if (!dim || !mes) return echec("REC_VALIDATION", { message: "Choisis une dimension et une mesure de la liste." });
    return { statut: "ok", rapport: agreger((await lignesEffectifs(ctx.dateRef)).actifs, dim, mes) };
  }
  if (brut.jeu === "recrutement") {
    const dim = DIMENSIONS_RECRUTEMENT.find((d) => d.code === brut.dimension), mes = MESURES_RECRUTEMENT.find((m) => m.code === brut.mesure);
    if (!dim || !mes) return echec("REC_VALIDATION", { message: "Choisis une dimension et une mesure de la liste." });
    return { statut: "ok", rapport: agreger(await lignesRecrutement(), dim, mes) };
  }
  return echec("REC_VALIDATION", { message: "Choisis un jeu de données de la liste." });
}

export interface RefExterne { indicateur: string; valeur: number; source: string; annee: number }

/** Comparaison « nous / marché » : nos chiffres sont calculés ici, les références sont celles saisies (lecture tolérante sans la migration). */
export async function comparaisonMarche(ctx: CtxRec): Promise<{ statut: "ok"; lignes: ComparaisonMarche[]; saisies: boolean } | Refus> {
  if (!ctx.estRh) { await tracerRefus(ctx, "rapport_marche", null, null); return refuse; }
  const [{ actifs, departs }, rec, r] = await Promise.all([lignesEffectifs(ctx.dateRef), lignesRecrutement(), admin().from("references_externes").select("indicateur, valeur, source, annee")]);
  const refs: RefExterne[] = r.error ? [] : (r.data ?? []).map((x) => ({ indicateur: x.indicateur, valeur: Number(x.valeur), source: x.source, annee: x.annee }));
  const m = (code: string) => MESURES_EFFECTIFS.find((x) => x.code === code)!.calcul(actifs);
  const nous = {
    anciennete_moyenne: actifs.length >= 5 ? m("anciennete_moyenne") : null, salaire_moyen: actifs.length >= 5 ? m("salaire_moyen") : null, turnover: turnover12Mois(actifs.length, departs),
    taux_integration: rec.length >= 5 ? MESURES_RECRUTEMENT.find((x) => x.code === "taux_integration")!.calcul(rec) : null,
  };
  return { statut: "ok", lignes: comparer(nous, refs), saisies: refs.length > 0 };
}

export async function enregistrerReference(ctx: CtxRec, brut: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "reference_externe", null, null); return refuse; }
  const v = validerReference(brut && typeof brut === "object" ? (brut as Record<string, unknown>) : {});
  if (!v.ok) return echec("REC_VALIDATION", { champs: v.champs, message: "Corrige les champs signalés." });
  const { error } = await admin().from("references_externes").upsert({ ...v.v, saisi_par: ctx.moi.id, saisi_le: new Date().toISOString() }, { onConflict: "indicateur" });
  if (error) throw new Error("reference");
  return { statut: "ok" };
}
