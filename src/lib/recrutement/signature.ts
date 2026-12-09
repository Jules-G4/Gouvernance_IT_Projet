/**
 * D-334 (RG-REC-141 à 145) : signature électronique simple de l'offre de contrat. SERVEUR UNIQUEMENT.
 * RH (vue RH, SES offres) : demande la signature et suit son état. Candidat : lien secret PUBLIC, sans session ; un lien inconnu, expiré ou annulé donne la même réponse.
 * Le document est régénéré à l'identique à partir de la base (même date d'édition) : sa signature ne vaut que pour CE document (empreinte vérifiée par la base).
 */
import { genererPdfOffreContrat, genererPdfOffreSigne, offreContratPossible, type DonneesOffreContrat } from "./pdf";
import { envoyerCourriels } from "./courriel";
import { chargerOffreContrat } from "./offre-contrat";
import { admin, droitSurCarte, echec, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { baseSite } from "@/lib/carriere/diffusion";
import { secretCarriere } from "@/lib/carriere/config";
import {
  courrielCode, codeValide, empreinteCode, expirationCode, nettoyerCode, nouveauCode, LIBELLE_AUDIT, type EvenementAudit, empreinteDocument, empreinteLienSignature, validerConditions, type ConditionsOffre, empreinteVisiteur, expirationLien, lienSignature, nouveauSecretSignature, secretSignatureValide, validerDecision,
} from "./signature-regles";

const ACTION = "signature_demander";
const arrondi = (d: Date) => new Date(Math.floor(d.getTime() / 1000) * 1000);

export interface SignatureVue { statut: "en_attente" | "signee" | "refusee" | "annulee"; demandeLe: string; expireLe: string; decideLe: string | null; nom: string | null }

/** État de la dernière demande de signature d'une candidature, pour la fiche du RH gestionnaire (lecture tolérante sans la migration 36). */
export async function signatureDeCarte(carteId: string): Promise<SignatureVue | null> {
  const { data, error } = await admin().from("signatures_offre").select("statut, demande_le, expire_le, decide_le, nom_saisi").eq("candidature_id", carteId).order("demande_le", { ascending: false }).limit(1);
  if (error || !data?.length) return null;
  const x = data[0];
  const expiree = x.statut === "en_attente" && Date.parse(x.expire_le as string) < Date.now();
  return { statut: expiree ? "annulee" : (x.statut as SignatureVue["statut"]), demandeLe: x.demande_le as string, expireLe: x.expire_le as string, decideLe: (x.decide_le as string | null) ?? null, nom: (x.nom_saisi as string | null) ?? null };
}

export async function demanderSignature(ctx: CtxRec, carteId: unknown, conditionsBrutes: unknown, codeDemande: unknown = false): Promise<{ statut: "ok"; lien: string; expireLe: string; codeRequis: boolean } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, ACTION);
  if (!d) return refuse;
  const x = await chargerOffreContrat(d.carte.id, d.offre.id);
  if (!x) throw new Error("signature");
  if (d.acces !== "rh" || d.offre.cree_par !== ctx.moi.id || !offreContratPossible(d.carte.colonne, x.contrat)) { await tracerRefus(ctx, ACTION, d.offre.id, d.carte.id); return refuse; }
  const cond = validerConditions(conditionsBrutes && typeof conditionsBrutes === "object" ? (conditionsBrutes as Record<string, unknown>) : {}, ctx.dateRef);
  if (!cond.ok) return echec("REC_VALIDATION", { champs: cond.champs, message: "Corrige les champs signalés." });
  const edite = arrondi(new Date());
  const { colonne: _c, ...base } = x; void _c;
  const donnees: DonneesOffreContrat = { ...base, conditions: cond.v };
  const secret = nouveauSecretSignature();
  const expire = expirationLien(edite);
  const r = await rpc("rec_signature_demander", {
    p_carte: d.carte.id, p_empreinte_lien: empreinteLienSignature(secret), p_empreinte_doc: empreinteDocument(genererPdfOffreContrat(donnees, edite)),
    p_edite: edite.toISOString(), p_expire: expire.toISOString(), p_conditions: cond.v, p_auteur: ctx.moi.id, p_libelle: ctx.libelle,
  });
  if (!r.ok) return r.code === "REC_INTROUVABLE" ? refuse : echec(String(r.code));
  // D-337 (RG-REC-150) : option « code de confirmation par courriel », décidée par le RH à chaque demande. Sans la migration 39, la colonne manque : le code reste exigé (défaut sûr).
  let codeRequis = true;
  if (codeDemande !== true) {
    const u = await admin().from("signatures_offre").update({ code_requis: false }).eq("empreinte_lien", empreinteLienSignature(secret));
    codeRequis = !!u.error;
  }
  return { statut: "ok", lien: lienSignature(baseSite(), secret), expireLe: expire.toISOString(), codeRequis };
}

// ---------------------------------------------------------------------------
// Côté candidat (public)
// ---------------------------------------------------------------------------
type Ligne = { id: string; candidature_id: string; empreinte_document: string; edite_le: string; expire_le: string; statut: string; decide_le: string | null; demande_le: string; nom_saisi: string | null; conditions: ConditionsOffre | Record<string, never> };
async function ligneDuLien(secret: unknown): Promise<{ ligne: Ligne; donnees: DonneesOffreContrat; edite: Date } | null> {
  if (!secretSignatureValide(secret)) return null;
  const a = admin();
  const s = await a.from("signatures_offre").select("id, candidature_id, empreinte_document, edite_le, expire_le, statut, decide_le, demande_le, nom_saisi, conditions").eq("empreinte_lien", empreinteLienSignature(secret)).maybeSingle();
  if (s.error || !s.data) return null;
  const c = await a.from("candidatures").select("offre_id").eq("id", s.data.candidature_id).maybeSingle();
  if (c.error || !c.data) return null;
  const x = await chargerOffreContrat(s.data.candidature_id as string, c.data.offre_id as string);
  if (!x) return null;
  const { colonne: _c, ...base } = x; void _c;
  const cond = (s.data as Ligne).conditions as Partial<ConditionsOffre>;
  const donnees: DonneesOffreContrat = { ...base, conditions: cond?.remuneration && cond.dateEntree && cond.lieu ? { remuneration: cond.remuneration, dateEntree: cond.dateEntree, lieu: cond.lieu } : null };
  return { ligne: s.data as Ligne, donnees, edite: new Date(s.data.edite_le as string) };
}

export type VueSignaturePublique = { etat: "introuvable" } | { etat: "a_decider" | "signee" | "refusee" | "expiree"; poste: string; prenom: string; contrat: string | null; expireLe: string; modifiee: boolean; codeRequis: boolean };

/** Option du code (D-337) ; lecture tolérante : colonne absente ou erreur = code exigé. */
async function codeEstRequis(signatureId: string): Promise<boolean> {
  const r = await admin().from("signatures_offre").select("code_requis").eq("id", signatureId).single();
  return r.error || !r.data ? true : r.data.code_requis !== false;
}

export async function lireSignaturePublique(secret: unknown): Promise<VueSignaturePublique> {
  const k = await ligneDuLien(secret);
  if (!k || k.ligne.statut === "annulee") return { etat: "introuvable" };
  const expiree = k.ligne.statut === "en_attente" && Date.parse(k.ligne.expire_le) < Date.now();
  const modifiee = empreinteDocument(genererPdfOffreContrat(k.donnees, k.edite)) !== k.ligne.empreinte_document;
  const etat = k.ligne.statut === "signee" ? "signee" : k.ligne.statut === "refusee" ? "refusee" : expiree || modifiee ? "expiree" : "a_decider";
  return { etat, poste: k.donnees.intitule, prenom: k.donnees.prenom, contrat: k.donnees.contrat, expireLe: k.ligne.expire_le, modifiee, codeRequis: await codeEstRequis(k.ligne.id) };
}

/** Offre signée ou refusée + page de preuve (D-336, RG-REC-149) ; sinon l'offre seule. */
async function pdfDeLigne(k: { ligne: Ligne; donnees: DonneesOffreContrat; edite: Date }): Promise<Uint8Array> {
  if (k.ligne.statut !== "signee" && k.ligne.statut !== "refusee") return genererPdfOffreContrat(k.donnees, k.edite);
  const au = await admin().from("signatures_audit").select("evenement, a_le, visiteur").eq("signature_id", k.ligne.id).order("a_le", { ascending: true }).order("id", { ascending: true }).limit(40);
  const audit = (au.error ? [] : au.data ?? []).map((x) => ({ libelle: LIBELLE_AUDIT[x.evenement as EvenementAudit] ?? String(x.evenement), aLe: x.a_le as string, visiteur: (x.visiteur as string | null) ?? null }));
  return genererPdfOffreSigne(k.donnees, k.edite, {
    intitule: k.donnees.intitule, prenomCandidat: k.donnees.prenom, nomSaisi: k.ligne.nom_saisi ?? "", decision: k.ligne.statut as "signee" | "refusee", codeRequis: await codeEstRequis(k.ligne.id),
    decideLe: k.ligne.decide_le ?? k.ligne.demande_le, demandeLe: k.ligne.demande_le, empreinteDocument: k.ligne.empreinte_document, audit,
  });
}

/** PDF tel qu'il a été demandé (même date d'édition), avec la page de preuve une fois la décision prise ; null si le lien est inconnu ou annulé. */
export async function pdfSignature(secret: unknown): Promise<Uint8Array | null> {
  const k = await ligneDuLien(secret);
  return !k || k.ligne.statut === "annulee" ? null : pdfDeLigne(k);
}

/** Pour le RH gestionnaire : dernier document signé ou refusé de la candidature, avec sa page de preuve. */
export async function pdfSigneRh(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok"; pdf: Uint8Array } | Refus> {
  const d = await droitSurCarte(ctx, carteId, "signature_pdf");
  if (!d || d.acces !== "rh" || d.offre.cree_par !== ctx.moi.id) { if (d) await tracerRefus(ctx, "signature_pdf", d.offre.id, d.carte.id); return refuse; }
  const s = await admin().from("signatures_offre").select("id").eq("candidature_id", d.carte.id).in("statut", ["signee", "refusee"]).order("decide_le", { ascending: false }).limit(1);
  if (s.error || !s.data?.length) return refuse;
  const x = await chargerOffreContrat(d.carte.id, d.offre.id);
  const full = await admin().from("signatures_offre").select("id, candidature_id, empreinte_document, edite_le, expire_le, statut, decide_le, demande_le, nom_saisi, conditions").eq("id", s.data[0].id).single();
  if (!x || full.error || !full.data) return refuse;
  const { colonne: _c, ...base } = x; void _c;
  const cond = (full.data as Ligne).conditions as Partial<ConditionsOffre>;
  const donnees: DonneesOffreContrat = { ...base, conditions: cond?.remuneration && cond.dateEntree && cond.lieu ? { remuneration: cond.remuneration, dateEntree: cond.dateEntree, lieu: cond.lieu } : null };
  return { statut: "ok", pdf: await pdfDeLigne({ ligne: full.data as Ligne, donnees, edite: new Date(full.data.edite_le as string) }) };
}

/** D-336 (RG-REC-146) : envoie au candidat un code à 6 chiffres (10 minutes, 5 essais) à l'adresse de sa candidature. Réponse identique que l'adresse existe ou non. */
export async function envoyerCodeSignature(secret: unknown, adresse: string): Promise<{ statut: "ok" } | { statut: "echec"; code: string }> {
  const cle = secretCarriere();
  if (!cle || !secretSignatureValide(secret)) return { statut: "echec", code: "REC_INTROUVABLE" };
  const a = admin();
  const visiteur = empreinteVisiteur(cle, adresse);
  const debit = await a.rpc("consommer_debit", { p_cle: `signature-code:${empreinteLienSignature(secret).slice(0, 16)}`, p_max: 5 });
  if (debit.data !== true) return { statut: "echec", code: "REC_TROP_DE_DEMANDES" };
  const k = await ligneDuLien(secret);
  if (!k || k.ligne.statut !== "en_attente" || !(await codeEstRequis(k.ligne.id))) return { statut: "echec", code: "REC_INTROUVABLE" };
  const mel = await a.from("candidatures").select("email").eq("id", k.ligne.candidature_id).single();
  if (mel.error || !mel.data?.email) return { statut: "echec", code: "REC_ERREUR" };
  const code = nouveauCode();
  const r = await rpc("rec_signature_code_emettre", { p_empreinte_lien: empreinteLienSignature(secret), p_code_empreinte: empreinteCode(secret, code), p_expire: expirationCode(new Date()).toISOString(), p_visiteur: visiteur });
  if (!r.ok) return { statut: "echec", code: String(r.code) };
  const m = courrielCode(k.donnees.prenom, code);
  const parti = await envoyerCourriels({ candidatureId: k.ligne.candidature_id }, [{ destinataire: mel.data.email as string, objet: m.objet, corps: m.corps }]);
  return parti ? { statut: "ok" } : { statut: "echec", code: "REC_COURRIEL" };
}

export async function deciderSignature(secret: unknown, brut: { decision?: unknown; nom?: unknown; lu?: unknown; code?: unknown }, adresse: string): Promise<{ statut: "ok" } | { statut: "echec"; code: string; champs?: Record<string, string> }> {
  const cle = secretCarriere();
  if (!cle || !secretSignatureValide(secret)) return { statut: "echec", code: "REC_INTROUVABLE" };
  const v = validerDecision(brut);
  if (!v.ok) return { statut: "echec", code: "REC_VALIDATION", champs: v.champs };
  const a = admin();
  const visiteur = empreinteVisiteur(cle, adresse);
  const debit = await a.rpc("consommer_debit", { p_cle: `signature:${visiteur.slice(0, 16)}`, p_max: 20 });
  if (debit.data !== true) return { statut: "echec", code: "REC_TROP_DE_DEMANDES" };
  const k = await ligneDuLien(secret);
  if (!k) return { statut: "echec", code: "REC_INTROUVABLE" };
  // D-336 (RG-REC-147) : accepter exige le code reçu par courriel (vérifié par la base : 5 essais, 10 minutes)
  if (v.decision === "signee" && (await codeEstRequis(k.ligne.id))) {
    if (!codeValide(brut.code)) return { statut: "echec", code: "REC_VALIDATION", champs: { code: "Saisis le code à 6 chiffres reçu par courriel." } };
    const c = await rpc("rec_signature_code_verifier", { p_empreinte_lien: empreinteLienSignature(secret), p_code_empreinte: empreinteCode(secret, nettoyerCode(brut.code as string)), p_visiteur: visiteur });
    if (!c.ok) return { statut: "echec", code: String(c.code) };
  }
  const r = await rpc("rec_signature_decider", { p_empreinte_lien: empreinteLienSignature(secret), p_decision: v.decision, p_nom: v.nom, p_empreinte_doc: empreinteDocument(genererPdfOffreContrat(k.donnees, k.edite)), p_visiteur: visiteur });
  return r.ok ? { statut: "ok" } : { statut: "echec", code: String(r.code) };
}
