/**
 * D-330, D-331 (RG-PA-RAP-01 à 05) : constructeur de rapports et comparaison avec des références externes saisies. SERVEUR UNIQUEMENT.
 * RH_ADMIN en vue RH seulement (refus neutre tracé). Le navigateur n'envoie que des CODES (jeu, dimension, mesure) revalidés ici ; les données lues sont
 * réduites à des catégories (jamais de nom, d'e-mail ni d'identifiant) avant l'agrégation PURE de rapports-regles.
 */
import { evolutionEffectifs } from "./evolution-effectifs";
import { estActifLe } from "@/lib/absences/valideur";
import type { DateIso } from "@/lib/absences/calendrier";
import { delaiMoyen } from "./calculs";
import { dateFr } from "@/lib/recrutement/regles";
import { DIRECTIONS } from "./effectifs";
// D-400 : service en clair (« Informatique »), jamais le code (« IT »)
const nomService = (c: string | null | undefined) => DIRECTIONS.find((d) => d.code === c)?.libelle ?? (c ?? "");
import { admin, echec, refuse, tracerRefus, type CtxRec, type Echec, type Refus } from "@/lib/recrutement/contexte";
import { groupeMotif, rapportAbsences, type LigneAbsence } from "./rapports-absences-regles";
import { composerSurMesure, validerSurMesure, type DefinitionSurMesure, type RapportMesure } from "./rapports-mesure-regles";
import {
  agreger, comparer, DIMENSIONS_EFFECTIFS, DIMENSIONS_RECRUTEMENT, MESURES_EFFECTIFS, MESURES_RECRUTEMENT, SEUIL_RAPPORT, validerRapportEnregistre, validerReference,
  comparerDansLeTemps, type ComparaisonInterne, type ComparaisonMarche, type LigneEffectif, type RapportEnregistre, type LigneRecrutement, type Rapport,
} from "./rapports-regles";

const ans = (de: string, a: string) => Math.max(0, (Date.parse(`${a}T00:00:00Z`) - Date.parse(`${de}T00:00:00Z`)) / (365.25 * 86400000));

async function lignesEffectifs(jour: string) {
  const { data, error } = await admin().from("collaborateurs").select("code_service, type_contrat, categorie, date_embauche, date_fin_contrat, salaire_brut_mensuel, taux_temps_travail, date_naissance").limit(5000);
  if (error) throw new Error("effectifs");
  const il = Date.parse(`${jour}T00:00:00Z`) - 365 * 86400000;
  const actifs: LigneEffectif[] = [];
  let departs = 0;
  for (const p of data ?? []) {
    const actif = estActifLe({ dateEmbauche: p.date_embauche, dateFin: p.date_fin_contrat }, jour);
    if (actif) actifs.push({ service: nomService(p.code_service), contrat: p.type_contrat ?? "", categorie: p.categorie ?? "", ancienneteAns: ans(p.date_embauche, jour), tempsPartiel: Number(p.taux_temps_travail) < 1, salaire: Number(p.salaire_brut_mensuel) || 0, ageAns: p.date_naissance ? Math.floor(ans(p.date_naissance, jour)) : undefined });
    else if (p.date_fin_contrat && p.date_fin_contrat < jour && Date.parse(`${p.date_fin_contrat}T00:00:00Z`) >= il) departs += 1;
  }
  const personnes = (data ?? []).filter((p) => p.date_embauche).map((p, i) => ({ id: i, dateEmbauche: String(p.date_embauche).slice(0, 10), dateFin: p.date_fin_contrat ? String(p.date_fin_contrat).slice(0, 10) : null, typeContrat: p.type_contrat ?? "", codeService: p.code_service ?? "" }));
  return { actifs, departs, personnes };
}

async function lignesRecrutement(du?: string | null, au?: string | null): Promise<LigneRecrutement[]> {
  const a = admin();
  const [c, o] = await Promise.all([
    a.from("candidatures").select("source, colonne, date_candidature, offre_id, offre_reponse").limit(5000),
    a.from("offres_emploi").select("id, code_service").limit(2000),
  ]);
  if (c.error || o.error) throw new Error("recrutement");
  const svc = new Map((o.data ?? []).map((x) => [x.id as string, nomService(x.code_service as string | null)]));
  return (c.data ?? []).filter((x) => (!du || String(x.date_candidature).slice(0, 10) >= du) && (!au || String(x.date_candidature).slice(0, 10) <= au)).map((x) => ({ source: x.source as string, etape: x.colonne as string, mois: String(x.date_candidature).slice(0, 7), service: svc.get(x.offre_id as string) ?? "", integre: x.colonne === "Intégré", reponse: (x.offre_reponse as "acceptee" | "refusee" | null) ?? null }));
}

/** D-645 (RG-PA-BIB-09) : absences VALIDÉES des 12 derniers mois, réduites à (personne anonyme, service, motif regroupé, mois, jours) : ni nom, ni commentaire, ni détail médical. */
async function lignesAbsences(jour: string): Promise<LigneAbsence[]> {
  const a = admin();
  const debut = `${Number(jour.slice(0, 4)) - 1}${jour.slice(4)}`;
  const [d, c] = await Promise.all([
    a.from("demandes_absence").select("id_collaborateur, type_absence, date_debut, duree, indisponibilite").eq("statut", "validee").gte("date_debut", debut).lte("date_debut", jour).limit(10000),
    a.from("collaborateurs").select("id_collaborateur, code_service").limit(5000),
  ]);
  if (d.error || c.error) throw new Error("absences");
  const svc = new Map((c.data ?? []).map((x) => [Number(x.id_collaborateur), nomService(x.code_service as string | null)]));
  const lignes: LigneAbsence[] = [];
  for (const x of d.data ?? []) {
    const motif = groupeMotif(String(x.type_absence));
    if (!motif || x.indisponibilite) continue;
    lignes.push({ personne: Number(x.id_collaborateur), service: svc.get(Number(x.id_collaborateur)) ?? "", motif, mois: String(x.date_debut).slice(0, 7), jours: Number(x.duree ?? 0), demandes: 1 });
  }
  return lignes;
}

export type ReponseRapport = { statut: "ok"; rapport: Rapport } | Refus | Echec;

export async function executerRapport(ctx: CtxRec, brut: { jeu?: unknown; dimension?: unknown; mesure?: unknown; du?: unknown; au?: unknown; service?: unknown }): Promise<ReponseRapport> {
  if (!ctx.estRh) { await tracerRefus(ctx, "rapport_pa", null, null); return refuse; }
  // D-485 : filtre Service (code de direction connu, sinon ignoré) ; le seuil de 5 s'applique ensuite au périmètre filtré
  const svc = typeof brut.service === "string" ? DIRECTIONS.find((d) => d.code === brut.service) : undefined;
  const portee = svc ? ` · service : ${svc.libelle}` : "";
  if (brut.jeu === "effectifs") {
    const dim = DIMENSIONS_EFFECTIFS.find((d) => d.code === brut.dimension), mes = MESURES_EFFECTIFS.find((m) => m.code === brut.mesure);
    if (!dim || !mes) return echec("REC_VALIDATION", { message: "Choisis une dimension et une mesure de la liste." });
    return { statut: "ok", rapport: { ...agreger((await lignesEffectifs(ctx.dateRef)).actifs.filter((l) => !svc || l.service === svc.libelle), dim, mes), jeu: "effectifs", perimetre: `Collaborateurs actifs (freelances compris) au ${dateFr(ctx.dateRef)}${portee}`, libelleEffectif: "Nombre de personnes" } };
  }
  if (brut.jeu === "recrutement") {
    const dim = DIMENSIONS_RECRUTEMENT.find((d) => d.code === brut.dimension), mes = MESURES_RECRUTEMENT.find((m) => m.code === brut.mesure);
    if (!dim || !mes) return echec("REC_VALIDATION", { message: "Choisis une dimension et une mesure de la liste." });
    const iso = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) ? v : null);
    const du = iso(brut.du), au = iso(brut.au);
    if (du && au && du > au) return echec("REC_VALIDATION", { message: "La date de début doit être avant la date de fin." });
    const perimetre = du || au ? `Candidatures reçues ${du ? `du ${dateFr(du)}` : "depuis l'origine"}${au ? ` au ${dateFr(au)}` : ` jusqu'au ${dateFr(ctx.dateRef)}`}` : `Toutes les candidatures enregistrées, sans limite de période, au ${dateFr(ctx.dateRef)}`;
    return { statut: "ok", rapport: { ...agreger((await lignesRecrutement(du, au)).filter((l) => !svc || l.service === svc.libelle), dim, mes), jeu: "recrutement", perimetre: perimetre + portee, libelleEffectif: "Nombre de candidatures" } };
  }
  if (brut.jeu === "absences") {
    const r = rapportAbsences((await lignesAbsences(ctx.dateRef)).filter((l) => !svc || l.service === svc.libelle), String(brut.dimension), String(brut.mesure));
    if (!r) return echec("REC_VALIDATION", { message: "Choisis une dimension et une mesure de la liste." });
    return { statut: "ok", rapport: { ...r, jeu: "absences", perimetre: `Absences validées des 12 derniers mois (hors télétravail), motifs regroupés${portee}` } };
  }
  return echec("REC_VALIDATION", { message: "Choisis un jeu de données de la liste." });
}

export type ReponseSurMesure = { statut: "ok"; rapport: RapportMesure } | Refus | Echec;

/** D-486 (RG-PA-RAP-10 à 12) : rapport sur mesure (plusieurs champs, champs calculés). Même périmètre, mêmes filtres et mêmes seuils que le rapport simple ; définition relue dans les listes fermées. */
export async function executerSurMesure(ctx: CtxRec, brut: { jeu?: unknown; dimension?: unknown; mesures?: unknown; calculs?: unknown; du?: unknown; au?: unknown; service?: unknown }): Promise<ReponseSurMesure> {
  if (!ctx.estRh) { await tracerRefus(ctx, "rapport_sur_mesure", null, null); return refuse; }
  const v = validerSurMesure({ nom: "Rapport", diffusion: "moi", jeu: brut.jeu, dimension: brut.dimension, mesures: brut.mesures, calculs: brut.calculs });
  if (!v.ok) return echec("REC_VALIDATION", { champs: v.champs, message: "Corrige les champs signalés." });
  const svc = typeof brut.service === "string" ? DIRECTIONS.find((d) => d.code === brut.service) : undefined;
  const portee = svc ? ` · service : ${svc.libelle}` : "";
  if (v.v.jeu === "effectifs") {
    const actifs = (await lignesEffectifs(ctx.dateRef)).actifs.filter((l) => !svc || l.service === svc.libelle);
    return { statut: "ok", rapport: { ...composerSurMesure(actifs, "effectifs", v.v), jeu: "effectifs", libelleEffectif: "Nombre de personnes", perimetre: `Collaborateurs actifs (freelances compris) au ${dateFr(ctx.dateRef)}${portee}` } };
  }
  const iso = (x: unknown) => (typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(`${x}T00:00:00Z`)) ? x : null);
  const du = iso(brut.du), au = iso(brut.au);
  if (du && au && du > au) return echec("REC_VALIDATION", { message: "La date de début doit être avant la date de fin." });
  const perimetre = du || au ? `Candidatures reçues ${du ? `du ${dateFr(du)}` : "depuis l'origine"}${au ? ` au ${dateFr(au)}` : ` jusqu'au ${dateFr(ctx.dateRef)}`}` : `Toutes les candidatures enregistrées au ${dateFr(ctx.dateRef)}`;
  const lignes = (await lignesRecrutement(du, au)).filter((l) => !svc || l.service === svc.libelle);
  return { statut: "ok", rapport: { ...composerSurMesure(lignes, "recrutement", v.v), jeu: "recrutement", libelleEffectif: "Nombre de candidatures", perimetre: perimetre + portee } };
}

/** D-487 (RG-PA-RAP-14) : l'entreprise aujourd'hui contre il y a un an. RH seulement ; mêmes calculs et seuils que le reste de People analytics. */
export async function comparaisonInterne(ctx: CtxRec): Promise<{ statut: "ok"; lignes: ComparaisonInterne[] } | Refus> {
  if (!ctx.estRh) { await tracerRefus(ctx, "rapport_interne", null, null); return refuse; }
  const jour = ctx.dateRef;
  const avant = `${Number(jour.slice(0, 4)) - 1}${jour.slice(4)}`;
  const moisApres = (j: string) => { const d = new Date(`${j}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };
  const [now, before] = await Promise.all([lignesEffectifs(jour), lignesEffectifs(avant)]);
  const mesure = (code: string, l: LigneEffectif[]) => (l.length >= SEUIL_RAPPORT ? MESURES_EFFECTIFS.find((x) => x.code === code)!.calcul(l) : null);
  const [recNow, recAvant] = await Promise.all([lignesRecrutement(moisApres(avant), jour), lignesRecrutement(moisApres(`${Number(avant.slice(0, 4)) - 1}${avant.slice(4)}`), avant)]);
  const rec = (l: LigneRecrutement[]) => ({ candidatures: l.length >= SEUIL_RAPPORT ? l.length : null, taux_integration: l.length >= SEUIL_RAPPORT ? MESURES_RECRUTEMENT.find((x) => x.code === "taux_integration")!.calcul(l) : null });
  const bloc = (e: Awaited<ReturnType<typeof lignesEffectifs>>, j: string, r: ReturnType<typeof rec>) => ({
    effectif: e.actifs.length >= SEUIL_RAPPORT ? e.actifs.length : null, anciennete_moyenne: mesure("anciennete_moyenne", e.actifs), part_55_plus: mesure("part_55_plus", e.actifs),
    turnover: evolutionEffectifs(e.personnes, j).turnoverPct, ...r,
  });
  return { statut: "ok", lignes: comparerDansLeTemps(bloc(now, jour, rec(recNow)), bloc(before, avant, rec(recAvant))) };
}

export interface RefExterne { indicateur: string; valeur: number; source: string; annee: number }

/** Comparaison « nous / marché » : nos chiffres sont calculés ici, les références sont celles saisies (lecture tolérante sans la migration). */
export async function comparaisonMarche(ctx: CtxRec): Promise<{ statut: "ok"; lignes: ComparaisonMarche[]; saisies: boolean } | Refus> {
  if (!ctx.estRh) { await tracerRefus(ctx, "rapport_marche", null, null); return refuse; }
  const [{ actifs, personnes }, rec, r] = await Promise.all([lignesEffectifs(ctx.dateRef), lignesRecrutement(), admin().from("references_externes").select("indicateur, valeur, source, annee")]);
  const refs: RefExterne[] = r.error ? [] : (r.data ?? []).map((x) => ({ indicateur: x.indicateur, valeur: Number(x.valeur), source: x.source, annee: x.annee }));
  // D-335 : délai moyen publication → « Intégré » (RG-TBRH-09), mêmes offres pourvues que la carte Recrutement ; null sous 5 offres
  const [of, ca] = await Promise.all([admin().from("offres_emploi").select("id, statut, date_publication").eq("statut", "pourvue").limit(2000), admin().from("candidatures").select("offre_id, integre_le").eq("colonne", "Intégré").limit(5000)]);
  const integre = new Map<string, string>();
  for (const x of ca.data ?? []) if (x.integre_le) integre.set(x.offre_id as string, String(x.integre_le).slice(0, 10));
  const pourvues = (of.data ?? []).filter((o) => o.date_publication && integre.has(o.id as string)).map((o) => ({ datePublication: String(o.date_publication).slice(0, 10) as DateIso, dateIntegre: integre.get(o.id as string) as DateIso }));
  const delai = of.error || ca.error ? null : delaiMoyen(pourvues);
  const m = (code: string) => MESURES_EFFECTIFS.find((x) => x.code === code)!.calcul(actifs);
  const nous = {
    anciennete_moyenne: actifs.length >= 5 ? m("anciennete_moyenne") : null, salaire_moyen: actifs.length >= 5 ? m("salaire_moyen") : null, turnover: evolutionEffectifs(personnes, ctx.dateRef).turnoverPct, // D-357 : même formule que l'onglet Effectifs (départs 12 mois / effectif moyen, au moins 5 départs)
    delai_embauche: delai && delai.offres >= SEUIL_RAPPORT ? delai.jours : null,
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

/** D-359, D-486 : rapports enregistrés visibles par la personne (lecture tolérante sans les migrations 42 et 60). RH_ADMIN en vue RH seulement.
 *  Diffusion : « moi » = créateur seul ; « equipe » = créateur de même responsable que moi ; « tous » = tout le service RH. */
export async function listerRapportsEnregistres(ctx: CtxRec): Promise<RapportEnregistre[]> {
  if (!ctx.estRh) return [];
  const a = admin();
  let r = await a.from("rapports_pa_enregistres").select("id, nom, jeu, dimension, mesure, mesures, calculs, diffusion, cree_par").order("cree_le", { ascending: false }).limit(100);
  const complet = !r.error;
  if (r.error) r = await a.from("rapports_pa_enregistres").select("id, nom, jeu, dimension, mesure, cree_par").order("cree_le", { ascending: false }).limit(100) as typeof r;
  if (r.error) return [];
  const rows = (r.data ?? []) as unknown as Record<string, unknown>[];
  const cree = [...new Set(rows.map((x) => x.cree_par).filter((x): x is number => typeof x === "number"))];
  const mgr = new Map<number, number | null>();
  if (complet && rows.some((x) => x.diffusion === "equipe")) {
    const m = await a.from("collaborateurs").select("id_collaborateur, id_manager").in("id_collaborateur", [...new Set([...cree, ctx.moi.id])]);
    for (const x of m.data ?? []) mgr.set(x.id_collaborateur as number, (x.id_manager as number | null) ?? null);
  }
  const monManager = mgr.get(ctx.moi.id) ?? null;
  return rows
    .filter((x) => {
      const d = (x.diffusion as string | undefined) ?? "tous";
      if (d === "tous") return true;
      if (x.cree_par === ctx.moi.id) return true;
      return d === "equipe" && monManager !== null && typeof x.cree_par === "number" && mgr.get(x.cree_par) === monManager;
    })
    .map((x) => ({
      id: String(x.id), nom: String(x.nom), jeu: x.jeu === "recrutement" ? "recrutement" : "effectifs", dimension: String(x.dimension), mesure: String(x.mesure),
      mesures: Array.isArray(x.mesures) ? (x.mesures as string[]) : undefined, calculs: Array.isArray(x.calculs) ? (x.calculs as RapportEnregistre["calculs"]) : undefined,
      diffusion: x.diffusion === "moi" || x.diffusion === "equipe" ? x.diffusion : "tous", mien: x.cree_par === ctx.moi.id || x.cree_par == null,
    }));
}
export async function enregistrerRapport(ctx: CtxRec, brut: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "rapport_enregistre", null, null); return refuse; }
  const v = validerRapportEnregistre(brut && typeof brut === "object" ? (brut as Record<string, unknown>) : {});
  if (!v.ok) return echec("REC_VALIDATION", { champs: v.champs, message: "Corrige les champs signalés." });
  const { error } = await admin().from("rapports_pa_enregistres").insert({ ...v.v, cree_par: ctx.moi.id });
  if (error) return echec("REC_VALIDATION", { message: "L'enregistrement n'est pas encore disponible : la mise à jour de la base (migration 42) n'est pas appliquée." });
  return { statut: "ok" };
}
/** D-486 (RG-PA-RAP-13) : enregistre un rapport sur mesure et sa diffusion. */
export async function enregistrerSurMesure(ctx: CtxRec, brut: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "rapport_enregistre", null, null); return refuse; }
  const v = validerSurMesure(brut && typeof brut === "object" ? (brut as Record<string, unknown>) : {});
  if (!v.ok) return echec("REC_VALIDATION", { champs: v.champs, message: "Corrige les champs signalés." });
  const d: DefinitionSurMesure = v.v;
  const { error } = await admin().from("rapports_pa_enregistres").insert({ nom: d.nom, jeu: d.jeu, dimension: d.dimension, mesure: d.mesures[0], mesures: d.mesures, calculs: d.calculs, diffusion: d.diffusion, cree_par: ctx.moi.id });
  if (error) return echec("REC_VALIDATION", { message: "L'enregistrement sur mesure n'est pas encore disponible : la mise à jour de la base (migration 60) n'est pas appliquée." });
  return { statut: "ok" };
}
/** Retrait : seule la personne qui a créé le rapport (ou un ancien rapport sans auteur) peut le retirer. */
export async function supprimerRapport(ctx: CtxRec, id: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "rapport_enregistre", null, null); return refuse; }
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) return echec("REC_VALIDATION", { message: "Rapport introuvable." });
  const { error } = await admin().from("rapports_pa_enregistres").delete().eq("id", id).or(`cree_par.eq.${ctx.moi.id},cree_par.is.null`);
  if (error) throw new Error("rapport");
  return { statut: "ok" };
}
