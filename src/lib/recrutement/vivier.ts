/**
 * Vivier de candidats (RG-VIV-01 à 16, D-109, D-110). SERVEUR UNIQUEMENT.
 * Chaque fonction contrôle d'abord session, rôle ET vue relus en base : seul le RH_ADMIN en vue RH passe (RG-VIV-02). Le manager,
 * même rattaché à l'offre d'origine ou supérieur de ce manager, le collaborateur et un RH en vue manager ou collaborateur reçoivent le
 * MÊME refus neutre, sans aucune donnée (pas même un nombre). Le navigateur n'envoie que ses choix : la date du consentement, l'auteur,
 * les identités copiées et le jour de référence viennent du serveur. Rien de personnel n'est écrit dans le journal (RG-VIV-15).
 */
import { ajouterJours } from "@/lib/absences/calendrier";
import { admin, echec, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { aUnCritere, controlerMots, lireSeuil, recherchePermise } from "./filtre-candidatures";
import { atteintSeuil, cvContientMots, extraitCv, resumer, trierParCorrespondance, type Correspondance, type EtatCv, type Morceau, type ResumeCorrespondance } from "./correspondance";
import { correspondances, cvDesFiches, LECTURES_PAR_AFFICHAGE, motsClesOffre, texteCherchable } from "./correspondance-service";
import { TRIS_VIVIER } from "./filtre-codes";
import { texteCode } from "./messages";
import { correspond, positionCompetenceSensible } from "./mots";
import { dateFr, estActive, type Colonne } from "./regles";
import { comparerAlphabetique, controlerEtiquettes, estExpiree, estModeAccord, expireBientot } from "./vivier-regles";

export const BUCKET_VIVIER = "cv-vivier";
export const BUCKET_CV = "cv-candidats";

/** Trace d'un accès refusé : action visée seulement, jamais de donnée de personne ; limitée à 10 par minute. */
export async function tracerRefusVivier(ctx: CtxRec, action: string): Promise<void> {
  try {
    const a = admin();
    const { data } = await a.rpc("consommer_debit", { p_cle: `refusviv:${ctx.moi.id}`, p_max: 10 });
    if (data !== true) return;
    await a.rpc("viv_tracer_refus", { p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_action: action });
  } catch {
    /* le refus reste appliqué même si la trace échoue */
  }
}

/** Garde commune : RH_ADMIN actif en vue RH seulement. Sinon refus tracé (action en code). */
async function garde(ctx: CtxRec, action: string): Promise<boolean> {
  if (ctx.estRh) return true;
  await tracerRefusVivier(ctx, action);
  return false;
}

export type EtatVivier = { genre: "disponible" } | { genre: "en_cours"; offre: string };

export interface LigneVivier {
  id: string; nom: string; prenom: string; etiquettes: string[]; offreOrigine: string; offreOrigineId: string; expireLe: string; bientot: boolean; etat: EtatVivier;
  /** RG-FIL-22 : correspondance avec l'offre choisie dans « Comparer à l'offre » (absente sans offre choisie). */
  correspondance?: ResumeCorrespondance;
  /** RG-FIL-21 : mot trouvé dans le CV seulement : extrait de 160 caractères au plus. */
  extraitCv?: Morceau[];
}
export interface ListeVivier {
  lignes: LigneVivier[];
  /** Nombre total de fiches actives (avant filtres) : permet de distinguer « vivier vide » et « aucun résultat ». */
  total: number;
  /** RG-VIV-10 : nombre seulement, jamais de nom. */
  expirentBientot: number;
  /** RG-VIV-11 : fiches purgées (expiration ou retrait) sur les 30 derniers jours, sans nom ni identifiant. */
  purgees30: number;
  offresOrigine: { id: string; intitule: string }[];
  /** RG-FIL-22 : offres « Publiée » ou « Brouillon » proposées dans « Comparer à l'offre ». */
  offresComparables: { id: string; intitule: string }[];
  /** RG-FIL-19 point 2 : fiches écartées par le seuil seulement parce qu'elles ne sont pas calculées. */
  nonCalculeesEcartees: number;
}
/**
 * Critères du vivier (RG-FIL-12, 19 à 22) : les mots voyagent dans le corps de la requête, jamais dans l'adresse ; `offreId` = ancienne forme d'une seule
 * offre. `comparer` : offre (Publiée ou Brouillon) à laquelle comparer les fiches ; le seuil et le tri « correspondance » l'exigent.
 */
export interface FiltresVivier { mots?: unknown; etiquettes?: unknown; offres?: unknown; offreId?: unknown; tri?: unknown; correspondance?: unknown; nonCalculees?: unknown; comparer?: unknown }

interface LigneBase {
  id: string; nom: string; prenom: string; etiquettes: string[]; offre_origine_id: string; expire_le: string; competences: string[]; date_entree: string;
}

/** Fiches visibles au jour de référence : filtre à la LECTURE (V-06), indépendant de la tâche de purge. Calcule aussi l'état. */
async function fichesVisibles(jour: string): Promise<{ base: (LigneBase & { etat: EtatVivier })[]; offres: Map<string, string> }> {
  const a = admin();
  const f = await a.from("vivier_fiches").select("id, nom, prenom, etiquettes, offre_origine_id, expire_le, competences, date_entree").limit(5000);
  if (f.error) throw new Error("vivier");
  const brutes = ((f.data ?? []) as LigneBase[]).filter((x) => !estExpiree(x.expire_le, jour));
  const r = await a.from("vivier_reactivations").select("fiche_id, carte_id, offre_id, cree_le").limit(20000);
  if (r.error) throw new Error("reactivations");
  const reacts = (r.data ?? []) as { fiche_id: string; carte_id: string; offre_id: string; cree_le: string }[];
  const cartes = new Map<string, string>();
  if (reacts.length) {
    const c = await a.from("candidatures").select("id, colonne").in("id", reacts.map((x) => x.carte_id));
    if (c.error) throw new Error("cartes");
    for (const x of (c.data ?? []) as { id: string; colonne: string }[]) cartes.set(x.id, x.colonne);
  }
  const o = await a.from("offres_emploi").select("id, intitule").limit(5000);
  if (o.error) throw new Error("offres");
  const offres = new Map<string, string>(((o.data ?? []) as { id: string; intitule: string }[]).map((x) => [x.id, x.intitule]));
  const base: (LigneBase & { etat: EtatVivier })[] = [];
  for (const x of brutes) {
    const siennes = reacts.filter((y) => y.fiche_id === x.id).sort((p, q) => (p.cree_le < q.cree_le ? 1 : -1));
    if (siennes.some((y) => cartes.get(y.carte_id) === "Intégré")) continue; // devenue collaborateur : purgée (RG-VIV-08 point 6)
    const actif = siennes.find((y) => { const c = cartes.get(y.carte_id); return !!c && estActive(c as Colonne); });
    base.push({ ...x, etat: actif ? { genre: "en_cours", offre: offres.get(actif.offre_id) ?? "" } : { genre: "disponible" } });
  }
  return { base, offres };
}

/**
 * RG-FIL-12, RG-VIV-07 : mots (nom, prénom, compétences ; mots entiers et débuts de mot), étiquettes, offre d'origine, combinés par ET ;
 * tris par nom et par date d'entrée ; ni e-mail ni téléphone dans la réponse. Limite de 30 recherches par minute, refus compris.
 * D-140 : les mots sont aussi cherchés dans le texte des CV (extrait, RG-FIL-21) ; « Comparer à l'offre » donne un pourcentage, un seuil et un tri
 * « correspondance » choisis par le RH (RG-FIL-22) ; aucune fiche n'est proposée automatiquement à une offre.
 */
export async function listeVivier(ctx: CtxRec, filtres: FiltresVivier = {}): Promise<{ statut: "ok"; vivier: ListeVivier } | Refus | Echec> {
  const f: FiltresVivier = filtres && typeof filtres === "object" ? filtres : {};
  if (!(await recherchePermise(ctx, !ctx.estRh || aUnCritere(f)))) return echec("FIL_DEBIT");
  if (!(await garde(ctx, "vivier_liste"))) return refuse;
  const etiq = f.etiquettes === undefined || f.etiquettes === null ? [] : Array.isArray(f.etiquettes) && f.etiquettes.length <= 30 && f.etiquettes.every((x) => typeof x === "string") ? (f.etiquettes as string[]) : null;
  const offresBrut = f.offres !== undefined && f.offres !== null ? f.offres : f.offreId ? [f.offreId] : [];
  const offresDemandees = Array.isArray(offresBrut) && offresBrut.length <= 30 && offresBrut.every(idOpaque) ? (offresBrut as string[]) : null;
  const tri = typeof f.tri === "string" && f.tri !== "" ? f.tri : "nom";
  if (etiq === null || offresDemandees === null || !(TRIS_VIVIER as readonly string[]).includes(tri)) return echec("FIL_CRITERE");
  // RG-FIL-22 : offre à comparer (Publiée ou Brouillon) ; le seuil et le tri « correspondance » n'ont de sens qu'avec elle (M-ACV-10)
  const seuil = lireSeuil({ correspondance: f.correspondance as number | undefined });
  const comparer = f.comparer === undefined || f.comparer === null || f.comparer === "" ? null : idOpaque(f.comparer) ? f.comparer : false;
  if (seuil === false || comparer === false || ((seuil !== null || tri === "correspondance") && !comparer)) return echec("FIL_CRITERE");
  const m = await controlerMots(ctx, f.mots, (code) => tracerRefusVivier(ctx, code));
  if ("statut" in m) return m;
  await balayerVivier(ctx.dateRef).catch(() => undefined); // purge au passage (filet) ; la lecture filtre de toute façon
  const { base, offres } = await fichesVisibles(ctx.dateRef);
  const comparables = await offresComparables();
  if (comparer && !comparables.some((o) => o.id === comparer)) return echec("FIL_CRITERE");
  // CV des fiches (RG-FIL-21) et correspondance avec l'offre choisie (RG-FIL-22) ; analyse indisponible : recherche d'avant, sans pourcentage
  let cvs = new Map<string, EtatCv>();
  let corr = new Map<string, Correspondance>();
  try {
    cvs = await cvDesFiches(base.map((x) => x.id), LECTURES_PAR_AFFICHAGE);
    if (comparer) corr = correspondances(cvs, await motsClesOffre(comparer, ctx.dateRef));
  } catch { /* analyse indisponible */ }
  const extraits = new Map<string, Morceau[]>();
  let nonCalculeesEcartees = 0;
  const retenues = base
    .filter((x) => etiq.every((e) => x.etiquettes.includes(e)))
    .filter((x) => offresDemandees.length === 0 || offresDemandees.includes(x.offre_origine_id))
    .filter((x) => {
      if (correspond(m.mots, [x.nom, x.prenom, ...(x.competences ?? [])])) return true;
      const texte = texteCherchable(cvs.get(x.id));
      if (!texte || !cvContientMots(texte, m.mots)) return false;
      const e = extraitCv(texte, m.mots);
      if (e) extraits.set(x.id, e);
      return true;
    })
    .filter((x) => {
      if (!comparer || seuil === null) return true;
      const c = corr.get(x.id) ?? ({ etat: "en_cours" } as Correspondance);
      if (atteintSeuil(c, seuil)) return true;
      if (c.etat !== "calcule") { if (f.nonCalculees === true) return true; nonCalculeesEcartees++; }
      return false;
    });
  const parDate = tri === "nom" || tri === "correspondance"
    ? retenues.sort(comparerAlphabetique)
    : retenues.sort((p, q) => (p.date_entree === q.date_entree ? comparerAlphabetique(p, q) : (p.date_entree < q.date_entree ? -1 : 1) * (tri === "entree_asc" ? 1 : -1)));
  const ordonnees = tri === "correspondance" ? trierParCorrespondance(parDate, (x) => corr.get(x.id) ?? { etat: "en_cours" }) : parDate;
  const lignes = ordonnees.map((x): LigneVivier => ({
    id: x.id, nom: x.nom, prenom: x.prenom, etiquettes: x.etiquettes, offreOrigine: offres.get(x.offre_origine_id) ?? "", offreOrigineId: x.offre_origine_id,
    expireLe: x.expire_le, bientot: expireBientot(x.expire_le, ctx.dateRef), etat: x.etat,
    ...(comparer && corr.has(x.id) ? { correspondance: resumer(corr.get(x.id)!) } : {}),
    ...(extraits.has(x.id) ? { extraitCv: extraits.get(x.id)! } : {}),
  }));
  const origines = new Map<string, string>();
  for (const x of base) origines.set(x.offre_origine_id, offres.get(x.offre_origine_id) ?? "");
  return {
    statut: "ok",
    vivier: {
      lignes, total: base.length, expirentBientot: base.filter((x) => expireBientot(x.expire_le, ctx.dateRef)).length,
      purgees30: await compterPurgees(ctx.dateRef),
      offresOrigine: [...origines].map(([id, intitule]) => ({ id, intitule })).sort((p, q) => p.intitule.localeCompare(q.intitule, "fr")),
      offresComparables: comparables, nonCalculeesEcartees,
    },
  };
}

/** RG-FIL-22 : offres proposées dans « Comparer à l'offre » (Publiée ou Brouillon), RH_ADMIN seulement (contrôlé par l'appelant). */
async function offresComparables(): Promise<{ id: string; intitule: string }[]> {
  const o = await admin().from("offres_emploi").select("id, intitule, statut").in("statut", ["publiee", "brouillon"]).limit(5000);
  if (o.error) throw new Error("offres");
  return ((o.data ?? []) as { id: string; intitule: string }[]).map((x) => ({ id: x.id, intitule: x.intitule })).sort((p, q) => p.intitule.localeCompare(q.intitule, "fr"));
}

export interface FicheVivierVue {
  id: string; nom: string; prenom: string; email: string; telephone: string | null; competences: string[]; etiquettes: string[];
  offreOrigine: string; reference: string; dateEntree: string; consentement: { le: string; mode: string; par: string };
  expireLe: string; bientot: boolean; etat: EtatVivier; cv: { type: "pdf" | "lien"; nom: string | null; lien: string | null } | null;
}

/** RG-VIV-05, 14 : fiche minimale. Jamais de motif de refus, de commentaire, de note ni d'historique de la carte d'origine. */
export async function ficheVivier(ctx: CtxRec, ficheId: unknown): Promise<{ statut: "ok"; fiche: FicheVivierVue } | Refus> {
  if (!(await garde(ctx, "vivier_fiche"))) return refuse;
  if (!idOpaque(ficheId)) { await tracerRefusVivier(ctx, "vivier_fiche"); return refuse; }
  const a = admin();
  const f = await a.from("vivier_fiches").select("id, nom, prenom, email, telephone, competences, etiquettes, offre_origine_id, date_entree, consentement_le, consentement_mode, consentement_par, expire_le, cv_type, cv_nom, cv_lien").eq("id", ficheId).maybeSingle();
  if (f.error) throw new Error("fiche");
  const x = f.data as null | (LigneBase & { email: string; telephone: string | null; date_entree: string; consentement_le: string; consentement_mode: string; consentement_par: number; cv_type: "pdf" | "lien" | null; cv_nom: string | null; cv_lien: string | null });
  if (!x || estExpiree(x.expire_le, ctx.dateRef)) { await tracerRefusVivier(ctx, "vivier_fiche_absente"); return refuse; }
  const { base, offres } = await fichesVisibles(ctx.dateRef);
  const etat = base.find((b) => b.id === x.id)?.etat;
  if (!etat) return refuse; // intégrée : purgée au prochain passage
  const p = await a.from("collaborateurs").select("id_collaborateur, nom, prenom").eq("id_collaborateur", x.consentement_par).maybeSingle();
  const par = p.data ? `${(p.data as { prenom: string }).prenom} ${(p.data as { nom: string }).nom}` : String(x.consentement_par);
  return {
    statut: "ok",
    fiche: {
      id: x.id, nom: x.nom, prenom: x.prenom, email: x.email, telephone: x.telephone, competences: x.competences ?? [], etiquettes: x.etiquettes,
      offreOrigine: offres.get(x.offre_origine_id) ?? "", reference: x.offre_origine_id.slice(0, 8).toUpperCase(), dateEntree: x.date_entree,
      consentement: { le: x.consentement_le, mode: x.consentement_mode, par }, expireLe: x.expire_le, bientot: expireBientot(x.expire_le, ctx.dateRef), etat,
      cv: x.cv_type ? { type: x.cv_type, nom: x.cv_nom, lien: x.cv_type === "lien" ? x.cv_lien : null } : null,
    },
  };
}

// ---------------------------------------------------------------------------
// Copie propre du CV (V-01) : le fichier du vivier n'est JAMAIS le fichier de la carte
// ---------------------------------------------------------------------------
async function copierFichier(source: string, chemin: string, destination: string, cheminDestination: string): Promise<void> {
  const a = admin();
  const d = await a.storage.from(source).download(chemin);
  if (d.error || !d.data) throw new Error("copie");
  const octets = new Uint8Array(await d.data.arrayBuffer());
  const u = await a.storage.from(destination).upload(cheminDestination, octets, { contentType: "application/pdf", upsert: false });
  if (u.error) throw new Error("copie");
}
async function supprimerFichier(bucket: string, chemin: string): Promise<boolean> {
  try {
    const r = await admin().storage.from(bucket).remove([chemin]);
    return !r.error;
  } catch { return false; }
}

const messageEchec = (code: string): Echec => echec(code);

export interface SaisieConsentement { accord?: unknown; mode?: unknown; etiquettes?: unknown }

/**
 * RG-VIV-03 à 06 : entrée depuis une carte Refusée. Lit SEULEMENT accord, mode et étiquettes dans la demande : toute autre clé
 * (date du consentement, commentaire, motif, note) est ignorée par construction (CT-VIV-08, 10).
 */
export async function ajouterAuVivier(ctx: CtxRec, carteId: unknown, saisie: SaisieConsentement): Promise<{ statut: "ok"; id: string; expireLe: string } | Refus | Echec> {
  if (!(await garde(ctx, "vivier_ajout"))) return refuse;
  if (!idOpaque(carteId)) { await tracerRefusVivier(ctx, "vivier_ajout"); return refuse; }
  if (saisie?.accord !== true) return echec("VIV_ACCORD");
  if (!estModeAccord(saisie.mode)) return echec("VIV_MODE");
  const ctl = controlerEtiquettes(saisie.etiquettes);
  if (ctl) return echec(ctl);
  await balayerVivier(ctx.dateRef).catch(() => undefined); // une fiche expirée du même e-mail ne doit pas bloquer un nouvel accord (purge au passage)
  const a = admin();
  const c = await a.from("candidatures").select("id, colonne, source, competences, cv_type, cv_chemin, cv_nom, cv_lien").eq("id", carteId).maybeSingle();
  if (c.error) throw new Error("carte");
  if (!c.data) { await tracerRefusVivier(ctx, "vivier_ajout"); return refuse; }
  // RG-INT-14 : une candidature interne n'entre jamais au vivier (la personne reste dans l'entreprise)
  if (c.data.source === "Interne") return echec("INT_VIVIER");
  const carte = c.data as { colonne: string; competences: string[]; cv_type: "pdf" | "lien" | null; cv_chemin: string | null; cv_nom: string | null; cv_lien: string | null };
  if (carte.colonne !== "Refusé") return echec("VIV_CARTE_NON_REFUSEE");
  // RG-FIL-16 point 11 (d) : une compétence sensible déjà en base n'est jamais copiée au vivier ; rien n'est supprimé ni modifié en silence.
  if (positionCompetenceSensible(carte.competences ?? []) !== null) {
    await tracerRefus(ctx, "mot_exclu:saisie", null, null);
    return echec("FIL_A_REFORMULER");
  }
  let copie: string | null = null;
  if (carte.cv_type === "pdf" && carte.cv_chemin) {
    copie = `${crypto.randomUUID()}.pdf`;
    await copierFichier(BUCKET_CV, carte.cv_chemin, BUCKET_VIVIER, copie);
  }
  let r: Awaited<ReturnType<typeof rpc>>;
  try {
    r = await rpc("viv_ajouter", {
      p_carte: carteId, p_mode: saisie.mode, p_etiquettes: saisie.etiquettes, p_jour: ctx.dateRef, p_auteur: ctx.moi.id, p_libelle: ctx.libelle,
      p_cv_type: carte.cv_type, p_cv_chemin: copie, p_cv_nom: carte.cv_type === "pdf" ? carte.cv_nom : null, p_cv_lien: carte.cv_type === "lien" ? carte.cv_lien : null,
    });
  } catch (e) {
    if (copie) await supprimerFichier(BUCKET_VIVIER, copie);
    throw e;
  }
  if (!r.ok) { if (copie) await supprimerFichier(BUCKET_VIVIER, copie); return messageEchec(String(r.code)); }
  return { statut: "ok", id: String(r.id), expireLe: String(r.expire_le) };
}

export async function modifierEtiquettes(ctx: CtxRec, ficheId: unknown, etiquettes: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!(await garde(ctx, "vivier_etiquettes"))) return refuse;
  if (!idOpaque(ficheId)) { await tracerRefusVivier(ctx, "vivier_etiquettes"); return refuse; }
  const ctl = controlerEtiquettes(etiquettes);
  if (ctl) return echec(ctl);
  const r = await rpc("viv_modifier_etiquettes", { p_fiche: ficheId, p_etiquettes: etiquettes, p_jour: ctx.dateRef, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) { if (r.code === "VIV_INTROUVABLE") { await tracerRefusVivier(ctx, "vivier_etiquettes"); return refuse; } return messageEchec(String(r.code)); }
  return { statut: "ok" };
}

/** RG-VIV-10 : nouveau consentement complet (case + mode), jamais automatique ; impossible sur une fiche expirée. */
export async function renouvelerConsentement(ctx: CtxRec, ficheId: unknown, saisie: SaisieConsentement): Promise<{ statut: "ok"; expireLe: string } | Refus | Echec> {
  if (!(await garde(ctx, "vivier_renouvellement"))) return refuse;
  if (!idOpaque(ficheId)) { await tracerRefusVivier(ctx, "vivier_renouvellement"); return refuse; }
  if (saisie?.accord !== true) return echec("VIV_ACCORD");
  if (!estModeAccord(saisie.mode)) return echec("VIV_MODE");
  const r = await rpc("viv_renouveler", { p_fiche: ficheId, p_mode: saisie.mode, p_jour: ctx.dateRef, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) { if (r.code === "VIV_INTROUVABLE") { await tracerRefusVivier(ctx, "vivier_renouvellement"); return refuse; } return messageEchec(String(r.code)); }
  return { statut: "ok", expireLe: String(r.expire_le) };
}

/** RG-VIV-12 : retrait immédiat. Le fichier du CV est supprimé D'ABORD ; la fiche ne l'est que si le fichier l'est aussi. La carte d'origine n'est pas touchée. */
export async function retirerDuVivier(ctx: CtxRec, ficheId: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!(await garde(ctx, "vivier_retrait"))) return refuse;
  if (!idOpaque(ficheId)) { await tracerRefusVivier(ctx, "vivier_retrait"); return refuse; }
  const f = await admin().from("vivier_fiches").select("id, cv_type, cv_chemin").eq("id", ficheId).maybeSingle();
  if (f.error) throw new Error("fiche");
  if (!f.data) { await tracerRefusVivier(ctx, "vivier_retrait"); return refuse; }
  const x = f.data as { cv_type: string | null; cv_chemin: string | null };
  const fichier = x.cv_type === "pdf" && x.cv_chemin ? ((await supprimerFichier(BUCKET_VIVIER, x.cv_chemin)) ? "oui" : "non") : "sans_cv";
  const r = await rpc("viv_supprimer", { p_fiche: ficheId, p_motif: "retrait", p_fichier: fichier, p_jour: ctx.dateRef, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) return messageEchec(String(r.code));
  return { statut: "ok" };
}

/** RG-VIV-14, V-05 : adresse temporaire de 60 secondes, créée APRÈS le contrôle ; jamais enregistrée ni journalisée ; chemin relu en base, jamais reçu du navigateur. */
export async function adresseTemporaireCvVivier(ctx: CtxRec, ficheId: unknown): Promise<{ statut: "ok"; url: string } | Refus> {
  if (!(await garde(ctx, "vivier_cv"))) return refuse;
  if (!idOpaque(ficheId)) { await tracerRefusVivier(ctx, "vivier_cv"); return refuse; }
  const f = await admin().from("vivier_fiches").select("cv_type, cv_chemin, expire_le").eq("id", ficheId).maybeSingle();
  if (f.error) throw new Error("fiche");
  const x = f.data as null | { cv_type: string | null; cv_chemin: string | null; expire_le: string };
  if (!x || estExpiree(x.expire_le, ctx.dateRef) || x.cv_type !== "pdf" || !x.cv_chemin) { await tracerRefusVivier(ctx, "vivier_cv"); return refuse; }
  const s = await admin().storage.from(BUCKET_VIVIER).createSignedUrl(x.cv_chemin, 60);
  if (s.error || !s.data) throw new Error("adresse");
  return { statut: "ok", url: s.data.signedUrl };
}

// ---------------------------------------------------------------------------
// Réactivation (RG-VIV-08, V-02) : nouvelle candidature « Nouveau », source « Vivier », copie propre du CV
// ---------------------------------------------------------------------------
/** Offres Publiées proposables (ordre alphabétique, aucune suggestion : RG-VIV-13). */
export async function offresPubliees(ctx: CtxRec): Promise<{ statut: "ok"; offres: { id: string; intitule: string }[] } | Refus> {
  if (!(await garde(ctx, "vivier_offres"))) return refuse;
  const o = await admin().from("offres_emploi").select("id, intitule").eq("statut", "publiee").limit(1000);
  if (o.error) throw new Error("offres");
  return { statut: "ok", offres: ((o.data ?? []) as { id: string; intitule: string }[]).sort((a, b) => a.intitule.localeCompare(b.intitule, "fr")) };
}

export interface SaisieReactivation { offreId?: unknown; interetConfirme?: unknown }

export async function reactiverVersOffre(ctx: CtxRec, ficheId: unknown, saisie: SaisieReactivation): Promise<{ statut: "ok"; carteId: string; offreId: string; clotureDepassee: boolean } | Refus | Echec> {
  if (!(await garde(ctx, "vivier_reactivation"))) return refuse;
  if (!idOpaque(ficheId)) { await tracerRefusVivier(ctx, "vivier_reactivation"); return refuse; }
  if (saisie?.interetConfirme !== true) return echec("VIV_INTERET");
  if (!idOpaque(saisie.offreId)) return echec("VIV_OFFRE");
  const offreId = saisie.offreId;
  const a = admin();
  const f = await a.from("vivier_fiches").select("id, nom, prenom, competences, cv_type, cv_chemin, cv_nom, cv_lien, expire_le").eq("id", ficheId).maybeSingle();
  if (f.error) throw new Error("fiche");
  const x = f.data as null | { nom: string; prenom: string; competences: string[]; cv_type: "pdf" | "lien" | null; cv_chemin: string | null; cv_nom: string | null; cv_lien: string | null; expire_le: string };
  if (!x) { await tracerRefusVivier(ctx, "vivier_reactivation"); return refuse; }
  if (estExpiree(x.expire_le, ctx.dateRef)) return echec("VIV_EXPIREE", { message: `Le consentement a expiré le ${dateFr(x.expire_le)} : la fiche ne peut plus être utilisée.` });
  // RG-FIL-16 point 11 : la réactivation crée une candidature avec les compétences de la fiche ; un libellé sensible déjà en base la refuse (aucune suppression silencieuse).
  const sensible = positionCompetenceSensible(x.competences ?? []);
  if (sensible !== null) {
    await tracerRefus(ctx, "mot_exclu:saisie", null, null);
    const message = (x.competences ?? []).length > 1 ? `${texteCode("FIL_MOT_SENSIBLE")} Vérifie la compétence n° ${sensible}.` : texteCode("FIL_MOT_SENSIBLE");
    return echec("FIL_MOT_SENSIBLE", { message });
  }
  let copie: string | null = null;
  if (x.cv_type === "pdf" && x.cv_chemin) {
    copie = `${offreId}/${crypto.randomUUID()}.pdf`;
    await copierFichier(BUCKET_VIVIER, x.cv_chemin, BUCKET_CV, copie);
  }
  let r: Awaited<ReturnType<typeof rpc>>;
  try {
    r = await rpc("viv_reactiver", {
      p_fiche: ficheId, p_offre: offreId, p_jour: ctx.dateRef, p_interet: true, p_auteur: ctx.moi.id, p_libelle: ctx.libelle,
      p_cv_type: x.cv_type, p_cv_chemin: copie, p_cv_nom: x.cv_type === "pdf" ? x.cv_nom : null, p_cv_lien: x.cv_type === "lien" ? x.cv_lien : null,
    });
  } catch (e) {
    if (copie) await supprimerFichier(BUCKET_CV, copie);
    throw e;
  }
  if (!r.ok) {
    if (copie) await supprimerFichier(BUCKET_CV, copie);
    const code = String(r.code);
    if (code === "REC_DOUBLON") return echec(code, { message: `${x.prenom} ${x.nom} a déjà candidaté à cette offre. Choisis une autre offre.` });
    if (code === "REC_OFFRE_NON_PUBLIEE") return echec(code, { message: "Cette offre n'est plus publiée. Choisis-en une autre." });
    if (code === "REC_AVANT_PUBLICATION") return echec(code, { message: "Cette offre n'est pas encore publiée à cette date. Choisis-en une autre." });
    if (code === "VIV_INTROUVABLE") { await tracerRefusVivier(ctx, "vivier_reactivation"); return refuse; }
    return messageEchec(code);
  }
  return { statut: "ok", carteId: String(r.id), offreId, clotureDepassee: r.cloture_depassee === true };
}

/** Le vivier d'une personne pour la fiche candidat (RH en vue RH seulement) : « Ajouter » possible, ou « Dans le vivier jusqu'au … ». */
export async function etatVivierCarte(ctx: CtxRec, email: string, colonne: string): Promise<{ genre: "possible" } | { genre: "dedans"; jusqua: string } | null> {
  if (!ctx.estRh || colonne !== "Refusé") return null;
  const f = await admin().from("vivier_fiches").select("email, expire_le").limit(5000);
  if (f.error) throw new Error("vivier");
  const x = ((f.data ?? []) as { email: string; expire_le: string }[]).find((y) => y.email.toLowerCase() === email.toLowerCase() && !estExpiree(y.expire_le, ctx.dateRef));
  return x ? { genre: "dedans", jusqua: x.expire_le } : { genre: "possible" };
}

// ---------------------------------------------------------------------------
// Compteur et purge (RG-VIV-10, 11)
// ---------------------------------------------------------------------------
export async function compterPurgees(jour: string): Promise<number> {
  const j = await admin().from("journal_vivier").select("jour, evenement, fiche_supprimee").eq("evenement", "purge").limit(20000);
  if (j.error) throw new Error("journal");
  const debut = ajouterJours(jour, -30);
  return ((j.data ?? []) as { jour: string; fiche_supprimee: boolean | null }[]).filter((x) => x.fiche_supprimee === true && x.jour > debut && x.jour <= jour).length;
}
/** Purge opportuniste (à l'ouverture de l'onglet) : même traitement que la tâche planifiée, jamais bloquant pour la lecture. */
export async function balayerVivier(jour: string): Promise<number> {
  return (await purgerVivier(jour)).purgees;
}

/**
 * RG-VIV-11, D-110 : purge RÉELLE de la fiche ET de son fichier CV. Appelée par la tâche planifiée quotidienne (route protégée par un secret) et,
 * en filet, à l'ouverture de l'onglet. `jour` = jour de référence AAAA-MM-JJ (Europe/Paris) : un test peut l'injecter, jamais le navigateur.
 * Ordre (rgpd §5.2 point 4) : le fichier d'abord, la fiche ensuite ; si le fichier ne part pas, la fiche reste, la trace dit « non » et le
 * passage suivant recommence. Le journal ne reçoit que des identifiants opaques, des codes et « oui / non ».
 */
export async function purgerVivier(jour: string): Promise<{ purgees: number; echecs: number }> {
  const a = admin();
  const l = await a.rpc("viv_a_purger", { p_jour: jour });
  if (l.error || !Array.isArray(l.data)) throw new Error("purge");
  let purgees = 0;
  let echecs = 0;
  for (const x of l.data as { id: string; cv_chemin: string | null; motif: "expiration" | "integration" }[]) {
    const fichier = x.cv_chemin ? ((await supprimerFichier(BUCKET_VIVIER, x.cv_chemin)) ? "oui" : "non") : "sans_cv";
    const r = await rpc("viv_supprimer", { p_fiche: x.id, p_motif: x.motif, p_fichier: fichier, p_jour: jour, p_auteur: null, p_libelle: "Système" });
    if (r.ok) purgees++; else if (r.code === "VIV_FICHIER") echecs++;
  }
  return { purgees, echecs };
}

/** Contrôles de cohérence en NOMBRES seulement (rgpd §5.2 point 3) : fiches expirées encore présentes (doit valoir 0) ; fichiers sans fiche. */
export async function controlesCoherenceVivier(jour: string): Promise<{ expireesPresentes: number; fichiersOrphelins: number; fichiers: number; fichesAvecCv: number }> {
  const a = admin();
  const f = await a.from("vivier_fiches").select("expire_le, cv_chemin").limit(20000);
  if (f.error) throw new Error("vivier");
  const fiches = (f.data ?? []) as { expire_le: string; cv_chemin: string | null }[];
  const liste = await a.storage.from(BUCKET_VIVIER).list("", { limit: 10000 });
  if (liste.error) throw new Error("stockage");
  const noms = new Set((liste.data ?? []).map((x: { name: string }) => x.name));
  const avecCv = new Set(fiches.map((x) => x.cv_chemin).filter((x): x is string => !!x));
  return {
    expireesPresentes: fiches.filter((x) => estExpiree(x.expire_le, jour)).length,
    fichiersOrphelins: [...noms].filter((n) => !avecCv.has(n)).length,
    fichiers: noms.size, fichesAvecCv: avecCv.size,
  };
}
