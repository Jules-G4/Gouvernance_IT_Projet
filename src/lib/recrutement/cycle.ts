/**
 * D-332, D-333 : checklist matériel / accès IT (arrivée) et offboarding (départ). SERVEUR UNIQUEMENT.
 * RH_ADMIN en vue RH seulement (le manager n'a aucun accès à l'onboarding, D-248, ni au motif d'un départ, donnée sensible) : refus neutre tracé.
 * Écritures par fonctions SQL (tâche + trace en une opération). Lecture tolérante tant que la migration 36 n'est pas appliquée.
 */
import { admin, echec, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import {
  avancement, MOTIFS_DEPART, obligatoiresDepart, TACHES_DEPART, tachesArrivee, validerDepart, vueCycle, type TacheVueCycle,
} from "./cycle-regles";
import { calculerPreavis, type Preavis } from "./preavis-regles";
import { documentsDeSortie, estTypeDocumentSortie, genererDocumentSortie, type DocumentSortie, type DonneesSortie } from "./documents-sortie";
import { envoyerCourriels } from "./courriel";

/** Étape de la checklist cochée par l'envoi d'un document de sortie. */
const TACHE_DE_DOCUMENT = { certificat_travail: "certificat", recapitulatif_france_travail: "attestation", solde_tout_compte: "solde_tout_compte" } as const;

// ---------------------------------------------------------------------------
// Matériel et accès IT d'une arrivée
// ---------------------------------------------------------------------------
/** D-395 : dossier de mobilité interne = candidature de source « Interne ». */
async function estInterne(candidatureId: string): Promise<boolean> {
  const c = await admin().from("candidatures").select("source").eq("id", candidatureId).maybeSingle();
  return c.data?.source === "Interne";
}

export async function materielDuDossier(ctx: CtxRec, onboardingId: string): Promise<{ taches: TacheVueCycle[]; arrivee: string } | null> {
  if (!ctx.estRh || !idOpaque(onboardingId)) return null;
  const a = admin();
  const ob = await a.from("onboardings").select("date_arrivee, candidature_id").eq("id", onboardingId).maybeSingle();
  if (ob.error || !ob.data) return null;
  const interne = await estInterne(ob.data.candidature_id as string);
  const t = await a.from("materiel_taches").select("code").eq("onboarding_id", onboardingId);
  const faites = t.error ? [] : (t.data ?? []).map((x) => x.code as string);
  return { arrivee: ob.data.date_arrivee as string, taches: vueCycle(tachesArrivee(interne), ob.data.date_arrivee as string, faites, ctx.dateRef) };
}

export async function cocherMateriel(ctx: CtxRec, onboardingId: unknown, code: unknown, fait: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "materiel_ecriture", null, null); return refuse; }
  if (!idOpaque(onboardingId) || typeof code !== "string" || !tachesArrivee(true).concat(tachesArrivee(false)).some((t) => t.code === code) || typeof fait !== "boolean") return echec("REC_ERREUR");
  const r = await rpc("rec_materiel_cocher", { p_onboarding: onboardingId, p_code: code, p_fait: fait, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok && r.code === "REC_INTROUVABLE") return refuse;
  return r.ok ? { statut: "ok" } : echec(String(r.code));
}

/** Nombre d'arrivées à venir (14 jours) dont des tâches OBLIGATOIRES de matériel sont en retard : pour la carte « À faire » du RH. */
export async function arriveesMaterielEnRetard(ctx: CtxRec): Promise<number> {
  if (!ctx.estRh) return 0;
  const a = admin();
  const fin = new Date(Date.parse(`${ctx.dateRef}T00:00:00Z`) + 14 * 86400000).toISOString().slice(0, 10);
  const ob = await a.from("onboardings").select("id, date_arrivee, candidature_id").gte("date_arrivee", ctx.dateRef).lte("date_arrivee", fin).limit(200);
  if (ob.error || !ob.data?.length) return 0;
  const t = await a.from("materiel_taches").select("onboarding_id, code").in("onboarding_id", ob.data.map((x) => x.id as string));
  const faites = new Map<string, string[]>();
  for (const x of t.error ? [] : t.data ?? []) faites.set(x.onboarding_id as string, [...(faites.get(x.onboarding_id as string) ?? []), x.code as string]);
  const internes = new Set(((await a.from("candidatures").select("id").eq("source", "Interne").in("id", ob.data.map((x) => x.candidature_id as string))).data ?? []).map((x) => x.id as string));
  return ob.data.filter((x) => avancement(vueCycle(tachesArrivee(internes.has(x.candidature_id as string)), x.date_arrivee as string, faites.get(x.id as string) ?? [], ctx.dateRef)).enRetard > 0).length;
}

// ---------------------------------------------------------------------------
// Départs (offboarding)
// ---------------------------------------------------------------------------
export interface DepartLigne { id: number; nom: string; poste: string | null; dateDepart: string; motif: string; statut: "en_cours" | "termine" | "annule"; faites: number; total: number; enRetard: number; /** Prochaine étape non cochée (échéance la plus proche), alignée sur la liste Onboarding. */ prochaine: { libelle: string; echeance: string } | null; /** D-402 : dossier ouvert automatiquement (fin de CDD ou d'alternance). */ auto: boolean; /** D-681 : passation faite (cockpit). */ transmissionFaite: boolean }
/** D-402 : `contrat` et `fin` servent à proposer le motif et la date, la recherche se fait dans le navigateur sur cette liste (la RH voit déjà toutes ces personnes). */
export interface PersonneDepart { id: number; libelle: string; contrat: string | null; categorie: string | null; embauche: string; fin: string | null }

export async function listeDeparts(ctx: CtxRec): Promise<{ statut: "ok"; departs: DepartLigne[]; personnes: PersonneDepart[] } | Refus> {
  if (!ctx.estRh) { await tracerRefus(ctx, "depart_liste", null, null); return refuse; }
  const a = admin();
  const d = await a.from("departs").select("id_collaborateur, date_depart, motif, statut, ouvert_par").order("date_depart", { ascending: true }).limit(500);
  const lignes = d.error ? [] : d.data ?? []; // migration 36 non appliquée : liste vide
  const col = await a.from("collaborateurs").select("id_collaborateur, prenom, nom, intitule_poste, date_embauche, date_fin_contrat, type_contrat, categorie").limit(5000);
  if (col.error) throw new Error("collaborateurs");
  const parId = new Map((col.data ?? []).map((x) => [x.id_collaborateur as number, x]));
  const t = lignes.length ? await a.from("departs_taches").select("id_collaborateur, code").in("id_collaborateur", lignes.map((x) => x.id_collaborateur as number)) : { data: [], error: null };
  const faites = new Map<number, string[]>();
  for (const x of t.data ?? []) faites.set(x.id_collaborateur as number, [...(faites.get(x.id_collaborateur as number) ?? []), x.code as string]);
  const enCours = new Set(lignes.filter((x) => x.statut === "en_cours").map((x) => x.id_collaborateur as number));
  const departs = lignes.flatMap((x) => {
    const p = parId.get(x.id_collaborateur as number);
    if (!p) return [];
    const vue = vueCycle(TACHES_DEPART, x.date_depart as string, faites.get(x.id_collaborateur as number) ?? [], ctx.dateRef);
    const av = avancement(vue);
    const proch = vue.filter((v) => !v.faite).sort((a1, b1) => a1.echeance.localeCompare(b1.echeance))[0];
    return [{ id: p.id_collaborateur as number, nom: `${p.prenom} ${p.nom}`, poste: (p.intitule_poste as string | null) ?? null, dateDepart: x.date_depart as string, motif: x.motif as string, statut: x.statut as DepartLigne["statut"], faites: av.faites, total: av.total, enRetard: x.statut === "en_cours" ? av.enRetard : 0, prochaine: x.statut === "en_cours" && proch ? { libelle: proch.libelle, echeance: proch.echeance } : null, auto: x.ouvert_par === null, transmissionFaite: (faites.get(x.id_collaborateur as number) ?? []).includes("transmission") }];
  });
  const personnes = (col.data ?? [])
    .filter((p) => (p.date_embauche as string) <= ctx.dateRef && (!p.date_fin_contrat || (p.date_fin_contrat as string) >= ctx.dateRef) && !enCours.has(p.id_collaborateur as number))
    .map((p) => ({ id: p.id_collaborateur as number, libelle: `${p.nom} ${p.prenom}${p.intitule_poste ? `, ${p.intitule_poste}` : ""}`, contrat: (p.type_contrat as string | null) ?? null, categorie: (p.categorie as string | null) ?? null, embauche: p.date_embauche as string, fin: (p.date_fin_contrat as string | null) ?? null })).sort((x, y) => x.libelle.localeCompare(y.libelle, "fr"));
  return { statut: "ok", departs, personnes };
}

export interface DepartDossier {
  id: number; nom: string; poste: string | null; dateDepart: string; motif: string; statut: DepartLigne["statut"]; taches: TacheVueCycle[];
  /** D-402 : préavis calculé, documents de sortie du contrat, ouverture automatique. */
  preavis: Preavis; documents: DocumentSortie[]; contrat: string | null; auto: boolean;
  /** D-682 : passation bloquante, coupure des accès, repreneur. */ repreneur: { id: number; nom: string } | null; repreneursPossibles: { id: number; nom: string }[]; coupureAcces: { le: string; heure: string; applications: string[] };
}
async function chargerSortie(a: ReturnType<typeof admin>, id: number) {
  const [d, p, t] = await Promise.all([
    a.from("departs").select("date_depart, motif, statut, ouvert_par").eq("id_collaborateur", id).maybeSingle(),
    a.from("collaborateurs").select("prenom, nom, intitule_poste, code_service, type_contrat, categorie, date_embauche, solde_cp").eq("id_collaborateur", id).maybeSingle(),
    a.from("departs_taches").select("code").eq("id_collaborateur", id),
  ]);
  return { d, p, t };
}
const preavisDe = (d: { date_depart: unknown; motif: unknown }, p: { type_contrat: unknown; categorie: unknown; date_embauche: unknown }): Preavis =>
  calculerPreavis({ motif: d.motif as string, contrat: (p.type_contrat as string | null) ?? null, categorie: (p.categorie as string | null) ?? null, embauche: p.date_embauche as string, depart: d.date_depart as string });

export async function dossierDepart(ctx: CtxRec, id: unknown): Promise<{ statut: "ok"; depart: DepartDossier } | Refus> {
  if (!ctx.estRh || typeof id !== "string" || !/^\d{1,6}$/.test(id)) { await tracerRefus(ctx, "depart_dossier", null, null); return refuse; }
  const { d, p, t } = await chargerSortie(admin(), Number(id));
  if (d.error || !d.data || !p.data) return refuse;
  const faites = t.error ? [] : (t.data ?? []).map((x) => x.code as string);
  const contrat = (p.data.type_contrat as string | null) ?? null;
  // D-682 : repreneur (lecture tolérante tant que la migration 68 n'est pas appliquée) et collègues du même service
  const rp = await admin().from("departs").select("repreneur_id").eq("id_collaborateur", Number(id)).maybeSingle();
  const repId = !rp.error && rp.data ? ((rp.data as { repreneur_id: number | null }).repreneur_id ?? null) : null;
  const col = await admin().from("collaborateurs").select("id_collaborateur, prenom, nom, date_embauche, date_fin_contrat").eq("code_service", p.data.code_service as string).limit(500);
  const equipe = (col.data ?? []).filter((x) => (x.id_collaborateur as number) !== Number(id) && (x.date_embauche as string) <= ctx.dateRef && (!x.date_fin_contrat || (x.date_fin_contrat as string) >= ctx.dateRef)).map((x) => ({ id: x.id_collaborateur as number, nom: `${x.prenom} ${x.nom}` })).sort((a1, b1) => a1.nom.localeCompare(b1.nom, "fr"));
  const repreneur = repId === null ? null : equipe.find((x) => x.id === repId) ?? { id: repId, nom: "Collaborateur désigné" };
  return { statut: "ok", depart: { repreneur, repreneursPossibles: equipe, coupureAcces: coupureAcces(d.data.date_depart as string), id: Number(id), nom: `${p.data.prenom} ${p.data.nom}`, poste: (p.data.intitule_poste as string | null) ?? null, dateDepart: d.data.date_depart as string, motif: d.data.motif as string, statut: d.data.statut as DepartDossier["statut"], taches: vueCycle(TACHES_DEPART, d.data.date_depart as string, faites, ctx.dateRef), preavis: preavisDe(d.data, p.data), documents: documentsDeSortie(contrat), contrat, auto: d.data.ouvert_par === null } };
}

/** D-402 : données d'un document de sortie (RH seulement). Chaque téléchargement est tracé (sans donnée du dossier) : pas de PDF sans trace. */
export async function donneesDocumentSortie(ctx: CtxRec, id: unknown, type: unknown): Promise<{ statut: "ok"; donnees: DonneesSortie; nomFichier: string } | Refus> {
  if (!ctx.estRh || typeof id !== "string" || !/^\d{1,6}$/.test(id) || !estTypeDocumentSortie(type)) { await tracerRefus(ctx, "depart_document", null, null); return refuse; }
  const { d, p } = await chargerSortie(admin(), Number(id));
  if (d.error || !d.data || !p.data) return refuse;
  const contrat = (p.data.type_contrat as string | null) ?? null;
  if (!documentsDeSortie(contrat).some((x) => x.type === type)) return refuse;
  const trace = await admin().rpc("rec_tracer", { p_evenement: "export_pdf", p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_offre: null, p_carte: null, p_detail: `depart_${type}` });
  if (trace.error) throw new Error("trace");
  const nettoye = `${p.data.nom}_${p.data.prenom}`.normalize("NFD").replace(/[^A-Za-z0-9_]+/g, "").slice(0, 40);
  return { statut: "ok", nomFichier: `${type}_${nettoye}.pdf`, donnees: {
    nom: p.data.nom as string, prenom: p.data.prenom as string, poste: (p.data.intitule_poste as string | null) ?? null, service: (p.data.code_service as string | null) ?? null, contrat: contrat ?? "",
    categorie: (p.data.categorie as string | null) ?? null, embauche: p.data.date_embauche as string, depart: d.data.date_depart as string, motif: d.data.motif as string,
    soldeCp: typeof p.data.solde_cp === "number" ? p.data.solde_cp : null, preavis: preavisDe(d.data, p.data),
  } };
}

/**
 * Offboarding : envoie en une fois les documents de sortie du contrat à l'adresse de la personne, puis coche seule l'étape « envoyé » de chacun (RH seulement, départ en cours).
 * Le courriel part avant toute coche : en cas d'échec d'envoi, rien n'est coché. Chaque PDF envoyé est tracé comme un téléchargement.
 */
export async function envoyerDocumentsSortie(ctx: CtxRec, id: unknown): Promise<{ statut: "ok"; envoyes: number } | Refus | Echec> {
  if (!ctx.estRh || typeof id !== "string" || !/^\d{1,6}$/.test(id)) { await tracerRefus(ctx, "depart_ecriture", null, null); return refuse; }
  const n = Number(id);
  const { d, p } = await chargerSortie(admin(), n);
  if (d.error || !d.data || !p.data) return refuse;
  if (d.data.statut !== "en_cours") return echec("REC_ERREUR");
  const email = await admin().from("collaborateurs").select("email").eq("id_collaborateur", n).maybeSingle();
  const destinataire = (email.data?.email as string | null) ?? "";
  const docs = documentsDeSortie((p.data.type_contrat as string | null) ?? null);
  if (!destinataire || docs.length === 0) return echec("REC_ERREUR");
  const faites = new Set(((await admin().from("departs_taches").select("code").eq("id_collaborateur", n)).data ?? []).map((x) => x.code as string));
  const aEnvoyer = docs.filter((x) => !faites.has(TACHE_DE_DOCUMENT[x.type]));
  if (aEnvoyer.length === 0) return { statut: "ok", envoyes: 0 };
  const liste = [];
  for (const doc of aEnvoyer) {
    const r = await donneesDocumentSortie(ctx, id, doc.type);
    if (r.statut !== "ok") return refuse;
    const pdf = Buffer.from(genererDocumentSortie(doc.type, r.donnees, new Date())).toString("base64");
    liste.push({ destinataire, objet: `${doc.libelle}`, corps: `Bonjour ${p.data.prenom},\n\nVous trouverez en pièce jointe votre document : ${doc.libelle}.\n\nCordialement,\nLe service des ressources humaines`, pieceJointe: { nom: r.nomFichier, type: "application/pdf", contenu: pdf, base64: true } });
  }
  if (!(await envoyerCourriels({ departId: n }, liste))) return echec("REC_ERREUR");
  for (const doc of aEnvoyer) {
    const c = await rpc("rec_depart_cocher", { p_collaborateur: n, p_code: TACHE_DE_DOCUMENT[doc.type], p_fait: true, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
    if (!c.ok) return echec(String(c.code));
  }
  return { statut: "ok", envoyes: aEnvoyer.length };
}

/** D-402 : poste qui se libère, pour préremplir une offre (RH seulement). Retourne les valeurs du partant, que la RH relit et corrige avant d'enregistrer. */
export async function posteLibere(ctx: CtxRec, id: unknown): Promise<{ intitule: string; codeService: string | null; typeContrat: string | null; niveau: string | null; idManager: number | null } | null> {
  if (!ctx.estRh || typeof id !== "string" || !/^\d{1,6}$/.test(id)) return null;
  const { data, error } = await admin().from("collaborateurs").select("intitule_poste, code_service, type_contrat, niveau_classification, id_manager").eq("id_collaborateur", Number(id)).maybeSingle();
  if (error || !data) return null;
  return { intitule: data.intitule_poste as string, codeService: (data.code_service as string | null) ?? null, typeContrat: (data.type_contrat as string | null) ?? null, niveau: (data.niveau_classification as string | null) ?? null, idManager: (data.id_manager as number | null) ?? null };
}

/** RG-OFF-10 : coupure des accès programmée le jour du départ à 18 h, liste explicite des applications. */
export function coupureAcces(dateDepart: string): { le: string; heure: string; applications: string[] } {
  return { le: dateDepart, heure: "18h00", applications: ["Messagerie", "SIRH jules.", "Réseau et VPN", "Applications métier", "Badge d'accès", "Téléphone et carte SIM"] };
}

export async function designerRepreneur(ctx: CtxRec, id: unknown, repreneur: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "depart_repreneur", null, null); return refuse; }
  if (!Number.isInteger(id) || (id as number) <= 0 || !Number.isInteger(repreneur) || (repreneur as number) <= 0) return echec("REC_ERREUR");
  const r = await rpc("rec_depart_repreneur", { p_collaborateur: id, p_repreneur: repreneur, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(String(r.code));
}

export async function ouvrirDepart(ctx: CtxRec, brut: unknown): Promise<{ statut: "ok"; id: number } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "depart_ouvrir", null, null); return refuse; }
  const v = validerDepart(brut && typeof brut === "object" ? (brut as Record<string, unknown>) : {});
  if (!v.ok) return echec("REC_VALIDATION", { champs: v.champs, message: "Corrige les champs signalés." });
  const r = await rpc("rec_depart_ouvrir", { p_collaborateur: v.v.id, p_date: v.v.date, p_motif: v.v.motif, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok && r.code === "REC_INTROUVABLE") return refuse;
  return r.ok ? { statut: "ok", id: v.v.id } : echec(String(r.code));
}

export async function cocherDepart(ctx: CtxRec, id: unknown, code: unknown, fait: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "depart_ecriture", null, null); return refuse; }
  if (!Number.isInteger(id) || (id as number) <= 0 || typeof code !== "string" || !TACHES_DEPART.some((t) => t.code === code) || typeof fait !== "boolean") return echec("REC_ERREUR");
  const r = await rpc("rec_depart_cocher", { p_collaborateur: id, p_code: code, p_fait: fait, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok && r.code === "REC_INTROUVABLE") return refuse;
  return r.ok ? { statut: "ok" } : echec(String(r.code));
}

export async function clore(ctx: CtxRec, id: unknown, statut: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "depart_ecriture", null, null); return refuse; }
  if (!Number.isInteger(id) || (id as number) <= 0 || (statut !== "termine" && statut !== "annule")) return echec("REC_ERREUR");
  const r = await rpc("rec_depart_clore", { p_collaborateur: id, p_statut: statut, p_obligatoires: obligatoiresDepart(), p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok && r.code === "REC_INTROUVABLE") return refuse;
  return r.ok ? { statut: "ok" } : echec(String(r.code));
}

export { MOTIFS_DEPART };
