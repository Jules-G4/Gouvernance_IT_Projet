/**
 * Entretien (RG-ENT-05 à 10, 13) : lecture masquée selon le rôle dans l'entretien, écriture réservée à l'évaluateur (ses sections)
 * et à la personne évaluée (les siennes). Le rôle est RECALCULÉ ici depuis la base (jamais depuis le navigateur) ; la vue active
 * plafonne les droits (RG-GTA-98). Le potentiel et la case 9-box n'apparaissent JAMAIS ici (C3).
 */
import { ecartVersPoste } from "./ecart-competences";
import { admin, echec, idOpaque, ligneDe, nomDe, organisation, refuse, rpc, synchroniser, tracerRefus, vueDeGestion, type CtxRec, type Echec, type Organisation, type Refus } from "./contexte";
import { familleDe } from "./familles";
import { dispositifPar, SUIVIS } from "./dispositifs";
import { statutPlanification, type CreneauVue, type Planification } from "./creneaux";
import { annuelsSignes, objectifsDes } from "./signes";
import { avisPourEvaluateur } from "./avis";
import type { AvisEvaluateur } from "./avis-libelles";
import { objectifsAReprendre as reprenables } from "./reprise-objectifs";
import {
  estRetardataire, joursSansAction, LIBELLE_OBJECTIF, QUESTIONS_PREPARATION, LIBELLE_STATUT, prochaineEtape, LIBELLE_TYPE, libelleNiveau, LIMITES, validerMesure, validerSouhaits, type MesureSaisie, type ModeMesure, type SensMesure, type SouhaitsStructures, type StatutEntretien, type StatutObjectif, type TypeCampagne,
} from "./regles";

/** Postes proposés pour le souhait « poste visé » : les intitulés de poste de l'entreprise, sans doublon (RG-ENT-39). */
export const postesDe = (o: Organisation): string[] => [...new Set([...o.identites.values()].map((i) => i.poste).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"));

export type RoleEntretien = "evalue" | "evaluateur" | "lecture";

export interface LigneEntretien {
  id: string; campagne_id: string; id_evalue: number; id_evaluateur: number; statut: StatutEntretien; modifie_le?: string | null;
  bilan_evaluateur: string | null; bilan_evalue: string | null; souhait_mobilite: string | null; souhait_formation: string | null; souhait_evolution: string | null;
  actions_formation: string | null; evaluation_globale: number | null; commentaire_evalue: string | null; accord_evalue: string | null;
  soumis_le: string | null; vu_le: string | null; finalise_le: string | null; statut_avant_annulation?: string | null;
}
const COLONNES = "id, campagne_id, id_evalue, id_evaluateur, statut, modifie_le, bilan_evaluateur, bilan_evalue, souhait_mobilite, souhait_formation, souhait_evolution, actions_formation, evaluation_globale, commentaire_evalue, accord_evalue, soumis_le, vu_le, finalise_le, statut_avant_annulation";

/** Message du refus RG-ENT-28 : dit où trouver son propre entretien. Même refus neutre pour tout autre cas (rien n'est révélé sur l'existence d'un entretien). */
export const MESSAGE_PROPRE_ENTRETIEN = "Ton propre entretien se consulte en vue Collaborateur. Change de vue avec le sélecteur en haut à gauche.";
async function refusPour(ctx: CtxRec, id: unknown): Promise<Refus> {
  if (vueDeGestion(ctx) && idOpaque(id)) {
    const r = await admin().from("entretiens").select("id_evalue").eq("id", id).maybeSingle();
    if (!r.error && r.data && r.data.id_evalue === ctx.moi.id) return { statut: "refuse", message: MESSAGE_PROPRE_ENTRETIEN };
  }
  return refuse;
}

export interface DroitEntretien { role: RoleEntretien; e: LigneEntretien; type: TypeCampagne; campagne: { id: string; nom: string; date_debut: string; date_cloture: string } }

/**
 * Droit sur UN entretien, relu en base à chaque appel :
 *  - la personne évaluée voit le sien EN VUE COLLABORATEUR seulement (RG-ENT-28) ; l'évaluateur agit en vue RH ou manager seulement ;
 *  - le RH_ADMIN (vue RH) lit tout ; le MANAGER (vue manager) lit les entretiens de sa ligne hiérarchique actuelle (D-006), sans écrire.
 * Sinon : refus neutre et tracé (même réponse pour « n'existe pas » et « interdit »).
 */
export async function droitEntretien(ctx: CtxRec, id: unknown, action: string, org?: Organisation): Promise<DroitEntretien | null> {
  if (!idOpaque(id)) { await tracerRefus(ctx, action, null); return null; }
  const a = admin();
  const r = await a.from("entretiens").select(COLONNES).eq("id", id).maybeSingle();
  if (r.error) throw new Error("entretien");
  const e = r.data as LigneEntretien | null;
  if (!e) { await tracerRefus(ctx, action, null); return null; }
  const c = await a.from("campagnes_entretien").select("id, nom, type_campagne, date_debut, date_cloture").eq("id", e.campagne_id).maybeSingle();
  if (c.error || !c.data) throw new Error("campagne");
  const base = { e, type: c.data.type_campagne as TypeCampagne, campagne: { id: c.data.id, nom: c.data.nom, date_debut: c.data.date_debut, date_cloture: c.data.date_cloture } };
  const moi = ctx.moi.id;
  // RG-ENT-28 : son propre entretien ne se voit ni ne s'écrit qu'en vue Collaborateur (la vue active plafonne les droits, RG-GTA-98)
  if (e.id_evalue === moi && vueDeGestion(ctx)) { await tracerRefus(ctx, `${action}:propre_vue_gestion`, e.id); return null; }
  if (e.id_evalue === moi && e.statut !== "non_realise_depart") return { role: "evalue", ...base };
  if (e.id_evaluateur === moi && vueDeGestion(ctx) && e.statut !== "non_realise_depart") return { role: "evaluateur", ...base };
  if (ctx.estRh) return { role: "lecture", ...base };
  if (ctx.vue === "manager" && vueDeGestion(ctx) && e.statut !== "non_realise_depart") {
    const o = org ?? (await organisation());
    if (ligneDe(o, moi, ctx.dateRef).has(e.id_evalue)) return { role: "lecture", ...base };
  }
  await tracerRefus(ctx, action, e.id);
  return null;
}

/** `origine` (RG-ENT-36) : « poste » = compétence du modèle de la famille ; « personne » = compétence du CSV ; null si aucun modèle n'est rattaché (ancienne campagne). */
export interface CompetenceVue { rang: number; competence: string; note: number | null; commentaire: string | null; origine: "poste" | "personne" | null }
/** Compétences du modèle utilisé pour la famille de la personne (minuscules) ; null si la campagne n'a pas de modèle (ou migration E-01a non appliquée). */
async function competencesDuPoste(a: ReturnType<typeof admin>, campagneId: string, famille: string): Promise<Set<string> | null> {
  const m = await a.from("campagne_modeles").select("modele_id").eq("campagne_id", campagneId).eq("famille", famille).maybeSingle();
  if (m.error) return null;
  let modeleId = m.data?.modele_id as string | undefined;
  if (!modeleId) {
    // Campagne lancée avant les modèles : repère d'affichage seulement = le modèle annuel actif de la famille (rien n'est ajouté à l'entretien)
    const f = await a.from("modeles_formulaire").select("id").eq("famille", famille).eq("type_campagne", "annuel").eq("actif", true).order("nom", { ascending: true }).limit(1);
    modeleId = (f.data ?? [])[0]?.id as string | undefined;
  }
  if (!modeleId) return null;
  const c = await a.from("modele_competences").select("libelle").eq("modele_id", modeleId).limit(20);
  if (c.error) return null;
  return new Set((c.data ?? []).map((x) => String(x.libelle).trim().toLowerCase()));
}
/** Objectif type proposé par le modèle ; `mode`/`unite`/`sens` = mesure suggérée (RG-ENT-46), la cible reste saisie par le manager. */
export interface ObjectifTypeVue { intitule: string; indicateur: string; mode?: "chiffre"; unite?: string; sens?: SensMesure }
export interface MesureVue { mode: ModeMesure; cible: number | null; unite: string | null; etapes: string[]; sens: SensMesure; depart: number | null }
export interface ObjectifVue { id: string; rang: number; intitule: string; indicateur: string | null; echeance: string | null; poids: number; statut: StatutObjectif; commentaire: string | null; majLe: string | null; mesure: MesureVue }
export interface EntretienVue {
  id: string; campagne: { nom: string; type: TypeCampagne; typeLibelle: string; dateDebut: string; dateCloture: string };
  evalue: { id: number; nom: string; poste: string }; evaluateur: { id: number; nom: string }; managerInactif: string | null;
  statut: StatutEntretien; statutLibelle: string; role: RoleEntretien; masque: boolean; enRetard: boolean;
  bilanEvaluateur: string | null; bilanEvalue: string | null; souhaitMobilite: string | null; souhaitFormation: string | null; souhaitEvolution: string | null;
  actionsFormation: string | null; evaluationGlobale: number | null; evaluationLibelle: string | null; commentaireEvalue: string | null; accordEvalue: string | null;
  competences: CompetenceVue[]; objectifs: ObjectifVue[];
  /** E-01a (RG-ENT-37) : objectifs types copiés du modèle, proposés à l'ÉVALUATEUR pendant la saisie seulement ; absent sinon. */
  objectifsTypes?: ObjectifTypeVue[];
  /** RG-ENT-97 : objectifs « En cours » ou « Non atteint » de l'annuel signé précédent, reprenables par l'ÉVALUATEUR pendant la saisie d'un annuel ; absent sinon. */
  objectifsAReprendre?: { campagne: string; liste: { intitule: string; indicateur: string; statutLibelle: string }[] };
  /** E-01b (RG-ENT-39) : souhaits structurés de la personne évaluée (null si pas encore saisis) et, pour elle seule en saisie, la liste des postes proposés. */
  souhaits?: SouhaitsStructures | null;
  /** E-07 (RG-ENT-67) : préparation du collaborateur par compétence (« à l'aise » / « à développer »), jamais une note ; annuel seulement. Absent si la migration n'est pas appliquée. */
  /** Q-ENT-12 : compétences du poste visé que la personne évaluée n'a pas (intitulés seulement), pour orienter les pistes. */
  ecartPoste?: string[];
  autoEval?: { rang: number; competence: string; ressenti: "a_laise" | "a_developper" | null; commentaire: string }[];
  postesProposes?: string[];
  /** E-01c (RG-ENT-58) : point d'étape de mi-année : objectifs de l'annuel SIGNÉ de la personne, avec leur avancement validé (lecture seule). Vide si aucun annuel signé. */
  objectifsAnnuel?: { intitule: string; echeance: string | null; poids: number; pct: number; mode: ModeMesure; cible: number | null; realise: number | null; unite: string | null }[];
  /** E-08 (RG-ENT-44) : kit de préparation (lecture), seulement tant que l'entretien est ouvert : dernier annuel signé, objectifs et %, souhaits, compétences du poste. Jamais de potentiel ni de 9-box. */
  kit?: { precedent: { campagne: string; signeLe: string; evaluation: string | null; souhaits: SouhaitsStructures | null } | null; objectifs: { intitule: string; pct: number; echeance: string | null }[]; competencesPoste: string[]; questions: readonly string[] };
  /** E-03 (RG-ENT-56) : pistes retenues (identifiant du catalogue et suivi) ; absent si la migration n'est pas appliquée. */
  pistes?: { piste: string; suivi: "a_lancer" | "en_cours" | "fait" }[];
  /** E-05 (RG-ENT-62) : créneaux proposés par l'évaluateur (un seul « choisi » = entretien planifié) ; absent si la migration 180 n'est pas appliquée. */
  creneaux?: CreneauVue[];
  /** E-05 (RG-ENT-71) : dernier motif de refus des créneaux, pour l'ÉVALUATEUR seulement. */
  motifRefus?: string;
  /** RG-ENT-103 : entretien rouvert par l'évaluateur (signal « reprise ») ; sert seulement au parcours affiché. */
  repris?: boolean;
  soumisLe: string | null; vuLe: string | null; finaliseLe: string | null;
  /** RG-ENT-93 : date de dernière modification, renvoyée telle quelle au serveur par l'enregistrement automatique (garde « modifié ailleurs »). */
  modifieLe?: string | null;
  /** RG-ENT-99 : avis demandé à une tierce personne ; lu par l'ÉVALUATEUR seulement (jamais la personne évaluée, jamais la RH hors évaluateur, jamais le PDF). */
  avis?: AvisEvaluateur;
  /** RG-ENT-90 : l'évaluateur peut reprendre la main (Soumis sans « Vu »). */
  droits: { reprendre: boolean; rappeler: boolean; editerEvaluateur: boolean; editerEvalue: boolean; commenter: boolean; soumettre: boolean; vu: boolean; finaliser: boolean; pdf: boolean; demanderAvis?: boolean };
}

export async function creneauxDe(entretienId: string): Promise<CreneauVue[] | undefined> {
  const r = await admin().from("entretien_creneaux").select("jour, heure, duree_min, statut, reprogramme").eq("entretien_id", entretienId).order("jour", { ascending: true }).order("heure", { ascending: true }).limit(40);
  if (r.error) return undefined;                                  // migration 180 pas encore appliquée : fonctionnalité masquée
  return (r.data ?? []).map((x) => ({ jour: x.jour as string, heure: x.heure as string, dureeMin: x.duree_min as number, statut: x.statut as "propose" | "choisi" | "refuse", reprogramme: x.reprogramme === true }));
}

/** Dernier motif de refus des créneaux (RG-ENT-71) : lu par l'ÉVALUATEUR seulement ; jamais renvoyé à la RH ni au manager de la ligne. */
export async function motifRefusDe(entretienId: string): Promise<string | null> {
  const r = await admin().from("entretien_creneaux_refus").select("motif").eq("entretien_id", entretienId).order("refuse_le", { ascending: false }).limit(1).maybeSingle();
  return r.error ? null : ((r.data?.motif as string | null) ?? null);
}

/** RG-ENT-103 : l'entretien a-t-il été rouvert ? (signal « reprise », jamais le motif ni le commentaire). */
async function repriseDe(entretienId: string): Promise<boolean> {
  const r = await admin().from("entretien_signaux").select("id").eq("entretien_id", entretienId).eq("type", "reprise").limit(1);
  return !r.error && (r.data?.length ?? 0) > 0;
}

export async function ficheEntretien(ctx: CtxRec, id: unknown): Promise<{ statut: "ok"; entretien: EntretienVue } | Refus> {
  const o = await organisation();
  const d = await droitEntretien(ctx, id, "entretien_lecture", o);
  if (!d) return await refusPour(ctx, id);
  const { e, role, type } = d;
  const a = admin();
  // RG-ENT-06 : avant « Soumis », seulement SES sections ; un entretien annulé avant « Soumis » garde ce masque (RG-ENT-22 : rien de plus n'est révélé)
  const avant = e.statut === "annule" ? e.statut_avant_annulation : e.statut;
  const masque = role === "evalue" && (avant === "brouillon" || avant === "en_cours");
  let competences: CompetenceVue[] = [];
  let objectifs: ObjectifVue[] = [];
  if (!masque && type === "annuel") {
    const c = await a.from("entretien_competences").select("rang, competence, note, commentaire").eq("entretien_id", e.id).order("rang", { ascending: true }).limit(50);
    const base = "id, rang, intitule, indicateur, echeance, poids, statut_suivi, commentaire_suivi, maj_le";
    let ob = await a.from("entretien_objectifs").select(`${base}, mode_mesure, cible, unite, sens, depart`).eq("entretien_id", e.id).order("rang", { ascending: true }).limit(20);
    // Migration « objectifs à réduire » pas encore appliquée : tout est « à atteindre »
    if (ob.error) ob = (await a.from("entretien_objectifs").select(`${base}, mode_mesure, cible, unite`).eq("entretien_id", e.id).order("rang", { ascending: true }).limit(20)) as typeof ob;
    // Migration E-02a pas encore appliquée : objectifs qualitatifs, sans étapes
    if (ob.error) ob = (await a.from("entretien_objectifs").select(base).eq("entretien_id", e.id).order("rang", { ascending: true }).limit(20)) as typeof ob;
    if (c.error || ob.error) throw new Error("contenu");
    const et = new Map<string, string[]>();
    if ((ob.data ?? []).some((x: Record<string, unknown>) => x.mode_mesure === "etapes")) {
      const er = await a.from("objectif_etapes").select("objectif_id, rang, intitule").in("objectif_id", (ob.data ?? []).map((x: Record<string, unknown>) => x.id as string)).order("rang", { ascending: true }).limit(200);
      for (const x of er.data ?? []) et.set(x.objectif_id, [...(et.get(x.objectif_id) ?? []), x.intitule]);
    }
    const duPoste = await competencesDuPoste(a, e.campagne_id, familleDe((await organisation()).identites.get(e.id_evalue)?.service ?? ""));
    competences = (c.data ?? []).map((x) => ({ rang: x.rang, competence: x.competence, note: x.note, commentaire: x.commentaire, origine: duPoste ? (duPoste.has(String(x.competence).trim().toLowerCase()) ? "poste" : "personne") : null }));
    objectifs = (ob.data ?? []).map((x: Record<string, unknown>) => ({
      id: x.id as string, rang: x.rang as number, intitule: x.intitule as string, indicateur: x.indicateur as string | null, echeance: x.echeance as string | null, poids: x.poids as number,
      statut: x.statut_suivi as StatutObjectif, commentaire: x.commentaire_suivi as string | null, majLe: x.maj_le as string | null,
      mesure: { mode: ((x.mode_mesure as ModeMesure | undefined) ?? "qualitatif"), cible: x.cible === null || x.cible === undefined ? null : Number(x.cible), unite: (x.unite as string | null | undefined) ?? null, etapes: et.get(x.id as string) ?? [], sens: (x.sens as SensMesure | undefined) ?? "augmenter", depart: x.depart === null || x.depart === undefined ? null : Number(x.depart) },
    }));
  }
  let objectifsAnnuel: NonNullable<EntretienVue["objectifsAnnuel"]> | undefined;
  if (type === "mi_annee" && !masque) {
    const dernier = (await annuelsSignes()).get(e.id_evalue)?.[0];
    objectifsAnnuel = dernier ? (await objectifsDes([dernier.id])).map((x) => ({ intitule: x.intitule, echeance: x.echeance, poids: x.poids, pct: x.mesure.pct, mode: x.mesure.mode, cible: x.mesure.cible, realise: x.mesure.realise, unite: x.mesure.unite })) : [];
  }
  const ouvert = e.statut === "brouillon" || e.statut === "en_cours";
  let kit: EntretienVue["kit"];
  if (ouvert && (role === "evalue" || role === "evaluateur") && type !== "parcours") {
    const dernier = (await annuelsSignes()).get(e.id_evalue)?.find((x) => x.id !== e.id);
    let precedent: NonNullable<EntretienVue["kit"]>["precedent"] = null;
    let objPrec: NonNullable<EntretienVue["kit"]>["objectifs"] = [];
    if (dernier) {
      const sp = await a.from("entretien_souhaits").select("type_souhait, horizon, poste_vise, competences, commentaire").eq("entretien_id", dernier.id).maybeSingle();
      precedent = { campagne: dernier.campagne, signeLe: dernier.signeLe, evaluation: libelleNiveau(dernier.evaluation), souhaits: !sp.error && sp.data ? { type: sp.data.type_souhait, horizon: sp.data.horizon, poste: sp.data.poste_vise ?? "", competences: sp.data.competences ?? "", commentaire: sp.data.commentaire ?? "" } : null };
      objPrec = (await objectifsDes([dernier.id])).map((x) => ({ intitule: x.intitule, pct: x.mesure.pct, echeance: x.echeance }));
    }
    const duPosteKit = await competencesDuPoste(a, e.campagne_id, familleDe(o.identites.get(e.id_evalue)?.service ?? ""));
    kit = { precedent, objectifs: objPrec, competencesPoste: duPosteKit ? [...duPosteKit] : [], questions: QUESTIONS_PREPARATION };
  }
  let objectifsTypes: ObjectifTypeVue[] | undefined;
  if (role === "evaluateur" && ouvert && type === "annuel") {
    const t = await a.from("entretien_objectifs_types").select("rang, intitule, indicateur").eq("entretien_id", e.id).order("rang", { ascending: true }).limit(20);
    // Migration des modèles pas encore appliquée : pas d'objectifs types, le reste du formulaire fonctionne comme avant
    if (!t.error) {
      objectifsTypes = (t.data ?? []).map((x) => ({ intitule: x.intitule as string, indicateur: (x.indicateur as string | null) ?? "" }));
      // RG-ENT-46 : mesure suggérée par le modèle de la famille (migration « objectifs à réduire » absente : pas de suggestion)
      const mid = await a.from("campagne_modeles").select("modele_id").eq("campagne_id", e.campagne_id).eq("famille", familleDe((await organisation()).identites.get(e.id_evalue)?.service ?? "")).maybeSingle();
      if (mid.data) {
        const mo = await a.from("modele_objectifs").select("intitule, mode_mesure, unite, sens").eq("modele_id", mid.data.modele_id).limit(12);
        if (!mo.error) {
          const par = new Map((mo.data ?? []).map((x) => [String(x.intitule).trim().toLowerCase(), x]));
          objectifsTypes = objectifsTypes.map((x) => {
            const m = par.get(x.intitule.trim().toLowerCase());
            return m && m.mode_mesure === "chiffre" ? { ...x, mode: "chiffre" as const, unite: m.unite as string, sens: m.sens === "reduire" ? "reduire" as const : "augmenter" as const } : x;
          });
        }
      }
    }
  }
  let objectifsAReprendre: EntretienVue["objectifsAReprendre"];
  if (role === "evaluateur" && ouvert && type === "annuel") {
    const prec = (await annuelsSignes()).get(e.id_evalue)?.find((x) => x.id !== e.id);
    if (prec) {
      const liste = objectifsAReprendre_(await objectifsDes([prec.id]));
      if (liste.length) objectifsAReprendre = { campagne: prec.campagne, liste };
    }
  }
  const eval_ = role === "evaluateur";
  const evalue = role === "evalue";
  let souhaits: SouhaitsStructures | null | undefined;
  const sx = await a.from("entretien_souhaits").select("type_souhait, horizon, poste_vise, competences, commentaire").eq("entretien_id", e.id).maybeSingle();
  // Migration des souhaits pas encore appliquée : pas de souhaits structurés, les champs libres existants restent seuls
  if (!sx.error) souhaits = sx.data ? { type: sx.data.type_souhait, horizon: sx.data.horizon, poste: sx.data.poste_vise ?? "", competences: sx.data.competences ?? "", commentaire: sx.data.commentaire ?? "" } : null;
  let ecartPoste: string[] | undefined;
  if (souhaits?.poste && d.role !== "lecture") { try { ecartPoste = await ecartVersPoste(e.id_evalue, souhaits.poste); } catch { ecartPoste = undefined; } }
  // E-07 (RG-ENT-67) : la personne évaluée voit et remplit sa préparation dès le brouillon ; l'évaluateur et la RH la lisent seulement quand l'entretien n'est plus un brouillon
  let autoEval: EntretienVue["autoEval"];
  if (type === "annuel" && (evalue || (avant !== "brouillon" && (eval_ || role === "lecture")))) {
    const noms = await a.from("entretien_competences").select("rang, competence").eq("entretien_id", e.id).order("rang", { ascending: true }).limit(50);
    const ae = await a.from("entretien_auto_eval").select("rang, ressenti, commentaire").eq("entretien_id", e.id).limit(50);
    if (!noms.error && !ae.error) {
      const par = new Map((ae.data ?? []).map((x) => [x.rang as number, x]));
      autoEval = (noms.data ?? []).map((n) => {
        const x = par.get(n.rang as number);
        return { rang: n.rang as number, competence: n.competence as string, ressenti: x ? (x.ressenti as "a_laise" | "a_developper") : null, commentaire: (x?.commentaire as string | null) ?? "" };
      });
    }
  }
  const px = await a.from("entretien_pistes").select("piste, suivi").eq("entretien_id", e.id).order("retenue_le", { ascending: true }).limit(20);
  const pistes = px.error ? undefined : (px.data ?? []).map((x) => ({ piste: x.piste as string, suivi: x.suivi as "a_lancer" | "en_cours" | "fait" }));
  const creneauxListe = d.role === "lecture" ? undefined : await creneauxDe(e.id);
  const motifRefus = d.role === "evaluateur" && creneauxListe?.some((x) => x.statut === "refuse") ? await motifRefusDe(e.id) : null;
  const repris = e.statut === "en_cours" && d.role !== "lecture" ? await repriseDe(e.id) : false;
  const postesProposes = souhaits !== undefined && evalue && e.vu_le === null && (ouvert || e.statut === "soumis") ? postesDe(o) : undefined;
  const m = o.personnes.get(e.id_evalue)?.idManager ?? null;
  const mp = m === null ? undefined : o.personnes.get(m);
  const managerInactif = mp && !(mp.dateEmbauche <= ctx.dateRef && (mp.dateFin === null || mp.dateFin >= ctx.dateRef)) ? nomDe(o, m) : null;
  const i = o.identites.get(e.id_evalue);
  const avis = eval_ ? await avisPourEvaluateur(e.id, o) : null;
  return {
    statut: "ok",
    entretien: {
      id: e.id, campagne: { nom: d.campagne.nom, type, typeLibelle: LIBELLE_TYPE[type], dateDebut: d.campagne.date_debut, dateCloture: d.campagne.date_cloture },
      evalue: { id: e.id_evalue, nom: nomDe(o, e.id_evalue), poste: i?.poste ?? "" }, evaluateur: { id: e.id_evaluateur, nom: nomDe(o, e.id_evaluateur) }, managerInactif,
      statut: e.statut, statutLibelle: LIBELLE_STATUT[e.statut], role, masque, enRetard: estRetardataire(e.statut, d.campagne.date_cloture, ctx.dateRef),
      bilanEvaluateur: masque ? null : e.bilan_evaluateur, bilanEvalue: e.bilan_evalue, souhaitMobilite: e.souhait_mobilite, souhaitFormation: e.souhait_formation,
      souhaitEvolution: e.souhait_evolution, actionsFormation: masque ? null : e.actions_formation, evaluationGlobale: masque ? null : e.evaluation_globale,
      evaluationLibelle: masque ? null : libelleNiveau(e.evaluation_globale), commentaireEvalue: e.commentaire_evalue, accordEvalue: e.accord_evalue,
      competences, objectifs, ...(avis ? { avis } : {}), ...(objectifsTypes ? { objectifsTypes } : {}), ...(objectifsAReprendre ? { objectifsAReprendre } : {}), ...(souhaits !== undefined ? { souhaits } : {}), ...(autoEval ? { autoEval } : {}), ...(ecartPoste && ecartPoste.length ? { ecartPoste } : {}), ...(postesProposes ? { postesProposes } : {}), ...(objectifsAnnuel ? { objectifsAnnuel } : {}), ...(kit ? { kit } : {}), ...(pistes ? { pistes } : {}), ...(creneauxListe ? { creneaux: creneauxListe } : {}), ...(motifRefus ? { motifRefus } : {}), ...(repris ? { repris } : {}), soumisLe: e.soumis_le, modifieLe: e.modifie_le ?? null, vuLe: e.vu_le, finaliseLe: e.finalise_le,
      droits: {
        reprendre: eval_ && e.statut === "soumis" && e.vu_le === null, rappeler: eval_ && e.statut === "soumis" && e.vu_le === null, editerEvaluateur: eval_ && ouvert, editerEvalue: evalue && e.vu_le === null && (ouvert || e.statut === "soumis"),
        commenter: evalue && e.statut === "soumis" && e.vu_le === null, soumettre: eval_ && e.statut === "en_cours",
        vu: evalue && e.statut === "soumis" && e.vu_le === null, finaliser: eval_ && e.statut === "soumis" && e.vu_le !== null, pdf: e.statut === "signe", demanderAvis: eval_ && ouvert && e.vu_le === null,
      },
    },
  };
}

// ---------------------------------------------------------------------------
// Écritures : le navigateur n'envoie que ses choix
// ---------------------------------------------------------------------------
const TEXTES_EVALUATEUR: Record<string, number> = { bilan_evaluateur: LIMITES.bilan, actions_formation: LIMITES.actions };
const TEXTES_EVALUE: Record<string, number> = {
  bilan_evalue: LIMITES.bilan, souhait_mobilite: LIMITES.souhait, souhait_formation: LIMITES.souhait, souhait_evolution: LIMITES.souhait, commentaire_evalue: LIMITES.commentaire,
};

/** Garde les seules clés connues, avec le bon type ; la base refuse ensuite toute clé hors de la section du rôle. */
export function nettoyerSaisie(brut: Record<string, unknown>): { v: Record<string, unknown>; champs: Record<string, string>; mesures: MesureSaisie[] | null } {
  const v: Record<string, unknown> = {};
  let mesures: MesureSaisie[] | null = null;
  const champs: Record<string, string> = {};
  for (const [k, max] of [...Object.entries(TEXTES_EVALUATEUR), ...Object.entries(TEXTES_EVALUE)]) {
    if (!(k in brut)) continue;
    const t = brut[k];
    if (t !== null && typeof t !== "string") { champs[k] = "Texte attendu."; continue; }
    if (typeof t === "string" && t.length > max) champs[k] = `Ton texte dépasse ${max} caractères (il en compte ${t.length}). Raccourcis-le.`;
    v[k] = t === "" ? null : t;
  }
  if ("accord_evalue" in brut) v.accord_evalue = brut.accord_evalue === "accord" || brut.accord_evalue === "desaccord" ? brut.accord_evalue : null;
  if ("evaluation_globale" in brut) {
    const g = brut.evaluation_globale;
    if (g === null || g === "") v.evaluation_globale = null;
    else if (Number.isInteger(Number(g))) v.evaluation_globale = Number(g);
    else champs.evaluation_globale = `La note doit être un nombre entier de 1 à 5 (tu as saisi « ${String(g).slice(0, 20)} »). Ta valeur précédente est conservée.`;
  }
  if (Array.isArray(brut.competences)) {
    v.competences = brut.competences.map((c) => {
      const x = (c ?? {}) as Record<string, unknown>;
      const vide = x.note === null || x.note === "" || x.note === undefined;
      const note = vide ? null : Number(x.note);
      if (!vide && !Number.isInteger(note)) champs[`competence_${String(x.rang)}`] = `La note doit être un nombre entier de 1 à 5 (tu as saisi « ${String(x.note).slice(0, 20)} »). Ta valeur précédente est conservée.`;
      return { rang: Number(x.rang), note, commentaire: typeof x.commentaire === "string" ? x.commentaire.slice(0, LIMITES.commentaireCompetence) : null };
    });
  } else if ("competences" in brut) v.competences = "invalide";
  if (Array.isArray(brut.objectifs)) {
    v.objectifs = brut.objectifs.map((o) => {
      const x = (o ?? {}) as Record<string, unknown>;
      const p = x.poids === "" || x.poids === null || x.poids === undefined ? 0 : Number(x.poids);
      return { intitule: typeof x.intitule === "string" ? x.intitule : "", indicateur: typeof x.indicateur === "string" ? x.indicateur : null, echeance: typeof x.echeance === "string" && x.echeance ? x.echeance : null, poids: Number.isFinite(p) ? p : -1 };
    });
    // E-02a (RG-ENT-40) : mode de mesure de chaque objectif, contrôlé avant toute écriture (même rang que ci-dessus)
    mesures = brut.objectifs.map((o, i) => {
      const x = (o ?? {}) as Record<string, unknown>;
      const mode = typeof x.mode === "string" && x.mode ? x.mode : "qualitatif";
      const cible = x.cible === "" || x.cible === null || x.cible === undefined ? null : Number(x.cible);
      const etapes = Array.isArray(x.etapes) ? x.etapes.map((e) => (typeof e === "string" ? e : "")) : [];
      const depart = x.depart === "" || x.depart === null || x.depart === undefined ? null : Number(x.depart);
      const m: MesureSaisie = { mode: mode as ModeMesure, cible, unite: typeof x.unite === "string" && x.unite ? x.unite : null, etapes, sens: x.sens === "reduire" ? "reduire" : (x.sens === undefined || x.sens === "" || x.sens === "augmenter" ? "augmenter" : ("invalide" as SensMesure)), depart };
      const c = validerMesure(m);
      if (!c.ok) champs[`mesure_${i + 1}`] = c.code;
      return m;
    });
  } else if ("objectifs" in brut) v.objectifs = "invalide";
  return { v, champs, mesures };
}

/** RG-ENT-47 : l'évaluateur ajoute une compétence à l'entretien (Brouillon ou En cours). Droit relu sur le serveur, contrôles refaits en base. */
/** E-03 (RG-ENT-56) : retenir ou retirer une piste du catalogue (évalué ou évaluateur, avant « Vu et pris connaissance »). */
export async function retenirPiste(ctx: CtxRec, id: unknown, piste: unknown, retenue: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitEntretien(ctx, id, "entretien_ecriture");
  if (!d || (d.role !== "evaluateur" && d.role !== "evalue")) { if (d) await tracerRefus(ctx, "piste_ecriture", d.e.id); return refuse; }
  if (typeof piste !== "string" || !dispositifPar(piste) || typeof retenue !== "boolean") return echec("ENT_PISTE");
  const r = await rpc("ent_piste_retenir", { p_id: d.e.id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_piste: piste, p_retenue: retenue });
  if (!r.ok) return echec(r.code);
  return { statut: "ok" };
}

/** E-03 : suivi d'une piste retenue (à lancer / en cours / fait), par la personne évaluée seule. */
export async function suivrePiste(ctx: CtxRec, id: unknown, piste: unknown, suivi: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitEntretien(ctx, id, "entretien_ecriture");
  if (!d || d.role !== "evalue") { if (d) await tracerRefus(ctx, "piste_suivi", d.e.id); return refuse; }
  if (typeof piste !== "string" || typeof suivi !== "string" || !(suivi in SUIVIS)) return echec("ENT_PISTE");
  const r = await rpc("ent_piste_suivi", { p_id: d.e.id, p_auteur: ctx.moi.id, p_piste: piste, p_suivi: suivi });
  if (!r.ok) return echec(r.code);
  return { statut: "ok" };
}

export async function ajouterCompetence(ctx: CtxRec, id: unknown, competence: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitEntretien(ctx, id, "entretien_ecriture");
  if (!d || d.role !== "evaluateur") { if (d) await tracerRefus(ctx, "competence_ajout", d.e.id); return refuse; }
  if (typeof competence !== "string") return echec("ENT_COMPETENCE_LIBELLE");
  const r = await rpc("ent_competence_ajouter", { p_id: d.e.id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_competence: competence });
  if (!r.ok) return echec(r.code);
  return { statut: "ok" };
}

export async function enregistrerEntretien(ctx: CtxRec, id: unknown, brut: Record<string, unknown>, auto?: { attendu: unknown }): Promise<{ statut: "ok"; etat: string; modifieLe?: string } | Refus | Echec> {
  const d = await droitEntretien(ctx, id, "entretien_ecriture");
  if (!d || (d.role !== "evaluateur" && d.role !== "evalue")) { if (d) await tracerRefus(ctx, "entretien_ecriture", d.e.id); return refuse; }
  if (d.e.statut === "annule") return echec("ENT_ANNULE");
  const { v, champs, mesures } = nettoyerSaisie(brut);
  const erreurMesure = Object.entries(champs).find(([k]) => k.startsWith("mesure_"));
  if (erreurMesure) return echec(erreurMesure[1]);   // E-02a : message précis (cible, unité, étapes)
  if (Object.keys(champs).length) return echec("ENT_VALIDATION", { champs });
  // E-01b (RG-ENT-39) : souhaits structurés, par la personne évaluée seulement, contrôlés avant toute écriture
  let souhaits: SouhaitsStructures | null = null;
  if ("souhaits" in brut) {
    if (d.role !== "evalue") { await tracerRefus(ctx, "entretien_souhaits", d.e.id); return refuse; }
    const sv = validerSouhaits(brut.souhaits, postesDe(await organisation()));
    if (!sv.ok) return echec("ENT_VALIDATION", { champs: Object.fromEntries(Object.entries(sv.champs).map(([k, m]) => [`souhaits_${k}`, m])) });
    souhaits = sv.v;
  }
  // E-07 (RG-ENT-67) : préparation par compétence, par la personne évaluée seulement, annuel seulement ; rien n'est lu du navigateur sauf des choix
  let autoEval: { rang: number; ressenti: string; commentaire: string }[] | null = null;
  if ("autoEval" in brut) {
    if (d.role !== "evalue" || d.type !== "annuel") { await tracerRefus(ctx, "entretien_auto_eval", d.e.id); return refuse; }
    const liste = Array.isArray(brut.autoEval) ? brut.autoEval : null;
    if (!liste || liste.length > 20) return echec("ENT_AUTOEVAL_CHOIX");
    autoEval = [];
    for (const x of liste as Record<string, unknown>[]) {
      const rang = Number(x?.rang); const ressenti = typeof x?.ressenti === "string" ? x.ressenti : "";
      const commentaire = typeof x?.commentaire === "string" ? x.commentaire : "";
      if (!Number.isInteger(rang) || rang < 1 || rang > 20 || !["", "a_laise", "a_developper"].includes(ressenti)) return echec("ENT_AUTOEVAL_CHOIX");
      if (commentaire.length > 500) return echec("ENT_AUTOEVAL_LONG");
      autoEval.push({ rang, ressenti, commentaire });
    }
  }
  // RG-ENT-93 : enregistrement automatique = mêmes contrôles, sans changement de statut ni trace, et seulement si personne n'a modifié l'entretien entre-temps
  if (auto && (typeof auto.attendu !== "string" || auto.attendu.length > 40)) return echec("ENT_MODIFIE_AILLEURS");
  const r = auto
    ? await rpc("ent_enregistrer_auto", { p_id: d.e.id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_v: v, p_attendu: auto.attendu })
    : await rpc("ent_enregistrer", { p_id: d.e.id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_v: v });
  if (!r.ok) return echec(r.code, { somme: r.somme as number, nombre: r.nombre as number, valeur: r.valeur });
  // E-02a (RG-ENT-40) : la mesure des objectifs se réapplique après chaque sauvegarde (la base recrée les objectifs). Tout « qualitatif » : rien à écrire.
  if (mesures && d.role === "evaluateur" && mesures.some((m) => m.mode !== "qualitatif")) {
    const m2 = await rpc("ent_mesures_enregistrer", { p_id: d.e.id, p_auteur: ctx.moi.id, p_mesures: mesures.map((m, i) => ({ rang: i + 1, mode: m.mode, cible: m.cible, unite: m.unite, sens: m.sens ?? "augmenter", depart: m.depart ?? null, etapes: m.etapes.map((x) => x.trim()) })) });
    if (!m2.ok) return echec(m2.code, { valeur: m2.valeur });
  }
  if (autoEval) {
    const a2 = await rpc("ent_auto_eval_enregistrer", { p_id: d.e.id, p_auteur: ctx.moi.id, p_v: autoEval });
    if (!a2.ok) return echec(a2.code);
  }
  if (souhaits) {
    const s2 = await rpc("ent_souhaits_enregistrer", { p_id: d.e.id, p_auteur: ctx.moi.id, p_v: { type_souhait: souhaits.type, horizon: souhaits.horizon, poste_vise: souhaits.poste, competences: souhaits.competences, commentaire: souhaits.commentaire } });
    if (!s2.ok) return echec(s2.code);
  }
  if (auto) {
    const m = await admin().from("entretiens").select("modifie_le").eq("id", d.e.id).maybeSingle();
    return { statut: "ok", etat: String(r.statut ?? "en_cours"), ...(m.data?.modifie_le ? { modifieLe: String(m.data.modifie_le) } : {}) };
  }
  return { statut: "ok", etat: String(r.statut) };
}

type Transition = "soumettre" | "vu" | "finaliser";
const RPC: Record<Transition, [string, RoleEntretien]> = { soumettre: ["ent_soumettre", "evaluateur"], vu: ["ent_prendre_connaissance", "evalue"], finaliser: ["ent_finaliser", "evaluateur"] };

export async function changerEtat(ctx: CtxRec, id: unknown, t: Transition): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitEntretien(ctx, id, `entretien_${t}`);
  if (!d) return refuse;
  const [fonction, roleRequis] = RPC[t];
  if (d.e.statut === "annule") return echec("ENT_ANNULE");
  if (d.role !== roleRequis) {
    // lecture seule : message explicite (le droit de lire est acquis) ; pas d'écriture
    await tracerRefus(ctx, `entretien_${t}`, d.e.id);
    return echec(roleRequis === "evaluateur" ? "ENT_PAS_EVALUATEUR" : "ENT_PAS_EVALUE");
  }
  const r = await rpc(fonction, { p_id: d.e.id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(r.code, { somme: r.somme as number, nombre: r.nombre as number });
}
export const soumettreEntretien = (ctx: CtxRec, id: unknown) => changerEtat(ctx, id, "soumettre");
export const prendreConnaissance = (ctx: CtxRec, id: unknown) => changerEtat(ctx, id, "vu");
export const finaliserEntretien = (ctx: CtxRec, id: unknown) => changerEtat(ctx, id, "finaliser");

// ---------------------------------------------------------------------------
// Listes
// ---------------------------------------------------------------------------
export interface LigneListe {
  id: string; evalue: string; evalueId: number; service: string; evaluateur: string; campagne: string; campagneId?: string; type: string; statut: StatutEntretien; statutLibelle: string; enRetard: boolean;
  /** « Ton entretien est prêt à lire » (évalué) ou « À finaliser » (évaluateur). */
  notification: string | null;
  /** RG-ENT-29 : qui doit agir maintenant, et jours sans action (null sous le seuil ou hors parcours). Jamais de contenu d'entretien. */
  prochaineEtape: string | null; joursSansAction: number | null;
  /** E-05 (RG-ENT-62) : créneau choisi (« AAAA-MM-JJ HH:MM »), vide tant que l'entretien n'est pas planifié ; jamais de contenu d'entretien. */
  dateEntretien?: string | null;
  /** RG-ENT-92 : seulement en mode « mes » ; `annuel` = campagne annuelle (la préparation par compétence n'existe que là), `preparationFaite` = au moins une compétence avec un ressenti enregistré. Jamais le contenu. */
  annuel?: boolean; preparationFaite?: boolean;
  /** Plateau (D-672) : « Vu et pris connaissance » fait. Un booléen, jamais de contenu. */
  vu?: boolean;
  /** RG-ENT-90 et 91 : à la personne évaluée (mode « mes »), message de réouverture ou rappel de signature (texte fixe côté cloche) ; à l'évaluateur, état du rappel du jour et « en attente de Vu ». Jamais de motif ni de contenu. */
  signal?: "reprise" | "rappel_signature"; attenteVu?: boolean; rappeleAujourdhui?: boolean;
  /** E-05 (RG-ENT-71) : statut de planification (À proposer, Proposé, Planifié, Refusé, Reprogrammé) ; la RH le lit, jamais le motif du refus. */
  planification?: Planification;
  /** Vrai si la personne connectée est l'évaluateur de cette ligne (carte « Créneau refusé » : jamais pour la RH qui ne conduit pas l'entretien). */
  evaluateurEstMoi?: boolean;
  /** D-699 (RG-ENT-71) : créneaux proposés encore sans réponse (AAAA-MM-JJ, HH:MM), seulement en mode « mes » (la personne évaluée) ; jamais le motif ni un contenu d'entretien. */
  creneauxProposes?: { jour: string; heure: string }[];
  /** C-15 : date de clôture de la campagne (AAAA-MM-JJ), pour la carte d'action de la personne évaluée. */
  dateCloture?: string;
  /** E-03 (RG-ENT-56) : noms des pistes retenues, seulement pour les entretiens dont la personne connectée est l'évaluateur ou l'évalué ; jamais pour un tiers de la ligne. */
  pistes?: string[];
}
export type Mode = "a_realiser" | "equipe" | "mes";

/** Recette 29/12 (A3) : « À proposer » n'a plus de sens une fois l'entretien soumis ou signé sans créneau enregistré : la colonne affiche « — ». */
function planificationUtile(statut: string, creneaux: readonly { statut: string }[]): boolean {
  return !(["soumis", "signe", "annule"].includes(statut) && creneaux.length === 0);
}

export async function listeEntretiens(ctx: CtxRec, mode: Mode): Promise<{ statut: "ok"; lignes: LigneListe[] } | Refus> {
  if (mode !== "mes" && !vueDeGestion(ctx)) { await tracerRefus(ctx, "entretiens_liste", null); return refuse; }
  if (mode === "mes" && vueDeGestion(ctx)) { await tracerRefus(ctx, "entretiens_liste_propre_vue_gestion", null); return refuse; }  // RG-ENT-28
  if (mode === "equipe" && ctx.vue !== "manager") { await tracerRefus(ctx, "entretiens_liste", null); return refuse; }
  const o = await organisation();
  await synchroniser(ctx, o);
  const a = admin();
  let ids: number[] | null = null;
  let q = a.from("entretiens").select("id, campagne_id, id_evalue, id_evaluateur, statut, vu_le, modifie_le").limit(5000);
  if (mode === "mes") q = q.eq("id_evalue", ctx.moi.id);
  else if (mode === "a_realiser") q = q.eq("id_evaluateur", ctx.moi.id);
  else ids = [...ligneDe(o, ctx.moi.id, ctx.dateRef)];
  const r = await q;
  if (r.error) throw new Error("liste");
  const campagnes = await a.from("campagnes_entretien").select("id, nom, type_campagne, date_cloture").limit(500);
  if (campagnes.error) throw new Error("campagnes");
  const cp = new Map((campagnes.data ?? []).map((c) => [c.id as string, c]));
  const tousCreneaux = await a.from("entretien_creneaux").select("entretien_id, jour, heure, statut, reprogramme").limit(10000);
  const lignesCreneaux = tousCreneaux.error ? [] : tousCreneaux.data ?? [];
  const dateDe = new Map(lignesCreneaux.filter((x) => x.statut === "choisi").map((x) => [x.entretien_id as string, `${x.jour} ${x.heure}`]));
  const planifDe = new Map<string, { statut: "propose" | "choisi" | "refuse"; reprogramme: boolean }[]>();
  for (const x of lignesCreneaux) planifDe.set(x.entretien_id as string, [...(planifDe.get(x.entretien_id as string) ?? []), { statut: x.statut as "propose" | "choisi" | "refuse", reprogramme: x.reprogramme === true }]);
  const proposesDe = new Map<string, { jour: string; heure: string }[]>();
  for (const x of lignesCreneaux) if (x.statut === "propose") proposesDe.set(x.entretien_id as string, [...(proposesDe.get(x.entretien_id as string) ?? []), { jour: x.jour as string, heure: x.heure as string }]);
  const pistesDe = new Map<string, string[]>();
  const px = await a.from("entretien_pistes").select("entretien_id, piste").limit(5000);
  if (!px.error) for (const x of px.data ?? []) { const d = dispositifPar(x.piste as string); if (d) pistesDe.set(x.entretien_id as string, [...(pistesDe.get(x.entretien_id as string) ?? []), d.nom]); }
  // RG-ENT-92 : la préparation est « faite » dès qu'un ressenti est enregistré ; lue pour les SEULS entretiens de la personne (mode « mes ») et, RG-ENT-101, pour ceux qu'elle conduit (mode « a_realiser ») : jamais le contenu
  const prepares = new Set<string>();
  if (mode === "mes" || mode === "a_realiser") {
    const pa = await a.from("entretien_auto_eval").select("entretien_id, ressenti").limit(5000);
    if (!pa.error) for (const x of pa.data ?? []) if (x.ressenti) prepares.add(x.entretien_id as string);
  }
  // RG-ENT-90 et 91 : signaux (réouverture, rappel de signature) ; si la migration n'est pas appliquée, aucun signal
  const sx = await a.from("entretien_signaux").select("entretien_id, type, jour").limit(10000);
  const signauxDe = new Map<string, { reprise: boolean; rappel: boolean; rappelJour: boolean }>();
  if (!sx.error) for (const x of sx.data ?? []) {
    const k = signauxDe.get(x.entretien_id as string) ?? { reprise: false, rappel: false, rappelJour: false };
    if (x.type === "reprise") k.reprise = true;
    if (x.type === "rappel_signature") { k.rappel = true; if (String(x.jour).slice(0, 10) === ctx.dateRef) k.rappelJour = true; }
    signauxDe.set(x.entretien_id as string, k);
  }
  const lignes = (r.data ?? [])
    .filter((x) => (ids === null || ids.includes(x.id_evalue)) && x.statut !== "non_realise_depart" && (mode === "mes" || x.id_evalue !== ctx.moi.id))  // RG-ENT-28
    .map((x): LigneListe => {
      const c = cp.get(x.campagne_id)!;
      const notification = mode === "mes" && x.statut === "soumis" ? "Ton entretien est prêt à lire" : mode === "a_realiser" && x.statut === "soumis" ? "À finaliser si la personne a pris connaissance" : null;
      return {
        id: x.id, evalue: nomDe(o, x.id_evalue), evalueId: x.id_evalue, service: o.identites.get(x.id_evalue)?.service ?? "", evaluateur: nomDe(o, x.id_evaluateur), campagne: c.nom, campagneId: x.campagne_id as string, type: LIBELLE_TYPE[c.type_campagne as TypeCampagne],
        statut: x.statut, statutLibelle: LIBELLE_STATUT[x.statut as StatutEntretien], enRetard: estRetardataire(x.statut, c.date_cloture, ctx.dateRef), notification,
        prochaineEtape: prochaineEtape(x.statut, !!x.vu_le, o.personnes.get(x.id_evaluateur)?.profil === "MANAGER"),
        joursSansAction: joursSansAction(x.statut, x.modifie_le, ctx.dateRef), dateEntretien: dateDe.get(x.id) ?? null, evaluateurEstMoi: x.id_evaluateur === ctx.moi.id, ...(mode === "mes" && proposesDe.has(x.id) ? { creneauxProposes: proposesDe.get(x.id) } : {}), ...(tousCreneaux.error ? {} : { ...(planificationUtile(x.statut as string, planifDe.get(x.id) ?? []) ? { planification: statutPlanification(planifDe.get(x.id) ?? []) } : {}) }), dateCloture: c.date_cloture as string, vu: !!x.vu_le,
        ...(mode === "mes"
          ? (() => { const k = signauxDe.get(x.id); return x.statut === "soumis" && !x.vu_le && k?.rappel ? { signal: "rappel_signature" as const } : x.statut === "en_cours" && k?.reprise ? { signal: "reprise" as const } : {}; })()
          : { attenteVu: x.statut === "soumis" && !x.vu_le, rappeleAujourdhui: signauxDe.get(x.id)?.rappelJour === true }),
        ...(mode === "mes" || mode === "a_realiser" ? { annuel: c.type_campagne === "annuel", preparationFaite: prepares.has(x.id) } : {}),
        ...((x.id_evaluateur === ctx.moi.id || x.id_evalue === ctx.moi.id) && pistesDe.has(x.id) ? { pistes: pistesDe.get(x.id) } : {}),
      };
    })
    .sort((p, q2) => Number(p.statut === "signe" || p.statut === "annule") - Number(q2.statut === "signe" || q2.statut === "annule") || p.evalue.localeCompare(q2.evalue, "fr"));
  return { statut: "ok", lignes };
}

/** Nombre d'entretiens non signés à évaluer (relance visuelle du manager, RG-ENT-12) et notifications de la personne évaluée. */
export async function compteursEntretiens(ctx: CtxRec): Promise<{ aTraiter: number; enRetard: number; aLire: number }> {
  const a = admin();
  const evalr = await a.from("entretiens").select("id, campagne_id, id_evalue, id_evaluateur, statut").eq("id_evaluateur", ctx.moi.id).limit(5000);
  const evale = await a.from("entretiens").select("id, campagne_id, id_evalue, id_evaluateur, statut").eq("id_evalue", ctx.moi.id).limit(5000);
  if (evalr.error || evale.error) throw new Error("compteurs");
  const r = { data: [...(evalr.data ?? []), ...(evale.data ?? [])] };
  const c = await a.from("campagnes_entretien").select("id, date_cloture").limit(500);
  if (c.error) throw new Error("campagnes");
  const cl = new Map((c.data ?? []).map((x) => [x.id as string, x.date_cloture as string]));
  const mesEvals = vueDeGestion(ctx) ? (r.data ?? []).filter((x) => x.id_evaluateur === ctx.moi.id && ["brouillon", "en_cours", "soumis"].includes(x.statut)) : [];
  return {
    aTraiter: mesEvals.length,
    enRetard: mesEvals.filter((x) => estRetardataire(x.statut, cl.get(x.campagne_id) ?? "9999-12-31", ctx.dateRef)).length,
    aLire: (r.data ?? []).filter((x) => x.id_evalue === ctx.moi.id && x.statut === "soumis").length,
  };
}

/** RG-ENT-97 : objectifs de l'annuel signé précédent proposés à la reprise, avec le statut en toutes lettres. */
function objectifsAReprendre_(lignes: Awaited<ReturnType<typeof objectifsDes>>): { intitule: string; indicateur: string; statutLibelle: string }[] {
  return reprenables(lignes.map((l) => ({ intitule: l.intitule, indicateur: l.indicateur, statut: l.statut }))).map((o) => ({ intitule: o.intitule, indicateur: o.indicateur, statutLibelle: LIBELLE_OBJECTIF[o.statut] }));
}
