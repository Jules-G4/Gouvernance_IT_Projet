/**
 * D-684 (RG-ONB-ACC-01 à 06) : mot du manager (saisi par le manager de l'offre, validé par le RH), choix du matériel et photo de profil (arrivant). SERVEUR UNIQUEMENT.
 * Lectures tolérantes tant que la migration 71 n'est pas appliquée. Photo : JPEG ou PNG, 5 Mo, facultative, retirable à tout moment, jamais dans les pièces du dossier.
 */
import { randomUUID } from "node:crypto";
import { admin, echec, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { charger } from "./onboarding";
import { controlerFichier, TYPE_MIME } from "./arrivee-regles";
import { controlerMot, estChoixMateriel, motVisiblePourArrivant, type ChoixMateriel } from "./accueil-regles";
import type { FuturCtx } from "./arrivee";

const BUCKET = "justificatifs-dpae";
export interface AccueilVue { mot: string | null; motStatut: "brouillon" | "valide" | null; materiel: ChoixMateriel | null; photo: boolean }
const VIDE: AccueilVue = { mot: null, motStatut: null, materiel: null, photo: false };

async function lire(onboardingId: string): Promise<AccueilVue> {
  const r = await admin().from("onboarding_accueil").select("mot_manager, mot_statut, materiel, photo_chemin").eq("onboarding_id", onboardingId).maybeSingle();
  if (r.error || !r.data) return VIDE;
  const d = r.data as { mot_manager: string | null; mot_statut: "brouillon" | "valide"; materiel: ChoixMateriel | null; photo_chemin: string | null };
  return { mot: d.mot_manager, motStatut: d.mot_manager ? d.mot_statut : null, materiel: d.materiel, photo: !!d.photo_chemin };
}

/** Vue de l'arrivant : le mot seulement s'il est validé (RG-ONB-ACC-02). */
export async function accueilArrivant(f: FuturCtx): Promise<AccueilVue> {
  const v = await lire(f.onboardingId);
  return { ...v, mot: motVisiblePourArrivant(v.motStatut, v.mot) };
}
/** Vue RH ou manager de l'offre (via `charger`), brouillon compris ; null sinon. */
export async function accueilPourEquipe(ctx: CtxRec, onboardingId: unknown): Promise<AccueilVue | null> {
  const l = await charger(ctx, onboardingId, "onboarding_page");
  if (!l || (l.acces !== "rh" && l.acces !== "manager")) return null;
  return lire(l.ob.id);
}

/** RG-ONB-ACC-01 : seul le MANAGER de l'offre de l'arrivant écrit le mot ; toute modification repasse en brouillon. */
export async function saisirMotManager(ctx: CtxRec, onboardingId: unknown, texte: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const l = await charger(ctx, onboardingId, "onboarding_page");
  if (!l || ctx.moi.profil !== "MANAGER" || ctx.vue !== "manager" || l.acces !== "manager" || l.offre.id_manager !== ctx.moi.id) { if (l) await tracerRefus(ctx, "mot_manager_saisie", l.offre.id, l.carte.id); return refuse; }
  const c = controlerMot(texte);
  if (!c.ok) return echec("ONB_MOT_LONGUEUR");
  const r = await rpc("rec_accueil_mot_saisir", { p_onboarding: l.ob.id, p_texte: c.texte, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(String(r.code));
}
/** RG-ONB-ACC-02 : le RH valide (ou non) ; sans validation, l'arrivant ne voit rien. */
export async function validerMotManager(ctx: CtxRec, onboardingId: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const l = await charger(ctx, onboardingId, "onboarding_ecriture");
  if (!l || l.acces !== "rh" || !ctx.estRh) { if (l) await tracerRefus(ctx, "mot_manager_validation", l.offre.id, l.carte.id); return refuse; }
  const r = await rpc("rec_accueil_mot_valider", { p_onboarding: l.ob.id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(String(r.code));
}

/** RG-ONB-ACC-03 : l'arrivant choisit son matériel parmi une liste fermée. */
export async function choisirMateriel(f: FuturCtx, choix: unknown): Promise<{ statut: "ok" } | Echec> {
  if (!estChoixMateriel(choix)) return echec("ONB_MATERIEL_INVALIDE");
  const r = await rpc("rec_accueil_materiel", { p_onboarding: f.onboardingId, p_choix: choix, p_auteur: f.idCollaborateur, p_libelle: f.libelle });
  return r.ok ? { statut: "ok" } : echec(String(r.code));
}

/** RG-ONB-ACC-04 : photo JPEG ou PNG (contrôle des premiers octets), 5 Mo ; l'ancienne est supprimée du stockage. */
export async function deposerPhoto(f: FuturCtx, octets: Uint8Array): Promise<{ statut: "ok" } | Echec> {
  const ctl = controlerFichier(octets);
  if (!ctl.ok) return echec(ctl.code);
  if (ctl.genre === "pdf") return echec("ONB_PHOTO_TYPE");
  const a = admin();
  const chemin = `photo-${randomUUID()}.${ctl.genre}`;
  const up = await a.storage.from(BUCKET).upload(chemin, octets, { contentType: TYPE_MIME[ctl.genre], upsert: false });
  if (up.error) return echec("ONB_FICHIER_ECHEC");
  try {
    const r = await rpc("rec_accueil_photo", { p_onboarding: f.onboardingId, p_chemin: chemin, p_auteur: f.idCollaborateur, p_libelle: f.libelle });
    if (!r.ok) { await a.storage.from(BUCKET).remove([chemin]).catch(() => undefined); return echec(r.code); }
    if (typeof r.ancien === "string") await a.storage.from(BUCKET).remove([r.ancien]).catch(() => undefined);
    return { statut: "ok" };
  } catch {
    await a.storage.from(BUCKET).remove([chemin]).catch(() => undefined);
    return echec("ONB_FICHIER_ECHEC");
  }
}
export async function retirerPhoto(f: FuturCtx): Promise<{ statut: "ok" } | Echec> {
  const r = await rpc("rec_accueil_photo", { p_onboarding: f.onboardingId, p_chemin: null, p_auteur: f.idCollaborateur, p_libelle: f.libelle });
  if (!r.ok) return echec(r.code);
  if (typeof r.ancien === "string") await admin().storage.from(BUCKET).remove([r.ancien]).catch(() => undefined);
  return { statut: "ok" };
}
/** Lien signé de 60 s sur MA photo. */
export async function maPhoto(f: FuturCtx): Promise<{ statut: "ok"; url: string } | Refus> {
  const a = admin();
  const r = await a.from("onboarding_accueil").select("photo_chemin").eq("onboarding_id", f.onboardingId).maybeSingle();
  const chemin = (r.data as { photo_chemin: string | null } | null)?.photo_chemin;
  if (!chemin) return refuse;
  const s = await a.storage.from(BUCKET).createSignedUrl(chemin, 60);
  return s.data?.signedUrl ? { statut: "ok", url: s.data.signedUrl } : refuse;
}
