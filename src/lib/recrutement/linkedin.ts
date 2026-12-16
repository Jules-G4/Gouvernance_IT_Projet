/**
 * D-570 (RG-REC-170 à 175) : connexion OAuth au compte LinkedIn de Jules et publication d'un post à la publication d'une offre. SERVEUR UNIQUEMENT.
 * Secrets : LINKEDIN_CLIENT_ID et LINKEDIN_CLIENT_SECRET (variables Vercel). Le jeton d'accès est chiffré (AES-256-GCM, clé dérivée du secret) avant stockage
 * et n'est jamais renvoyé au navigateur. Journal : codes d'échec seulement, aucune donnée personnelle. Un échec ne bloque JAMAIS la publication de l'offre.
 */
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";
import { baseSite } from "@/lib/carriere/diffusion";
import { admin, rpc, type CtxRec } from "./contexte";
import { etatJeton, texteDuPost, urlRedirectionLinkedin, urlAutorisationLinkedin, type EtatJeton } from "./linkedin-regles";

const config = () => {
  const id = process.env.LINKEDIN_CLIENT_ID, secret = process.env.LINKEDIN_CLIENT_SECRET;
  return id && secret ? { id, secret } : null;
};
export const linkedinConfigure = () => config() !== null;

function cle(secret: string): Buffer {
  return Buffer.from(hkdfSync("sha256", secret, "jules-linkedin", "jeton-v1", 32));
}
export function chiffrer(clair: string, secret: string): string {
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", cle(secret), iv);
  const enc = Buffer.concat([c.update(clair, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), enc].map((b) => b.toString("base64")).join(".");
}
export function dechiffrer(chiffre: string, secret: string): string {
  const [iv, tag, enc] = chiffre.split(".").map((x) => Buffer.from(x, "base64"));
  const d = createDecipheriv("aes-256-gcm", cle(secret), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(enc), d.final()]).toString("utf8");
}

export const urlConnexion = (state: string): string | null => { const c = config(); return c ? urlAutorisationLinkedin(c.id, urlRedirectionLinkedin(baseSite()), state) : null; };

export interface EtatLiaison { configure: boolean; etat: EtatJeton; expireLe: string | null }
export async function etatLiaison(): Promise<EtatLiaison> {
  const r = await admin().from("liaison_linkedin").select("expire_le").eq("id", 1).maybeSingle();
  const expireLe = r.error || !r.data ? null : (r.data as { expire_le: string }).expire_le;
  return { configure: linkedinConfigure(), etat: etatJeton(expireLe), expireLe };
}

/** Fin de l'OAuth : échange du code, lecture de l'identifiant du compte, stockage chiffré. RH (vue RH) seulement. */
export async function enregistrerLiaison(ctx: CtxRec, code: string): Promise<boolean> {
  const c = config();
  if (!ctx.estRh || !c || !code) return false;
  try {
    const t = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, signal: AbortSignal.timeout(8000),
      body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: urlRedirectionLinkedin(baseSite()), client_id: c.id, client_secret: c.secret }),
    });
    if (!t.ok) return false;
    const j = (await t.json()) as { access_token?: string; expires_in?: number };
    if (!j.access_token) return false;
    const u = await fetch("https://api.linkedin.com/v2/userinfo", { headers: { Authorization: `Bearer ${j.access_token}` }, signal: AbortSignal.timeout(8000) });
    const sub = u.ok ? ((await u.json()) as { sub?: string }).sub : null;
    if (!sub) return false;
    const expire = new Date(Date.now() + (j.expires_in ?? 60 * 86_400) * 1000).toISOString();
    const w = await admin().from("liaison_linkedin").upsert({ id: 1, jeton_chiffre: chiffrer(j.access_token, c.secret), auteur_urn: `urn:li:person:${sub}`, expire_le: expire, connecte_par: ctx.moi.id, connecte_le: new Date().toISOString() });
    return !w.error;
  } catch { return false; }
}

export async function deconnecterLinkedin(ctx: CtxRec): Promise<boolean> {
  if (!ctx.estRh) return false;
  const r = await admin().from("liaison_linkedin").delete().eq("id", 1);
  return !r.error;
}

interface LigneOffreLi { intitule: string; type_contrat: string | null; reference_publique: string; statut: string; canaux_diffusion: string[]; linkedin_statut: string | null; linkedin_post_urn: string | null; linkedin_erreur: string | null }
const COL = "intitule, type_contrat, reference_publique, statut, canaux_diffusion, linkedin_statut, linkedin_post_urn, linkedin_erreur";
const lireOffre = async (id: string): Promise<LigneOffreLi | null> => {
  const r = await admin().from("offres_emploi").select(COL).eq("id", id).maybeSingle();
  return r.error || !r.data ? null : (r.data as LigneOffreLi);
};
const texteOffre = (o: LigneOffreLi) => texteDuPost({ intitule: o.intitule, contrat: o.type_contrat, url: `${baseSite()}/carrieres/${o.reference_publique}` });

/** Aperçu du post (avant publication) et état de la liaison, pour l'écran de publication. Aucune donnée sensible. */
export async function apercuPost(ctx: CtxRec, offreId: string): Promise<{ demande: boolean; texte: string; liaison: EtatLiaison } | null> {
  if (!ctx.estRh) return null;
  const o = await lireOffre(offreId);
  if (!o) return null;
  return { demande: o.canaux_diffusion.includes("linkedin"), texte: texteOffre(o), liaison: await etatLiaison() };
}

export interface EtatPostOffre { statut: "publie" | "en_cours" | "echec"; urn: string | null; erreur: string | null }
export async function etatPostOffre(offreId: string): Promise<EtatPostOffre | null> {
  const o = await lireOffre(offreId);
  if (!o || !o.canaux_diffusion.includes("linkedin") || o.statut === "brouillon" || !o.linkedin_statut) return null;
  return { statut: o.linkedin_statut as EtatPostOffre["statut"], urn: o.linkedin_post_urn, erreur: o.linkedin_erreur };
}

/**
 * Publie le post d'une offre déjà publiée et cochée « LinkedIn ». Ne lève jamais d'exception. Un seul post par offre (réservation atomique en base) ;
 * un échec est enregistré avec un code, l'offre reste publiée sur le site carrière et le RH peut réessayer ou publier à la main.
 */
export async function publierPostOffre(offreId: string): Promise<"publie" | "echec" | "ignore"> {
  let reserve = false;
  try {
    const r = await rpc("rec_linkedin_reserver", { p_offre: offreId });
    if (!r.ok) return "ignore";
    reserve = true;
    const o = await lireOffre(offreId);
    if (!o) throw new Error("offre");
    const c = config();
    if (!c) return await clore(offreId, null, "config");
    const l = await admin().from("liaison_linkedin").select("jeton_chiffre, auteur_urn, expire_le").eq("id", 1).maybeSingle();
    if (l.error || !l.data) return await clore(offreId, null, "non_connecte");
    const li = l.data as { jeton_chiffre: string; auteur_urn: string; expire_le: string };
    if (etatJeton(li.expire_le) === "expire") return await clore(offreId, null, "jeton_expire");
    const url = `${baseSite()}/carrieres/${o.reference_publique}`;
    const rep = await fetch("https://api.linkedin.com/v2/ugcPosts", {
      method: "POST", signal: AbortSignal.timeout(10000),
      headers: { Authorization: `Bearer ${dechiffrer(li.jeton_chiffre, c.secret)}`, "Content-Type": "application/json", "X-Restli-Protocol-Version": "2.0.0" },
      body: JSON.stringify({
        author: li.auteur_urn, lifecycleState: "PUBLISHED",
        specificContent: { "com.linkedin.ugc.ShareContent": {
          shareCommentary: { text: texteOffre(o) }, shareMediaCategory: "ARTICLE",
          media: [{ status: "READY", originalUrl: url, title: { text: o.intitule } }],
        } },
        visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" },
      }),
    });
    if (rep.ok) return await clore(offreId, rep.headers.get("x-restli-id") ?? rep.headers.get("x-linkedin-id") ?? "publie", null);
    return await clore(offreId, null, rep.status === 401 || rep.status === 403 ? "refuse" : rep.status === 429 ? "limite" : "inconnue");
  } catch {
    if (reserve) await clore(offreId, null, "reseau").catch(() => undefined);
    return "echec";
  }
}
async function clore(offreId: string, urn: string | null, erreur: string | null): Promise<"publie" | "echec"> {
  await rpc("rec_linkedin_resultat", { p_offre: offreId, p_publie: erreur === null, p_post_urn: urn, p_erreur: erreur });
  if (erreur) console.error("linkedin: échec de publication", erreur); // code seul, aucune donnée personnelle
  return erreur === null ? "publie" : "echec";
}

/** Nouvel essai manuel (offre à moi, déjà publiée). */
export async function reessayerPost(ctx: CtxRec, offreId: unknown): Promise<"publie" | "echec" | "ignore" | "refuse"> {
  const { offrePourEdition } = await import("./offres");
  const o = await offrePourEdition(ctx, offreId);
  if (o.statut !== "ok") return "refuse";
  return publierPostOffre(o.offre.id);
}
