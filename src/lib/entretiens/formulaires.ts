/**
 * Modèles de formulaire par famille de postes (E-01a ; RG-ENT-33 à 38, D-430). RH_ADMIN en vue RH SEULEMENT, contrôlé avant toute lecture
 * ou écriture : tout autre profil ou vue reçoit le même refus qu'un modèle inexistant, et le refus est tracé. Le socle du CDC (5 sections)
 * n'est pas stocké ici : un modèle ne porte que le bloc métier (compétences métier, objectifs types). Aucune donnée personnelle.
 */
import { admin, echec, idOpaque, organisation, refuse, rpc, tracerRefus, vueDeGestion, type CtxRec, type Echec, type Refus } from "./contexte";
import { LIBELLE_TYPE, TYPES_CAMPAGNE, type TypeCampagne } from "./regles";

export const FAMILLES = ["RH", "IT", "COMPTA", "VENTES", "LOG", "MKT", "JUR", "DIR", "ACHAT", "GENERIQUE"] as const;
export type Famille = (typeof FAMILLES)[number];
export const LIBELLE_FAMILLE: Record<Famille, string> = {
  RH: "Ressources humaines", IT: "Informatique", COMPTA: "Comptabilité", VENTES: "Ventes", LOG: "Logistique", MKT: "Marketing", JUR: "Juridique", DIR: "Direction", ACHAT: "Achats", GENERIQUE: "Générique",
};
/** Famille d'un service du CSV : le service lui-même, sinon « Générique » (RG-ENT-35). */
export const familleDe = (service: string): Famille => ((FAMILLES as readonly string[]).includes(service) && service !== "GENERIQUE" ? (service as Famille) : "GENERIQUE");

export interface ObjectifType { intitule: string; indicateur: string }
export interface ModeleVue {
  id: string; nom: string; famille: Famille; familleLibelle: string; type: TypeCampagne; typeLibelle: string; actif: boolean;
  nbCompetences: number; nbObjectifs: number; utilisePar: number;
}
export interface ModeleDetail extends ModeleVue { competences: string[]; objectifs: ObjectifType[]; utilise: boolean }

const peutGerer = (ctx: CtxRec) => ctx.estRh && vueDeGestion(ctx) && ctx.vue === "rh";
async function autorise(ctx: CtxRec, action: string): Promise<boolean> {
  if (peutGerer(ctx)) return true;
  await tracerRefus(ctx, action, null);
  return false;
}

interface LigneModele { id: string; nom: string; famille: string; type_campagne: string; actif: boolean }
const vue = (m: LigneModele, nc: number, no: number, up: number): ModeleVue => ({
  id: m.id, nom: m.nom, famille: m.famille as Famille, familleLibelle: LIBELLE_FAMILLE[m.famille as Famille] ?? m.famille, type: m.type_campagne as TypeCampagne,
  typeLibelle: LIBELLE_TYPE[m.type_campagne as TypeCampagne] ?? m.type_campagne, actif: m.actif, nbCompetences: nc, nbObjectifs: no, utilisePar: up,
});

export async function listeModeles(ctx: CtxRec): Promise<{ statut: "ok"; modeles: ModeleVue[] } | Refus> {
  if (!(await autorise(ctx, "modeles_liste"))) return refuse;
  const a = admin();
  const m = await a.from("modeles_formulaire").select("id, nom, famille, type_campagne, actif").order("famille").order("nom").limit(500);
  if (m.error) throw new Error("modeles");
  const [c, o, u] = await Promise.all([
    a.from("modele_competences").select("modele_id").limit(5000),
    a.from("modele_objectifs").select("modele_id").limit(5000),
    a.from("campagne_modeles").select("modele_id, campagne_id").limit(5000),
  ]);
  if (c.error || o.error || u.error) throw new Error("modeles_liens");
  const n = (l: { modele_id: string }[] | null, id: string) => (l ?? []).filter((x) => x.modele_id === id).length;
  return { statut: "ok", modeles: (m.data ?? []).map((x) => vue(x as LigneModele, n(c.data, x.id), n(o.data, x.id), n(u.data, x.id))) };
}

export async function ouvrirModele(ctx: CtxRec, id: unknown): Promise<{ statut: "ok"; modele: ModeleDetail } | Refus> {
  if (!(await autorise(ctx, "modele_ouvrir"))) return refuse;
  if (!idOpaque(id)) { await tracerRefus(ctx, "modele_ouvrir", null); return refuse; }
  const a = admin();
  const m = await a.from("modeles_formulaire").select("id, nom, famille, type_campagne, actif").eq("id", id).maybeSingle();
  if (m.error) throw new Error("modele");
  if (!m.data) { await tracerRefus(ctx, "modele_ouvrir", null); return refuse; }
  const [c, o, u] = await Promise.all([
    a.from("modele_competences").select("rang, libelle").eq("modele_id", id).order("rang").limit(20),
    a.from("modele_objectifs").select("rang, intitule, indicateur").eq("modele_id", id).order("rang").limit(20),
    a.from("campagne_modeles").select("campagne_id").eq("modele_id", id).limit(500),
  ]);
  if (c.error || o.error || u.error) throw new Error("modele_liens");
  const competences = (c.data ?? []).map((x) => x.libelle as string);
  const objectifs = (o.data ?? []).map((x) => ({ intitule: x.intitule as string, indicateur: (x.indicateur as string | null) ?? "" }));
  const up = (u.data ?? []).length;
  return { statut: "ok", modele: { ...vue(m.data as LigneModele, competences.length, objectifs.length, up), competences, objectifs, utilise: up > 0 } };
}

export type SaisieModele = { nom?: unknown; famille?: unknown; type?: unknown; competences?: unknown; objectifs?: unknown };

/** Contrôles de format (la base refait les contrôles de fond, dont « modèle utilisé : non modifiable »). */
function valider(brut: SaisieModele): { champs: Record<string, string>; v: Record<string, unknown> } {
  const champs: Record<string, string> = {};
  const nom = typeof brut.nom === "string" ? brut.nom.trim() : "";
  if (!nom) champs.nom = "Saisis le nom du modèle.";
  else if (nom.length > 100) champs.nom = "Le nom fait 100 caractères au plus.";
  if (typeof brut.famille !== "string" || !(FAMILLES as readonly string[]).includes(brut.famille)) champs.famille = "Choisis une famille de la liste.";
  if (typeof brut.type !== "string" || !(TYPES_CAMPAGNE as readonly string[]).includes(brut.type)) champs.type = "Choisis le type de campagne.";
  const competences = Array.isArray(brut.competences) ? brut.competences.map((x) => (typeof x === "string" ? x.trim() : "")).filter(Boolean) : [];
  if (competences.length > 8) champs.competences = "8 compétences au plus.";
  else if (competences.some((x) => x.length > 100)) champs.competences = "Chaque compétence fait 100 caractères au plus.";
  const objectifs = (Array.isArray(brut.objectifs) ? brut.objectifs : []).map((o) => {
    const x = (typeof o === "object" && o ? o : {}) as Record<string, unknown>;
    return { intitule: typeof x.intitule === "string" ? x.intitule.trim() : "", indicateur: typeof x.indicateur === "string" ? x.indicateur.trim() : "" };
  }).filter((o) => o.intitule || o.indicateur);
  if (objectifs.length > 12) champs.objectifs = "12 objectifs types au plus.";
  else if (objectifs.some((o) => !o.intitule || o.intitule.length > 200 || o.indicateur.length > 200)) champs.objectifs = "Chaque objectif type a un intitulé et un indicateur de 200 caractères au plus.";
  return { champs, v: { nom, famille: brut.famille, type_campagne: brut.type, competences, objectifs } };
}

export async function enregistrerModele(ctx: CtxRec, id: unknown, brut: SaisieModele): Promise<{ statut: "ok"; id: string } | Refus | Echec> {
  if (!(await autorise(ctx, "modele_enregistrer"))) return refuse;
  if (id !== null && id !== undefined && !idOpaque(id)) { await tracerRefus(ctx, "modele_enregistrer", null); return refuse; }
  const { champs, v } = valider(brut);
  if (Object.keys(champs).length) return echec("ENT_VALIDATION", { champs });
  const r = await rpc("ent_modele_enregistrer", { p_id: id ?? null, p_v: v, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) return r.code === "ENT_INTROUVABLE" || r.code === "ENT_RESERVE_RH" ? (await tracerRefus(ctx, "modele_enregistrer", null), refuse) : echec(r.code);
  return { statut: "ok", id: String(r.id) };
}

export async function dupliquerModele(ctx: CtxRec, id: unknown): Promise<{ statut: "ok"; id: string } | Refus | Echec> {
  if (!(await autorise(ctx, "modele_dupliquer"))) return refuse;
  if (!idOpaque(id)) { await tracerRefus(ctx, "modele_dupliquer", null); return refuse; }
  const r = await rpc("ent_modele_dupliquer", { p_id: id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) return r.code === "ENT_INTROUVABLE" || r.code === "ENT_RESERVE_RH" ? (await tracerRefus(ctx, "modele_dupliquer", null), refuse) : echec(r.code);
  return { statut: "ok", id: String(r.id) };
}

export async function basculerModele(ctx: CtxRec, id: unknown, actif: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!(await autorise(ctx, "modele_basculer"))) return refuse;
  if (!idOpaque(id) || typeof actif !== "boolean") { await tracerRefus(ctx, "modele_basculer", null); return refuse; }
  const r = await rpc("ent_modele_basculer", { p_id: id, p_actif: actif, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) return r.code === "ENT_INTROUVABLE" || r.code === "ENT_RESERVE_RH" ? (await tracerRefus(ctx, "modele_basculer", null), refuse) : echec(r.code);
  return { statut: "ok" };
}

/** Modèle attribué à chaque famille pour une campagne annuelle : le plus récent actif de la famille (RG-ENT-35). Famille absente : Générique. */
export async function modelesAttribues(): Promise<Record<string, string>> {
  const m = await admin().from("modeles_formulaire").select("id, famille").eq("actif", true).eq("type_campagne", "annuel").order("cree_le", { ascending: true }).limit(500);
  if (m.error) throw new Error("modeles");
  const r: Record<string, string> = {};
  for (const x of m.data ?? []) r[x.famille as string] = x.id as string; // le plus récent écrase
  return r;
}

export interface ResumeAttribution { total: number; parModele: { modele: string; famille: string; nombre: number }[]; manquantes: string[] }

/** Résumé avant lancement « N entretiens : N avec le modèle X » (RG-ENT-35) : mêmes règles de population et d'attribution que la base. */
export async function resumeAttribution(ctx: CtxRec, population: { type: string; valeur: string | null }, jour: string): Promise<ResumeAttribution> {
  const o = await organisation();
  const attribues = await modelesAttribues();
  const noms = await admin().from("modeles_formulaire").select("id, nom").in("id", Object.values(attribues).length ? Object.values(attribues) : ["00000000-0000-0000-0000-000000000000"]).limit(50);
  if (noms.error) throw new Error("modeles");
  const nomDe = new Map((noms.data ?? []).map((x) => [x.id as string, x.nom as string]));
  const comptes = new Map<string, { modele: string; famille: string; nombre: number }>();
  const manquantes = new Set<string>();
  let total = 0;
  for (const p of o.personnes.values()) {
    if (p.dateEmbauche > jour || (p.dateFin !== null && p.dateFin < jour) || p.typeContrat === "Freelance" || p.typeContrat === "Stage") continue;
    if (population.type === "service" && p.codeService !== population.valeur) continue;
    if (population.type === "contrat" && p.typeContrat !== population.valeur) continue;
    total++;
    const fam = familleDe(p.codeService);
    const mid = attribues[fam] ?? attribues.GENERIQUE;
    if (!mid) { manquantes.add(fam); continue; }
    const cle = attribues[fam] ? fam : "GENERIQUE";
    const c = comptes.get(mid + cle) ?? { modele: nomDe.get(mid) ?? "", famille: cle, nombre: 0 };
    c.nombre++; comptes.set(mid + cle, c);
  }
  void ctx;
  return { total, parModele: [...comptes.values()].sort((a, b) => b.nombre - a.nombre), manquantes: [...manquantes] };
}
