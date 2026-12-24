/**
 * Dossier d'arrivée de la personne recrutée (D-265, RG-REC-109 à 115). SERVEUR UNIQUEMENT.
 * Deux côtés : la PERSONNE (futur collaborateur : « Mon arrivée ») et le RH_ADMIN (bloc « Dossier d'arrivée »). Le manager n'a aucun accès (D-248).
 * - L'identité de la personne vient de la session ; l'identifiant du dossier n'est JAMAIS pris dans la requête.
 * - Lien et code : générés ici, stockés HACHÉS, jamais écrits dans la trace ni affichés au RH.
 * - Pièces : espace privé « justificatifs-dpae », nom aléatoire, type vérifié par le contenu, adresse temporaire de 60 s.
 */
import { equipe, premiereSemaineVisible, programmePremierJour, type Collegue } from "./premiere-semaine-regles";
import { createHash, randomBytes, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import { ajouterJours } from "@/lib/absences/calendrier";
import { dateDuJourParis } from "@/lib/import/outils";
import { adminServeur } from "@/lib/supabase/admin";
import { clientServeur } from "@/lib/supabase/serveur";
import { charger } from "./onboarding";
import { admin, echec, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { accueilArrivant, accueilPourEquipe, type AccueilVue } from "./accueil";
import {
  type StatutPiece, alerteDpae, accuses, estDocumentAccueil, type AccuseVue, controlerFichier, controlerInfos, estTypeJustificatif, etatDossier, finValiditeLien, libelleJustificatif, piecesObligatoires, ESSAIS_CODE_MAX, TYPE_MIME, TYPES_JUSTIFICATIF,
  VALIDITE_LIEN_JOURS, type NiveauAlerteDpae, type StatutDossier, type TypeJustificatif,
} from "./arrivee-regles";
import { courrielCode, courrielLien } from "./arrivee-courriels";
import { envoyerCourriels, modeEnvoi, type ModeEnvoi } from "./courriel";

const BUCKET = "justificatifs-dpae";
const hacher = (v: string) => createHash("sha256").update(v).digest("hex");
const egaux = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// ---------------------------------------------------------------------------
// Côté personne : contexte « futur collaborateur »
// ---------------------------------------------------------------------------
export interface FuturCtx { onboardingId: string; idCollaborateur: number; prenom: string; nom: string; dateRef: string; arrivee: string; libelle: string }

/**
 * La personne connectée est-elle un futur collaborateur (fiche créée, date d'embauche à venir, dossier d'arrivée existant) ?
 * Relu en base à CHAQUE demande. Toute autre situation : « autre » (refus par défaut).
 */
export async function contexteFutur(): Promise<{ etat: "futur"; f: FuturCtx } | { etat: "autre" }> {
  try {
    const sb = await clientServeur();
    const { data: u } = await sb.auth.getUser();
    if (!u.user) return { etat: "autre" };
    const a = admin();
    const dateRef = dateDuJourParis();
    const c = await a.from("collaborateurs").select("id_collaborateur, prenom, nom, date_embauche").eq("auth_user_id", u.user.id).maybeSingle();
    if (c.error || !c.data || c.data.date_embauche <= dateRef) return { etat: "autre" };
    const o = await a.from("onboardings").select("id, date_arrivee").eq("id_collaborateur", c.data.id_collaborateur).maybeSingle();
    if (o.error || !o.data) return { etat: "autre" };
    return { etat: "futur", f: { onboardingId: o.data.id, idCollaborateur: c.data.id_collaborateur, prenom: c.data.prenom, nom: c.data.nom, dateRef, arrivee: c.data.date_embauche, libelle: `${c.data.prenom} ${c.data.nom}` } };
  } catch {
    return { etat: "autre" };
  }
}

/** Pour la connexion : cette identité de connexion est-elle celle d'un futur collaborateur (D-265) ? Jamais d'erreur : en cas de doute, « non ». */
export async function estFuturCollaborateur(authId: string): Promise<boolean> {
  try {
    const a = admin();
    const c = await a.from("collaborateurs").select("id_collaborateur, date_embauche").eq("auth_user_id", authId).maybeSingle();
    if (c.error || !c.data || c.data.date_embauche <= dateDuJourParis()) return false;
    const o = await a.from("onboardings").select("id").eq("id_collaborateur", c.data.id_collaborateur).maybeSingle();
    return !o.error && !!o.data;
  } catch {
    return false;
  }
}

export interface PieceVue { type: TypeJustificatif; libelle: string; present: boolean; statut: StatutPiece | null; motifRefus: string | null; verifieLe: string | null }
export interface DossierPersonne {
  /** D-683 : jours avant l'arrivée (négatif ou nul : arrivée atteinte). */ joursAvant: number;
  prenom: string; nom: string; naissance: string;
  entreprise: { poste: string; service: string; contrat: string; arrivee: string; manager: string | null; email: string };
  statut: StatutDossier; infosConfirmees: boolean; sejour: boolean; infosModifiees: string | null; motifReouverture: string | null;
  pieces: PieceVue[]; obligatoires: TypeJustificatif[];
  /** D-684 : mot du manager (validé), matériel, photo. */ accueil: AccueilVue;
  /** D-303 (RG-ONB-SEM-01, 02) : « Ma première semaine », à partir de J-7 ; null avant. */
  /** D-316 : accusés de lecture des documents d'accueil. */ accuses: AccuseVue[];
  semaine: { programme: string[]; manager: Collegue | null; parrain: Collegue | null; equipe: Collegue[] } | null;
}

/** Lecture tolérante : sans la migration 34, aucun accusé n'est enregistré. */
async function lireAccuses(onboardingId: string): Promise<AccuseVue[]> {
  const r = await admin().from("rec_accuses_lecture").select("document, lu_le").eq("onboarding_id", onboardingId).limit(10);
  return accuses(r.error ? [] : ((r.data ?? []) as { document: string; lu_le: string }[]));
}

export async function accuserLecture(f: FuturCtx, document: unknown): Promise<{ statut: "ok" } | Echec> {
  if (!estDocumentAccueil(document)) return echec("REC_ERREUR");
  const r = await rpc("rec_accuser_lecture", { p_onboarding: f.onboardingId, p_document: document, p_auteur: f.idCollaborateur, p_libelle: f.libelle });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

async function lignesDossier(onboardingId: string) {
  const a = admin();
  const ob = await a.from("onboardings").select("id, date_arrivee, id_collaborateur, dossier_statut, acces_envoye_le, infos_confirmees_le, infos_modifiees, sejour_concerne, transmis_le, rouvert_motif, dpae_le").eq("id", onboardingId).single();
  if (ob.error || !ob.data) throw new Error("dossier");
  const j = await a.from("onboarding_justificatifs").select("type, statut, motif_refus, verifie_le").eq("onboarding_id", onboardingId).limit(10);
  if (j.error) throw new Error("justificatifs");
  const detail = new Map((j.data ?? []).map((x) => [x.type as TypeJustificatif, { statut: x.statut as StatutPiece, motif: (x.motif_refus as string | null) ?? null, le: (x.verifie_le as string | null) ?? null }]));
  return { ob: ob.data, presents: new Set((j.data ?? []).map((x) => x.type as TypeJustificatif)), detail };
}
const pieces = (sejour: boolean, presents: Set<TypeJustificatif>, detail: Map<TypeJustificatif, { statut: StatutPiece; motif: string | null; le: string | null }>): PieceVue[] =>
  TYPES_JUSTIFICATIF.filter((t) => t.type !== "sejour" || sejour || presents.has("sejour")).map((t) => ({ type: t.type, libelle: t.libelle, present: presents.has(t.type), statut: detail.get(t.type)?.statut ?? null, motifRefus: detail.get(t.type)?.motif ?? null, verifieLe: detail.get(t.type)?.le ?? null }));

/** RG-REC-111 : la personne voit SES informations ; jamais le salaire, ni le lieu de travail, ni les autres dossiers. */
export async function monDossier(f: FuturCtx): Promise<DossierPersonne> {
  const a = admin();
  const { ob, presents, detail } = await lignesDossier(f.onboardingId);
  const c = await a.from("collaborateurs").select("nom, prenom, date_naissance, intitule_poste, code_service, type_contrat, email, id_manager").eq("id_collaborateur", f.idCollaborateur).single();
  if (c.error || !c.data) throw new Error("collaborateur");
  let manager: string | null = null;
  if (c.data.id_manager) {
    const m = await a.from("collaborateurs").select("prenom, nom").eq("id_collaborateur", c.data.id_manager).maybeSingle();
    if (m.data) manager = `${m.data.prenom} ${m.data.nom}`;
  }
  // D-303 (RG-ONB-SEM-01, 02) : à partir de J-7 seulement ; collègues du même manager (prénom, nom, poste), rien d'autre
  let semaine: DossierPersonne["semaine"] = null;
  if (premiereSemaineVisible(f.dateRef, ob.date_arrivee)) {
    let chef: Collegue | null = null;
    let collegues: Collegue[] = [];
    if (c.data.id_manager) {
      const [m, e] = await Promise.all([
        a.from("collaborateurs").select("prenom, nom, intitule_poste").eq("id_collaborateur", c.data.id_manager).maybeSingle(),
        a.from("collaborateurs").select("id_collaborateur, prenom, nom, intitule_poste, date_embauche, date_fin_contrat").eq("id_manager", c.data.id_manager).limit(200),
      ]);
      if (m.data) chef = { prenom: m.data.prenom, nom: m.data.nom, poste: m.data.intitule_poste ?? "" };
      collegues = equipe(((e.data ?? []) as { id_collaborateur: number; prenom: string; nom: string; intitule_poste: string | null; date_embauche: string | null; date_fin_contrat: string | null }[])
        .map((x) => ({ id: x.id_collaborateur, prenom: x.prenom, nom: x.nom, poste: x.intitule_poste, embauche: x.date_embauche, fin: x.date_fin_contrat })), f.idCollaborateur, f.dateRef);
    }
    // D-303 (RG-ONB-PAR-01) : parrain, s'il est choisi (lecture tolérante tant que la migration 30 n'est pas appliquée)
    let parrain: Collegue | null = null;
    const po = await a.from("onboardings").select("parrain_id").eq("id", f.onboardingId).maybeSingle();
    const pid = !po.error && po.data ? (po.data as { parrain_id: number | null }).parrain_id : null;
    if (pid) {
      const pp = await a.from("collaborateurs").select("prenom, nom, intitule_poste").eq("id_collaborateur", pid).maybeSingle();
      if (pp.data) parrain = { prenom: pp.data.prenom, nom: pp.data.nom, poste: pp.data.intitule_poste ?? "" };
    }
    semaine = { programme: programmePremierJour(), manager: chef, parrain, equipe: collegues };
  }
  const lus = await lireAccuses(f.onboardingId);
  return {
    semaine, accuses: lus, joursAvant: Math.round((Date.parse(`${ob.date_arrivee}T00:00:00Z`) - Date.parse(`${f.dateRef}T00:00:00Z`)) / 86400000),
    prenom: c.data.prenom, nom: c.data.nom, naissance: c.data.date_naissance ?? "", /* D-569 : peut être absente, la personne la saisit */
    entreprise: { poste: c.data.intitule_poste, service: c.data.code_service, contrat: c.data.type_contrat, arrivee: ob.date_arrivee, manager, email: c.data.email },
    statut: ob.dossier_statut as StatutDossier, infosConfirmees: ob.infos_confirmees_le !== null, sejour: ob.sejour_concerne, infosModifiees: ob.infos_modifiees, motifReouverture: ob.rouvert_motif,
    pieces: pieces(ob.sejour_concerne, presents, detail), obligatoires: piecesObligatoires(ob.sejour_concerne), accueil: await accueilArrivant(f),
  };
}

export async function modifierMesInfos(f: FuturCtx, brut: Record<string, unknown>): Promise<{ statut: "ok" } | Echec> {
  const c = controlerInfos(brut, f.arrivee);
  if (!c.valeurs) return echec("ONB_VALIDATION", { message: "Certaines informations sont à corriger.", champs: c.erreurs });
  const r = await rpc("rec_arrivee_modifier_infos", { p_onboarding: f.onboardingId, p_nom: c.valeurs.nom, p_prenom: c.valeurs.prenom, p_naissance: c.valeurs.naissance, p_auteur: f.idCollaborateur, p_libelle: f.libelle });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

export async function confirmerMesInfos(f: FuturCtx, sejour: unknown): Promise<{ statut: "ok" } | Echec> {
  const n = await admin().from("collaborateurs").select("date_naissance").eq("id_collaborateur", f.idCollaborateur).single();
  if (!n.error && n.data && !n.data.date_naissance) return echec("ONB_NAISSANCE_MANQUANTE"); // D-569
  const r = await rpc("rec_arrivee_confirmer", { p_onboarding: f.onboardingId, p_sejour: sejour === true });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

export async function deposerJustificatif(f: FuturCtx, type: unknown, octets: Uint8Array): Promise<{ statut: "ok" } | Echec> {
  if (!estTypeJustificatif(type)) return echec("ONB_INTROUVABLE");
  const ctl = controlerFichier(octets);
  if (!ctl.ok) return echec(ctl.code);
  const a = admin();
  const chemin = `${randomUUID()}.${ctl.genre}`;
  const up = await a.storage.from(BUCKET).upload(chemin, octets, { contentType: TYPE_MIME[ctl.genre], upsert: false });
  if (up.error) return echec("ONB_FICHIER_ECHEC");
  try {
    const r = await rpc("rec_arrivee_deposer", { p_onboarding: f.onboardingId, p_type: type, p_chemin: chemin, p_taille: octets.length, p_auteur: f.idCollaborateur, p_libelle: f.libelle });
    if (!r.ok) { await a.storage.from(BUCKET).remove([chemin]).catch(() => undefined); return echec(r.code); }
    if (typeof r.ancien === "string") await a.storage.from(BUCKET).remove([r.ancien]).catch(() => undefined);
    return { statut: "ok" };
  } catch {
    await a.storage.from(BUCKET).remove([chemin]).catch(() => undefined);
    return echec("ONB_FICHIER_ECHEC");
  }
}

export async function retirerJustificatif(f: FuturCtx, type: unknown): Promise<{ statut: "ok" } | Echec> {
  if (!estTypeJustificatif(type)) return echec("ONB_INTROUVABLE");
  const r = await rpc("rec_arrivee_retirer", { p_onboarding: f.onboardingId, p_type: type, p_auteur: f.idCollaborateur, p_libelle: f.libelle });
  if (!r.ok) return echec(r.code);
  if (typeof r.ancien === "string") await admin().storage.from(BUCKET).remove([r.ancien]).catch(() => undefined);
  return { statut: "ok" };
}

export async function transmettreMonDossier(f: FuturCtx): Promise<{ statut: "ok" } | Echec> {
  const r = await rpc("rec_arrivee_transmettre", { p_onboarding: f.onboardingId, p_auteur: f.idCollaborateur, p_libelle: f.libelle });
  return r.ok ? { statut: "ok" } : echec(r.code, Array.isArray(r.manquants) ? { manquants: (r.manquants as string[]).map((t) => libelleJustificatif(t as TypeJustificatif)) } : {});
}

async function adresse(onboardingId: string, type: unknown): Promise<string | null> {
  if (!estTypeJustificatif(type)) return null;
  const a = admin();
  const j = await a.from("onboarding_justificatifs").select("chemin").eq("onboarding_id", onboardingId).eq("type", type).maybeSingle();
  if (j.error) throw new Error("justificatif");
  if (!j.data) return null;
  const s = await a.storage.from(BUCKET).createSignedUrl(j.data.chemin, 60);
  return s.error || !s.data ? null : s.data.signedUrl;
}
export async function monJustificatif(f: FuturCtx, type: unknown): Promise<{ statut: "ok"; url: string } | Refus> {
  const url = await adresse(f.onboardingId, type);
  return url ? { statut: "ok", url } : refuse;
}

// ---------------------------------------------------------------------------
// Activation de l'accès (public : lien + code), RG-REC-110
// ---------------------------------------------------------------------------
export async function activerAcces(jeton: unknown, code: unknown, motDePasse: unknown): Promise<{ statut: "ok"; identifiant: string } | Echec> {
  if (typeof jeton !== "string" || !/^[A-Za-z0-9_-]{20,100}$/.test(jeton)) return echec("ONB_LIEN");
  const a = admin();
  const h = hacher(jeton);
  // limite d'essais par lien, en plus du compteur de codes faux
  const deb = await a.rpc("consommer_debit", { p_cle: `activation:${h.slice(0, 24)}`, p_max: 10 });
  if (deb.data !== true) return echec("ONB_LIEN");
  const r = await a.from("onboarding_acces").select("onboarding_id, code_hash, expire_le, essais, utilise_le, invalide").eq("lien_hash", h).maybeSingle();
  if (r.error) throw new Error("acces");
  if (!r.data || r.data.invalide || r.data.utilise_le || new Date(r.data.expire_le).getTime() < Date.now()) return echec("ONB_LIEN");
  const bon = typeof code === "string" && /^\d{6}$/.test(code.trim()) && egaux(hacher(code.trim()), r.data.code_hash);
  if (!bon) {
    const essais = r.data.essais + 1;
    await a.from("onboarding_acces").update({ essais, invalide: essais >= ESSAIS_CODE_MAX }).eq("onboarding_id", r.data.onboarding_id);
    return echec(essais >= ESSAIS_CODE_MAX ? "ONB_LIEN" : "ONB_CODE");
  }
  if (typeof motDePasse !== "string" || motDePasse.length < 12 || motDePasse.length > 72) return echec("ONB_MOT_DE_PASSE");
  const ob = await a.from("onboardings").select("id_collaborateur").eq("id", r.data.onboarding_id).single();
  const c = ob.data?.id_collaborateur ? await a.from("collaborateurs").select("auth_user_id, email, prenom, nom, id_collaborateur").eq("id_collaborateur", ob.data.id_collaborateur).single() : null;
  const adm = adminServeur();
  if (!c?.data?.auth_user_id || !adm) return echec("ONB_LIEN");
  const maj = await adm.auth.admin.updateUserById(c.data.auth_user_id, { password: motDePasse, ban_duration: "none" });
  if (maj.error) return echec("ONB_MOT_DE_PASSE", { message: "Ce mot de passe n'est pas accepté. Choisis-en un autre, plus difficile à deviner." });
  await a.from("onboarding_acces").update({ utilise_le: new Date().toISOString(), invalide: true }).eq("onboarding_id", r.data.onboarding_id);
  await a.rpc("rec_tracer", { p_evenement: "acces_arrivee_active", p_auteur: c.data.id_collaborateur, p_libelle: `${c.data.prenom} ${c.data.nom}`, p_offre: null, p_carte: null, p_detail: null });
  return { statut: "ok", identifiant: c.data.email };
}

// ---------------------------------------------------------------------------
// Côté RH_ADMIN
// ---------------------------------------------------------------------------
export interface DossierRhVue {
  collaborateurCree: boolean; arriveeFuture: boolean; etat: ReturnType<typeof etatDossier>; statut: StatutDossier; accesEnvoyeLe: string | null;
  infosConfirmees: boolean; infosModifiees: string | null; pieces: PieceVue[]; motifReouverture: string | null; transmisLe: string | null; dpaeLe: string | null;
  alerte: { niveau: NiveauAlerteDpae; jours: number } | null; mode: ModeEnvoi;
  /** D-316 : accusés de lecture (RH). */ accuses: AccuseVue[];
  courriels: { id: string; destinataire: string; objet: string; corps: string; creeLe: string }[];
  /** D-684 : mot du manager (brouillon compris, à valider), matériel choisi, photo. */ accueil: AccueilVue;
}

/** RH_ADMIN seul : `charger` contrôle le droit sur l'offre, puis on exige l'accès « rh ». */
async function chargerRh(ctx: CtxRec, onboardingId: unknown, action: string) {
  const l = await charger(ctx, onboardingId, "onboarding_ecriture");
  if (!l || l.acces !== "rh" || !ctx.estRh) { if (l) await tracerRefus(ctx, action, l.offre.id, l.carte.id); return null; }
  return l;
}

export async function dossierRh(ctx: CtxRec, onboardingId: unknown): Promise<{ statut: "ok"; dossier: DossierRhVue } | Refus> {
  const l = await chargerRh(ctx, onboardingId, "dossier_arrivee_lecture");
  if (!l) return refuse;
  const { ob, presents, detail } = await lignesDossier(l.ob.id);
  const mode = modeEnvoi();
  let courriels: DossierRhVue["courriels"] = [];
  if (mode === "demo") {
    const c = await admin().from("courriels_demo").select("id, destinataire, objet, corps, cree_le").eq("onboarding_id", l.ob.id).order("cree_le", { ascending: false }).limit(6);
    if (c.error) throw new Error("courriels");
    courriels = (c.data ?? []).map((x) => ({ id: x.id, destinataire: x.destinataire, objet: x.objet, corps: x.corps, creeLe: x.cree_le }));
  }
  const cree = ob.id_collaborateur !== null;
  const statut = ob.dossier_statut as StatutDossier;
  return {
    statut: "ok",
    dossier: {
      collaborateurCree: cree, arriveeFuture: ob.date_arrivee > ctx.dateRef, etat: etatDossier({ accesEnvoye: ob.acces_envoye_le !== null, statut }), statut, accesEnvoyeLe: ob.acces_envoye_le,
      infosConfirmees: ob.infos_confirmees_le !== null, infosModifiees: ob.infos_modifiees, pieces: pieces(ob.sejour_concerne, presents, detail), motifReouverture: ob.rouvert_motif,
      transmisLe: ob.transmis_le, dpaeLe: ob.dpae_le, alerte: cree ? alerteDpae(ob.date_arrivee, ctx.dateRef, statut) : null, mode, courriels, accuses: await lireAccuses(l.ob.id), accueil: (await accueilPourEquipe(ctx, l.ob.id)) ?? { mot: null, motStatut: null, materiel: null, photo: false },
    },
  };
}

function baseSite(): string {
  const u = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://gouvernance-it-projet.vercel.app");
  return u.replace(/\/$/, "");
}

export async function envoyerAcces(ctx: CtxRec, onboardingId: unknown): Promise<{ statut: "ok"; mode: ModeEnvoi } | Refus | Echec> {
  const l = await chargerRh(ctx, onboardingId, "dossier_arrivee_acces");
  if (!l) return refuse;
  if (l.ob.id_collaborateur === null) return echec("ONB_PAS_DE_COMPTE");
  const a = admin();
  const [cand, col] = await Promise.all([
    a.from("candidatures").select("email").eq("id", l.carte.id).single(),
    a.from("collaborateurs").select("email, prenom").eq("id_collaborateur", l.ob.id_collaborateur).single(),
  ]);
  if (cand.error || col.error || !cand.data || !col.data) throw new Error("acces");
  if (!cand.data.email || !/^[^\s@]+@[^\s@]+$/.test(cand.data.email)) return echec("ONB_ADRESSE_PERSO");
  const jeton = randomBytes(32).toString("base64url");
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const fin = finValiditeLien(ctx.dateRef, l.ob.date_arrivee);
  const lien = courrielLien({ prenom: col.data.prenom, identifiant: col.data.email, lien: `${baseSite()}/activer/${jeton}`, jours: VALIDITE_LIEN_JOURS });
  const cod = courrielCode({ prenom: col.data.prenom, code });
  // Les anciens lien et code sont remplacés AVANT l'envoi : un seul lien valable à la fois
  const maj = await a.from("onboarding_acces").upsert({ onboarding_id: l.ob.id, lien_hash: hacher(jeton), code_hash: hacher(code), expire_le: `${fin}T23:59:59Z`, essais: 0, utilise_le: null, invalide: false, cree_le: new Date().toISOString() });
  if (maj.error) throw new Error("acces");
  const ok = await envoyerCourriels(l.ob.id, [{ destinataire: cand.data.email, ...lien }, { destinataire: cand.data.email, ...cod }]);
  if (!ok) { await a.from("onboarding_acces").update({ invalide: true }).eq("onboarding_id", l.ob.id); return echec("ONB_ENVOI"); }
  await a.from("onboardings").update({ acces_envoye_le: new Date().toISOString() }).eq("id", l.ob.id);
  await a.rpc("rec_tracer", { p_evenement: "acces_arrivee_envoye", p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_offre: l.offre.id, p_carte: l.carte.id, p_detail: null });
  return { statut: "ok", mode: modeEnvoi() };
}

export async function rouvrirDossier(ctx: CtxRec, onboardingId: unknown, motif: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const l = await chargerRh(ctx, onboardingId, "dossier_arrivee_reouverture");
  if (!l) return refuse;
  if (typeof motif !== "string") return echec("ONB_MOTIF");
  const r = await rpc("rec_arrivee_rouvrir", { p_onboarding: l.ob.id, p_motif: motif, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

/** RG-REC-114 : fichiers supprimés D'ABORD ; si la suppression échoue, rien n'est enregistré ; puis DPAE enregistrée et lignes supprimées en une opération. */
export async function enregistrerDpae(ctx: CtxRec, onboardingId: unknown): Promise<{ statut: "ok"; supprimes: number } | Refus | Echec> {
  const l = await chargerRh(ctx, onboardingId, "dossier_arrivee_dpae");
  if (!l) return refuse;
  const a = admin();
  const { ob } = await lignesDossier(l.ob.id);
  if (ob.dossier_statut !== "transmis") return echec("ONB_NON_TRANSMIS");
  const j = await a.from("onboarding_justificatifs").select("chemin").eq("onboarding_id", l.ob.id).limit(10);
  if (j.error) throw new Error("justificatifs");
  const chemins = (j.data ?? []).map((x) => x.chemin as string);
  if (chemins.length) {
    const s = await a.storage.from(BUCKET).remove(chemins).catch(() => ({ error: new Error("suppression") }));
    if (s.error) return echec("ONB_SUPPRESSION");
  }
  const r = await rpc("rec_arrivee_dpae", { p_onboarding: l.ob.id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok", supprimes: chemins.length } : echec(r.code);
}

/** D-680 (RG-ONB-PIE-02, 03) : le RH valide ou refuse (motif obligatoire) une pièce déposée. La décision reste humaine ; jamais d'analyse automatique du contenu. */
export async function verifierPiece(ctx: CtxRec, onboardingId: unknown, type: unknown, decision: unknown, motif?: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const l = await chargerRh(ctx, onboardingId, "justificatif_verification");
  if (!l) return refuse;
  if (!estTypeJustificatif(type) || (decision !== "valider" && decision !== "refuser")) return echec("ONB_INTROUVABLE");
  const r = decision === "valider"
    ? await rpc("rec_piece_valider", { p_onboarding: l.ob.id, p_type: type, p_auteur: ctx.moi.id, p_libelle: ctx.libelle })
    : await rpc("rec_piece_refuser", { p_onboarding: l.ob.id, p_type: type, p_motif: typeof motif === "string" ? motif : "", p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

/** Lecture d'une pièce par le RH : adresse de 60 s, lecture tracée (événement sans contenu). */
export async function justificatifRh(ctx: CtxRec, onboardingId: unknown, type: unknown): Promise<{ statut: "ok"; url: string } | Refus> {
  const l = await chargerRh(ctx, onboardingId, "justificatif_lecture");
  if (!l) return refuse;
  const url = await adresse(l.ob.id, type);
  if (!url) return refuse;
  await admin().rpc("rec_tracer", { p_evenement: "justificatif_lu", p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_offre: l.offre.id, p_carte: l.carte.id, p_detail: String(type) });
  return { statut: "ok", url };
}

/** Alertes DPAE de l'accueil RH (RG-REC-114) : dossiers dont la DPAE n'est pas faite et l'arrivée est dans 7 jours ou moins (ou passée). */
export interface AlerteDpaeVue { onboardingId: string; prenom: string; nom: string; arrivee: string; niveau: NiveauAlerteDpae; jours: number; statut: StatutDossier }
export async function alertesDpae(ctx: CtxRec): Promise<AlerteDpaeVue[]> {
  if (!ctx.estRh) return [];
  const a = admin();
  const ob = await a.from("onboardings").select("id, candidature_id, date_arrivee, dossier_statut").not("id_collaborateur", "is", null).neq("dossier_statut", "dpae_faite").gte("date_arrivee", ajouterJours(ctx.dateRef, -30)).limit(200);
  if (ob.error) throw new Error("alertes");
  const retenus = (ob.data ?? []).flatMap((x) => { const al = alerteDpae(x.date_arrivee, ctx.dateRef, x.dossier_statut as StatutDossier); return al ? [{ x, al }] : []; });
  if (!retenus.length) return [];
  const c = await a.from("candidatures").select("id, prenom, nom").in("id", retenus.map((r) => r.x.candidature_id));
  if (c.error) throw new Error("alertes");
  const noms = new Map((c.data ?? []).map((n) => [n.id as string, n]));
  return retenus
    .map(({ x, al }) => ({ onboardingId: x.id as string, prenom: noms.get(x.candidature_id)?.prenom ?? "", nom: noms.get(x.candidature_id)?.nom ?? "", arrivee: x.date_arrivee as string, niveau: al.niveau, jours: al.jours, statut: x.dossier_statut as StatutDossier }))
    .sort((p, q) => p.arrivee.localeCompare(q.arrivee));
}
