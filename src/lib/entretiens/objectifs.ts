/**
 * Objectifs en cours d'année et historique des entretiens (RG-ENT-15, 17) : bloc de la fiche collaborateur, mise à jour, synthèse de ligne.
 * RG-ENT-30 point 2 (D-130, CDC §8.4 « MANAGER et COLLABORATEUR peuvent mettre à jour ») : écrivent l'évalué, l'évaluateur d'origine
 * et le manager dont l'évalué est dans l'ÉQUIPE (vue manager) ; le RH_ADMIN lit.
 * C3 : aucun potentiel ni case 9-box dans ces données.
 */
import { admin, echec, idOpaque, equipeDuManager, nomDe, organisation, refuse, rpc, tracerRefus, vueDeGestion, type CtxRec, type Echec, type Organisation, type Refus } from "./contexte";
import { droitEntretien } from "./entretien";
import { annuelsSignes, objectifsDes } from "./signes";
import {
  evolution, LIBELLE_OBJECTIF, libelleNiveau, objectifEnRetard, STATUTS_OBJECTIF, type Evolution, type StatutObjectif,
} from "./regles";

export interface HistoriqueMaj { date: string; auteur: string; ancien: string; nouveau: string; commentaire: string | null }
export interface ObjectifSuivi {
  id: string; intitule: string; indicateur: string | null; echeance: string | null; poids: number; statut: StatutObjectif; statutLibelle: string;
  commentaire: string | null; majLe: string | null; enRetard: boolean; historique: HistoriqueMaj[];
}
export interface LigneHistorique { entretienId: string; campagne: string; signeLe: string; evaluation: string | null; evolution: Evolution }
export interface BlocEntretiensFiche {
  objectifs: { entretienId: string; campagne: string; signeLe: string; liste: ObjectifSuivi[]; peutMettreAJour: boolean } | null;
  historique: LigneHistorique[];
}

/** La personne peut-elle consulter la fiche d'entretiens de `collabId` ? Soi-même ; RH (vue RH) ; manager (vue manager) pour son équipe (RG-ENT-30). */
export async function peutVoirFiche(ctx: CtxRec, collabId: number): Promise<boolean> {
  if (ctx.moi.id === collabId) return true;
  if (ctx.estRh) return true;
  if (ctx.vue === "manager" && vueDeGestion(ctx)) return equipeDuManager(await organisation(), ctx.moi.id, ctx.dateRef).has(collabId);
  return false;
}

export async function blocEntretiensFiche(ctx: CtxRec, collabId: number): Promise<BlocEntretiensFiche | null> {
  if (!Number.isInteger(collabId) || !(await peutVoirFiche(ctx, collabId))) return null;
  const o = await organisation();
  const signes = (await annuelsSignes()).get(collabId) ?? [];
  const trois = signes.slice(0, 3);
  const historique: LigneHistorique[] = trois.map((s, i) => ({
    entretienId: s.id, campagne: s.campagne, signeLe: s.signeLe, evaluation: libelleNiveau(s.evaluation),
    evolution: s.evaluation === null ? null : evolution(s.evaluation, trois[i + 1]?.evaluation ?? null),
  }));
  const dernier = signes[0];
  if (!dernier) return { objectifs: null, historique };
  const lignes = await objectifsDes([dernier.id]);
  const hist = new Map<string, HistoriqueMaj[]>();
  if (lignes.length) {
    const h = await admin().from("historique_objectifs").select("objectif_id, cree_le, auteur_libelle, ancien_statut, nouveau_statut, commentaire").in("objectif_id", lignes.map((l) => l.id)).order("id", { ascending: true }).limit(5000);
    if (h.error) throw new Error("historique");
    for (const x of h.data ?? []) hist.set(x.objectif_id, [...(hist.get(x.objectif_id) ?? []), { date: x.cree_le, auteur: x.auteur_libelle, ancien: LIBELLE_OBJECTIF[x.ancien_statut as StatutObjectif], nouveau: LIBELLE_OBJECTIF[x.nouveau_statut as StatutObjectif], commentaire: x.commentaire }]);
  }
  const peut = (ctx.moi.id === dernier.idEvalue) || (ctx.moi.id === dernier.idEvaluateur && vueDeGestion(ctx)) || managerDeLEquipe(ctx, o, dernier.idEvalue);
  return {
    historique,
    objectifs: {
      entretienId: dernier.id, campagne: dernier.campagne, signeLe: dernier.signeLe, peutMettreAJour: peut,
      liste: lignes.map((l) => ({
        id: l.id, intitule: l.intitule, indicateur: l.indicateur, echeance: l.echeance, poids: l.poids, statut: l.statut, statutLibelle: LIBELLE_OBJECTIF[l.statut],
        commentaire: l.commentaire, majLe: l.majLe, enRetard: objectifEnRetard(l, ctx.dateRef), historique: hist.get(l.id) ?? [],
      })),
    },
  };
}

/** RG-ENT-30 point 2 : le manager (vue manager) dont la personne est dans l'équipe (RG-GTA-142) met à jour ses objectifs. */
const managerDeLEquipe = (ctx: CtxRec, o: Organisation, idEvalue: number) =>
  ctx.vue === "manager" && vueDeGestion(ctx) && equipeDuManager(o, ctx.moi.id, ctx.dateRef).has(idEvalue);

export async function majObjectif(ctx: CtxRec, objectifId: unknown, statut: unknown, commentaire: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!idOpaque(objectifId)) { await tracerRefus(ctx, "objectif_maj", null); return refuse; }
  const ob = await admin().from("entretien_objectifs").select("id, entretien_id").eq("id", objectifId).maybeSingle();
  if (ob.error) throw new Error("objectif");
  if (!ob.data) { await tracerRefus(ctx, "objectif_maj", null); return refuse; }
  const d = await droitEntretien(ctx, ob.data.entretien_id, "objectif_maj");
  if (!d) return refuse;
  const parManagerEquipe = d.role === "lecture" && managerDeLEquipe(ctx, await organisation(), d.e.id_evalue);
  if (d.role === "lecture" && !parManagerEquipe) { await tracerRefus(ctx, "objectif_maj", d.e.id); return refuse; }   // lecture seule pour le RH et hors équipe
  if (typeof statut !== "string" || !(STATUTS_OBJECTIF as readonly string[]).includes(statut)) return echec("ENT_STATUT_OBJECTIF");
  const texte = typeof commentaire === "string" ? commentaire.trim() : "";
  if (texte.length > 500) return echec("ENT_TEXTE_LONG");
  // p_manager_equipe : droit calculé ICI (équipe recalculée), la base l'accepte en plus de l'évalué et de l'évaluateur (RG-ENT-30)
  const r = await rpc("ent_maj_objectif", { p_objectif: objectifId, p_statut: statut, p_commentaire: texte || null, p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_manager_equipe: parManagerEquipe });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

export interface SyntheseObjectifs {
  parStatut: Record<StatutObjectif, number>; total: number; enRetard: { id: string; personne: string; personneId: number; intitule: string; echeance: string }[];
}

/** Synthèse des objectifs de l'ÉQUIPE du manager (RG-ENT-30), lecture seule : nombre par statut et objectifs en retard. */
export async function syntheseObjectifs(ctx: CtxRec, perimetre: "ligne" | "moi" | "tous" = "ligne"): Promise<SyntheseObjectifs | null> {
  if (perimetre === "ligne" && !(ctx.vue === "manager" && vueDeGestion(ctx))) return null;
  if (perimetre === "tous" && !ctx.estRh) return null;   // toute l'entreprise : RH_ADMIN en vue RH seulement
  const o = await organisation();
  const cibles = perimetre === "moi" ? new Set([ctx.moi.id])
    : perimetre === "tous" ? new Set([...o.personnes.values()].filter((p) => p.dateEmbauche <= ctx.dateRef && (p.dateFin === null || p.dateFin >= ctx.dateRef)).map((p) => p.id))
    : equipeDuManager(o, ctx.moi.id, ctx.dateRef);
  const signes = await annuelsSignes();
  const derniers = [...cibles].map((id) => signes.get(id)?.[0]).filter((x): x is NonNullable<typeof x> => !!x);
  const obj = await objectifsDes(derniers.map((d) => d.id));
  const de = new Map(derniers.map((d) => [d.id, d.idEvalue]));
  const synthese: SyntheseObjectifs = { parStatut: { non_demarre: 0, en_cours: 0, atteint: 0, non_atteint: 0 }, total: obj.length, enRetard: [] };
  for (const x of obj) {
    synthese.parStatut[x.statut]++;
    if (objectifEnRetard(x, ctx.dateRef)) synthese.enRetard.push({ id: x.id, personneId: de.get(x.entretienId)!, personne: nomDe(o, de.get(x.entretienId)), intitule: x.intitule, echeance: x.echeance! });
  }
  synthese.enRetard.sort((p, q) => p.echeance.localeCompare(q.echeance));
  return synthese;
}
