/**
 * Objectifs en cours d'année et historique des entretiens (RG-ENT-15, 17) : bloc de la fiche collaborateur, mise à jour, synthèse de ligne.
 * C1 : seuls l'évalué et l'évaluateur de l'entretien d'origine écrivent ; les autres managers de la ligne LISENT.
 * C3 : aucun potentiel ni case 9-box dans ces données.
 */
import { admin, echec, idOpaque, ligneDe, nomDe, organisation, refuse, rpc, tracerRefus, vueDeGestion, type CtxRec, type Echec, type Refus } from "./contexte";
import { droitEntretien } from "./entretien";
import { annuelsSignes, objectifsDes } from "./signes";
import {
  avancementMoyenPondere, evolution, LIBELLE_MODE, LIMITES_MESURE, LIBELLE_OBJECTIF, libelleNiveau, objectifAlerte, objectifDepasse, objectifEnRetard, pourcentAvancement, STATUTS_OBJECTIF, validerAvancement, type AvancementSaisi, type Evolution, type ModeMesure, type SensMesure, type StatutObjectif,
} from "./regles";

export interface HistoriqueMaj { date: string; auteur: string; ancien: string; nouveau: string; commentaire: string | null }
export interface EtapeSuivi { rang: number; intitule: string; faite: boolean }
export interface PropositionSuivi { realise: number | null; etapesFaites: number[]; pct: number | null; commentaire: string | null; le: string; auteur: string }
export interface HistoriqueAvancement { date: string; auteur: string; action: string; ancien: number; nouveau: number; motif: string | null }
export interface ObjectifSuivi {
  id: string; intitule: string; indicateur: string | null; echeance: string | null; poids: number; statut: StatutObjectif; statutLibelle: string;
  commentaire: string | null; majLe: string | null; enRetard: boolean; historique: HistoriqueMaj[];
  /** E-02a (RG-ENT-40, 41) : mesure, % VALIDÉ, étapes, proposition en attente. `repereRh` : jamais vrai pour la personne évaluée (RG-ENT-43). */
  mesure: { mode: ModeMesure; modeLibelle: string; cible: number | null; unite: string | null; sens: SensMesure; depart: number | null; realise: number | null; pct: number; depasse: boolean; commentaire: string | null };
  etapes: EtapeSuivi[]; proposition: PropositionSuivi | null; repereRh: boolean; historiqueAvancement: HistoriqueAvancement[];
}
export interface LigneHistorique { entretienId: string; campagne: string; signeLe: string; evaluation: string | null; evolution: Evolution }
export interface BlocEntretiensFiche {
  objectifs: { entretienId: string; campagne: string; signeLe: string; liste: ObjectifSuivi[]; peutMettreAJour: boolean; role: "evalue" | "evaluateur" | "lecture" } | null;
  historique: LigneHistorique[];
}

/** La personne peut-elle consulter la fiche d'entretiens de `collabId` ? Soi-même ; RH (vue RH) ; manager (vue manager) pour sa ligne. */
export async function peutVoirFiche(ctx: CtxRec, collabId: number): Promise<boolean> {
  if (ctx.moi.id === collabId) return true;
  if (ctx.estRh) return true;
  if (ctx.vue === "manager" && vueDeGestion(ctx)) return ligneDe(await organisation(), ctx.moi.id, ctx.dateRef).has(collabId);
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
  const estEvaluateur = ctx.moi.id === dernier.idEvaluateur && vueDeGestion(ctx);
  const peut = (ctx.moi.id === dernier.idEvalue) || estEvaluateur;
  const role = ctx.moi.id === dernier.idEvalue ? "evalue" : estEvaluateur ? "evaluateur" : "lecture";
  const voitRepere = estEvaluateur || ctx.estRh;
  const av = await avancementDes(lignes.map((l) => l.id), o);
  return {
    historique,
    objectifs: {
      entretienId: dernier.id, campagne: dernier.campagne, signeLe: dernier.signeLe, peutMettreAJour: peut, role,
      liste: lignes.map((l) => ({
        id: l.id, intitule: l.intitule, indicateur: l.indicateur, echeance: l.echeance, poids: l.poids, statut: l.statut, statutLibelle: LIBELLE_OBJECTIF[l.statut],
        commentaire: l.commentaire, majLe: l.majLe, enRetard: objectifEnRetard(l, ctx.dateRef), historique: hist.get(l.id) ?? [],
        mesure: { mode: l.mesure.mode, modeLibelle: LIBELLE_MODE[l.mesure.mode], cible: l.mesure.cible, unite: l.mesure.unite, sens: l.mesure.sens, depart: l.mesure.depart, realise: l.mesure.realise, pct: l.mesure.pct, depasse: objectifDepasse(l.mesure.mode, l.mesure.pct), commentaire: l.mesure.commentaireAvancement },
        etapes: av.etapes.get(l.id) ?? [], proposition: av.propositions.get(l.id) ?? null,
        repereRh: voitRepere && objectifDepasse(l.mesure.mode, l.mesure.pct), historiqueAvancement: av.historique.get(l.id) ?? [],
      })),
    },
  };
}

/** Étapes, propositions en attente et historique d'avancement (E-02a). Tables absentes (migration pas encore appliquée) : listes vides. */
async function avancementDes(ids: string[], o: Awaited<ReturnType<typeof organisation>>) {
  const etapes = new Map<string, EtapeSuivi[]>(); const propositions = new Map<string, PropositionSuivi>(); const historique = new Map<string, HistoriqueAvancement[]>();
  if (!ids.length) return { etapes, propositions, historique };
  const a = admin();
  const e = await a.from("objectif_etapes").select("objectif_id, rang, intitule, faite").in("objectif_id", ids).order("rang", { ascending: true }).limit(5000);
  if (e.error) return { etapes, propositions, historique };
  for (const x of e.data ?? []) etapes.set(x.objectif_id, [...(etapes.get(x.objectif_id) ?? []), { rang: x.rang, intitule: x.intitule, faite: x.faite }]);
  const p = await a.from("objectif_propositions").select("objectif_id, auteur_id, propose_le, realise, etapes_faites, commentaire").in("objectif_id", ids).limit(5000);
  let modes = await a.from("entretien_objectifs").select("id, mode_mesure, cible, sens, depart").in("id", ids).limit(5000);
  if (modes.error) modes = (await a.from("entretien_objectifs").select("id, mode_mesure, cible").in("id", ids).limit(5000)) as typeof modes;
  const mode = new Map((modes.data ?? []).map((m) => [m.id as string, m]));
  for (const x of p.data ?? []) {
    const m = mode.get(x.objectif_id); const nb = etapes.get(x.objectif_id)?.length ?? 0;
    const realise = x.realise === null ? null : Number(x.realise);
    propositions.set(x.objectif_id, {
      realise, etapesFaites: (x.etapes_faites as number[] | null) ?? [], commentaire: x.commentaire, le: x.propose_le, auteur: nomDe(o, x.auteur_id),
      pct: m ? pourcentAvancement(m.mode_mesure as ModeMesure, { cible: m.cible === null ? null : Number(m.cible), sens: ((m as Record<string, unknown>).sens as SensMesure | undefined) ?? "augmenter", depart: (m as Record<string, unknown>).depart == null ? null : Number((m as Record<string, unknown>).depart), realise, faites: ((x.etapes_faites as number[] | null) ?? []).length, total: nb }) : null,
    });
  }
  const h = await a.from("historique_avancement").select("objectif_id, cree_le, auteur_libelle, action, ancien_pct, nouveau_pct, motif").in("objectif_id", ids).order("id", { ascending: true }).limit(5000);
  for (const x of h.data ?? []) historique.set(x.objectif_id, [...(historique.get(x.objectif_id) ?? []), { date: x.cree_le, auteur: x.auteur_libelle, action: x.action, ancien: x.ancien_pct, nouveau: x.nouveau_pct, motif: x.motif }]);
  return { etapes, propositions, historique };
}

export async function majObjectif(ctx: CtxRec, objectifId: unknown, statut: unknown, commentaire: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!idOpaque(objectifId)) { await tracerRefus(ctx, "objectif_maj", null); return refuse; }
  const ob = await admin().from("entretien_objectifs").select("id, entretien_id").eq("id", objectifId).maybeSingle();
  if (ob.error) throw new Error("objectif");
  if (!ob.data) { await tracerRefus(ctx, "objectif_maj", null); return refuse; }
  const d = await droitEntretien(ctx, ob.data.entretien_id, "objectif_maj");
  if (!d) return refuse;
  if (d.role === "lecture") { await tracerRefus(ctx, "objectif_maj", d.e.id); return refuse; }   // C1 : lecture seule pour les autres managers et le RH
  if (typeof statut !== "string" || !(STATUTS_OBJECTIF as readonly string[]).includes(statut)) return echec("ENT_STATUT_OBJECTIF");
  const texte = typeof commentaire === "string" ? commentaire.trim() : "";
  if (texte.length > 500) return echec("ENT_TEXTE_LONG");
  const r = await rpc("ent_maj_objectif", { p_objectif: objectifId, p_statut: statut, p_commentaire: texte || null, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

function lireAvancement(brut: unknown): AvancementSaisi {
  const x = (brut ?? {}) as Record<string, unknown>;
  const nb = (v: unknown) => (v === null || v === undefined || v === "" ? null : Number(v));
  return {
    realise: nb(x.realise), niveau: nb(x.niveau),
    etapesFaites: Array.isArray(x.etapesFaites) ? x.etapesFaites.map((n) => Number(n)) : [],
    commentaire: typeof x.commentaire === "string" ? x.commentaire.trim() : "",
  };
}

/** E-02a (RG-ENT-41) : l'ÉVALUÉ propose (en attente), l'ÉVALUATEUR enregistre directement. Les autres lisent seulement. Contrôles refaits en base. */
export async function majAvancement(ctx: CtxRec, objectifId: unknown, brut: unknown): Promise<{ statut: "ok"; enAttente: boolean } | Refus | Echec> {
  if (!idOpaque(objectifId)) { await tracerRefus(ctx, "avancement_maj", null); return refuse; }
  const ob = await admin().from("entretien_objectifs").select("id, entretien_id, mode_mesure").eq("id", objectifId).maybeSingle();
  if (ob.error) throw new Error("objectif");
  if (!ob.data) { await tracerRefus(ctx, "avancement_maj", null); return refuse; }
  const d = await droitEntretien(ctx, ob.data.entretien_id, "avancement_maj");
  if (!d) return refuse;
  if (d.role === "lecture") { await tracerRefus(ctx, "avancement_maj", d.e.id); return refuse; }
  const nbEtapes = (await admin().from("objectif_etapes").select("rang", { count: "exact", head: true }).eq("objectif_id", objectifId)).count ?? 0;
  const s = lireAvancement(brut);
  const c = validerAvancement(ob.data.mode_mesure as ModeMesure, nbEtapes, s);
  if (!c.ok) return echec(c.code);
  const r = await rpc("ent_avancement_enregistrer", {
    p_objectif: objectifId, p_auteur: ctx.moi.id, p_libelle: ctx.libelle,
    p_v: { realise: s.realise, etapes_faites: s.etapesFaites, niveau: s.niveau, commentaire: s.commentaire },
  });
  return r.ok ? { statut: "ok", enAttente: r.en_attente === true } : echec(r.code);
}

/** E-02a (RG-ENT-41) : l'ÉVALUATEUR seul valide ou refuse (motif obligatoire) une mise à jour en attente. */
export async function deciderAvancement(ctx: CtxRec, objectifId: unknown, decision: unknown, motif: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!idOpaque(objectifId)) { await tracerRefus(ctx, "avancement_decision", null); return refuse; }
  const ob = await admin().from("entretien_objectifs").select("id, entretien_id").eq("id", objectifId).maybeSingle();
  if (ob.error) throw new Error("objectif");
  if (!ob.data) { await tracerRefus(ctx, "avancement_decision", null); return refuse; }
  const d = await droitEntretien(ctx, ob.data.entretien_id, "avancement_decision");
  if (!d) return refuse;
  if (d.role !== "evaluateur") { await tracerRefus(ctx, "avancement_decision", d.e.id); return refuse; }
  if (decision !== "valide" && decision !== "refuse") return echec("ENT_AVANCEMENT_DECISION");
  const texte = typeof motif === "string" ? motif.trim() : "";
  if (texte.length > LIMITES_MESURE.commentaire) return echec("ENT_AVANCEMENT_MOTIF");
  const r = await rpc("ent_avancement_decider", { p_objectif: objectifId, p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_decision: decision, p_motif: texte || null });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

/** RG-ENT-104 : `propose` et `commentaire` ne sont renseignés que pour l'ÉVALUATEUR de l'entretien (les autres managers de la ligne voient sans valider). */
export interface EnAttenteEquipe { id: string; personne: string; personneId: number; intitule: string; evaluateurMoi: boolean; propose: number | null; commentaire: string | null }
export interface SyntheseObjectifs {
  parStatut: Record<StatutObjectif, number>; total: number; enRetard: { id: string; personne: string; personneId: number; intitule: string; echeance: string }[];
  /** E-02b (RG-ENT-42) : avancement moyen pondéré (null si aucun poids), alertes (échéance ≤ 30 jours et % < 50), mises à jour à valider, total en euros des objectifs chiffrés. */
  avancementMoyen: number | null; alertes: { id: string; personne: string; personneId: number; intitule: string; echeance: string; pct: number }[];
  enAttente: EnAttenteEquipe[]; euros: { cible: number; realise: number; nombre: number };
}

/** Synthèse des objectifs de la LIGNE du manager (D-006), lecture seule : nombre par statut et objectifs en retard. */
export async function syntheseObjectifs(ctx: CtxRec, perimetre: "ligne" | "moi" | "tous" = "ligne"): Promise<SyntheseObjectifs | null> {
  if (perimetre === "ligne" && !(ctx.vue === "manager" && vueDeGestion(ctx))) return null;
  if (perimetre === "tous" && !ctx.estRh) return null;   // toute l'entreprise : RH_ADMIN en vue RH seulement
  const o = await organisation();
  const cibles = perimetre === "moi" ? new Set([ctx.moi.id])
    : perimetre === "tous" ? new Set([...o.personnes.values()].filter((p) => p.dateEmbauche <= ctx.dateRef && (p.dateFin === null || p.dateFin >= ctx.dateRef)).map((p) => p.id))
    : ligneDe(o, ctx.moi.id, ctx.dateRef);
  const signes = await annuelsSignes();
  const derniers = [...cibles].map((id) => signes.get(id)?.[0]).filter((x): x is NonNullable<typeof x> => !!x);
  const obj = await objectifsDes(derniers.map((d) => d.id));
  const de = new Map(derniers.map((d) => [d.id, d.idEvalue]));
  const synthese: SyntheseObjectifs = {
    parStatut: { non_demarre: 0, en_cours: 0, atteint: 0, non_atteint: 0 }, total: obj.length, enRetard: [],
    avancementMoyen: avancementMoyenPondere(obj.map((x) => ({ pct: x.mesure.pct, poids: x.poids }))), alertes: [], enAttente: [], euros: { cible: 0, realise: 0, nombre: 0 },
  };
  // Mises à jour en attente (table absente avant la migration E-02a : liste vide) et évaluateur de chaque entretien, pour dire qui peut valider
  const attente = obj.length ? await admin().from("objectif_propositions").select("objectif_id").in("objectif_id", obj.map((x) => x.id)).limit(5000) : { data: [], error: null };
  const ents = obj.length ? await admin().from("entretiens").select("id, id_evaluateur").in("id", [...new Set(obj.map((x) => x.entretienId))]).limit(5000) : { data: [], error: null };
  const enAttente = new Set(attente.error ? [] : (attente.data ?? []).map((x) => x.objectif_id as string));
  const evaluateur = new Map((ents.error ? [] : (ents.data ?? [])).map((x) => [x.id as string, x.id_evaluateur as number]));
  // RG-ENT-104 : valeur et commentaire proposés, lus seulement pour les objectifs que cette personne évalue
  const propositions = enAttente.size ? (await avancementDes([...enAttente].filter((id) => { const x = obj.find((y) => y.id === id); return x && evaluateur.get(x.entretienId) === ctx.moi.id; }), o)).propositions : new Map<string, PropositionSuivi>();
  for (const x of obj) {
    synthese.parStatut[x.statut]++;
    if (x.mesure.mode === "chiffre" && x.mesure.unite === "€" && x.mesure.cible) { synthese.euros.cible += x.mesure.cible; synthese.euros.realise += x.mesure.realise ?? 0; synthese.euros.nombre++; }
    if (objectifAlerte({ echeance: x.echeance, pct: x.mesure.pct, statut: x.statut }, ctx.dateRef)) synthese.alertes.push({ id: x.id, personneId: de.get(x.entretienId)!, personne: nomDe(o, de.get(x.entretienId)), intitule: x.intitule, echeance: x.echeance!, pct: x.mesure.pct });
    if (enAttente.has(x.id)) synthese.enAttente.push({ id: x.id, personneId: de.get(x.entretienId)!, personne: nomDe(o, de.get(x.entretienId)), intitule: x.intitule, evaluateurMoi: evaluateur.get(x.entretienId) === ctx.moi.id, propose: propositions.get(x.id)?.pct ?? null, commentaire: propositions.get(x.id)?.commentaire ?? null });
    if (objectifEnRetard(x, ctx.dateRef)) synthese.enRetard.push({ id: x.id, personneId: de.get(x.entretienId)!, personne: nomDe(o, de.get(x.entretienId)), intitule: x.intitule, echeance: x.echeance! });
  }
  synthese.enRetard.sort((p, q) => p.echeance.localeCompare(q.echeance));
  synthese.alertes.sort((p, q) => p.echeance.localeCompare(q.echeance));
  return synthese;
}


/** RG-ENT-104 : mises à jour d'objectifs que la personne connectée doit valider ou refuser, une entrée par personne, sans aucun contenu (nom et nombre seulement). Vide hors vue manager. */
export async function misesAJourAValider(ctx: CtxRec): Promise<{ personneId: number; personne: string; nombre: number }[]> {
  const syn = await syntheseObjectifs(ctx);
  if (!syn) return [];
  const par = new Map<number, { personneId: number; personne: string; nombre: number }>();
  for (const x of syn.enAttente) if (x.evaluateurMoi) { const c = par.get(x.personneId) ?? { personneId: x.personneId, personne: x.personne, nombre: 0 }; c.nombre++; par.set(x.personneId, c); }
  return [...par.values()].sort((p, q) => p.personne.localeCompare(q.personne));
}
