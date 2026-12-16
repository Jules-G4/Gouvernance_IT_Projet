/**
 * RG-REC-127 (D-437) : mails automatiques au candidat EN MASSE (plusieurs candidatures, plusieurs offres). SERVEUR UNIQUEMENT.
 * Réservé au service RH (vue RH) et aux offres qu'il gère (droit relu carte par carte par envoyerMessageCandidat). Le navigateur n'envoie que
 * des couples (candidature, modèle) : destinataire, objet, texte, pièces jointes sont relus ici. Un mail déjà envoyé n'est jamais renvoyé en masse.
 */
import { admin, idOpaque, refuse, tracerRefus, echec, type CtxRec, type Echec, type Refus } from "./contexte";
import { envoyerMessageCandidat } from "./messages-candidat";
import { MAX_MAILS_MASSE } from "./mails-masse-limite";
import { controleMessage, modelesEtape, prochainEntretien, signer } from "./modeles-messages";

export { MAX_MAILS_MASSE } from "./mails-masse-limite";
export type Blocage = "a_completer" | "sans_adresse";
export interface LigneMail {
  carteId: string; offreId: string; offre: string; nom: string; prenom: string; colonne: string;
  modeleId: string; libelle: string; blocage: Blocage | null; envoyeLe: string | null;
}
export type Issue = "envoye" | "deja_envoye" | "a_completer" | "sans_adresse" | "refuse" | "echec";
export interface ResultatMasse { statut: "ok"; envoyes: number; dejaEnvoyes: number; bloques: number; echecs: number; details: { carteId: string; issue: Issue }[] }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Issue d'un envoi unitaire (pure, testée) : le code d'échec devient une issue lisible. */
export function issueDe(r: { statut: string; code?: string }): Issue {
  if (r.statut === "ok") return "envoye";
  if (r.statut === "refuse") return "refuse";
  switch (r.code) {
    case "REC_MAIL_DEJA": return "deja_envoye";
    case "REC_MESSAGE_A_COMPLETER": return "a_completer";
    case "REC_MESSAGE_ADRESSE": return "sans_adresse";
    default: return "echec";
  }
}

/** Mails proposables : un par couple (candidature, modèle de son étape), sur les offres PUBLIÉES que la personne gère. */
export async function mailsProposables(ctx: CtxRec): Promise<{ statut: "ok"; lignes: LigneMail[] } | Refus> {
  if (!ctx.estRh) { await tracerRefus(ctx, "mails_masse_page", null, null); return refuse; }
  const a = admin();
  const o = await a.from("offres_emploi").select("id, intitule").eq("cree_par", ctx.moi.id).eq("statut", "publiee").limit(500);
  if (o.error) throw new Error("offres");
  const offres = new Map((o.data ?? []).map((x) => [x.id as string, x.intitule as string]));
  if (!offres.size) return { statut: "ok", lignes: [] };
  const c = await a.from("candidatures").select("id, offre_id, prenom, nom, email, colonne, offre_delai_reponse").in("offre_id", [...offres.keys()]).neq("colonne", "Refusé").neq("colonne", "Intégré").limit(2000);
  if (c.error) throw new Error("cartes");
  const cartes = c.data ?? [];
  if (!cartes.length) return { statut: "ok", lignes: [] };
  const ids = cartes.map((x) => x.id as string);
  const [e, m] = await Promise.all([
    a.from("entretiens_recrutement").select("candidature_id, id, type_entretien, debut, statut, lien_visio, duree_minutes").in("candidature_id", ids).limit(5000),
    a.from("mails_candidat_envoyes").select("candidature_id, modele_id, envoye_le").in("candidature_id", ids).limit(10000),
  ]);
  if (e.error || m.error) throw new Error("mails");
  const entretiens = new Map<string, { id: string; debut: string; statut: string; type: string; lienVisio: string | null }[]>();
  for (const x of e.data ?? []) {
    const l = entretiens.get(x.candidature_id as string) ?? [];
    l.push({ id: x.id as string, debut: x.debut as string, statut: x.statut as string, type: x.type_entretien as string, lienVisio: (x.lien_visio as string | null) ?? null });
    entretiens.set(x.candidature_id as string, l);
  }
  const envoyes = new Map((m.data ?? []).map((x) => [`${x.candidature_id}|${x.modele_id}`, x.envoye_le as string]));
  const lignes: LigneMail[] = [];
  for (const k of cartes) {
    const ent = prochainEntretien(entretiens.get(k.id as string) ?? [], new Date());
    const modeles = modelesEtape(k.colonne as string, {
      prenom: k.prenom as string, nom: k.nom as string, poste: offres.get(k.offre_id as string) ?? "",
      entretien: ent ? { debut: ent.debut, type: ent.type, lienVisio: ent.lienVisio } : null, delaiReponse: (k.offre_delai_reponse as string | null) ?? null,
    });
    for (const mo of modeles) {
      const adresseOk = typeof k.email === "string" && EMAIL.test(k.email);
      const blocage: Blocage | null = !adresseOk ? "sans_adresse" : controleMessage(signer(mo.texte, ctx.libelle)) ? "a_completer" : null;
      lignes.push({ carteId: k.id as string, offreId: k.offre_id as string, offre: offres.get(k.offre_id as string) ?? "", nom: k.nom as string, prenom: k.prenom as string, colonne: k.colonne as string, modeleId: mo.id, libelle: mo.libelle, blocage, envoyeLe: envoyes.get(`${k.id}|${mo.id}`) ?? null });
    }
  }
  return { statut: "ok", lignes };
}

/** Envoi en masse : 1 à 200 couples ; chaque envoi repasse par le contrôle de droit, d'adresse, de texte et le verrou anti double envoi. */
export async function envoyerMailsEnMasse(ctx: CtxRec, couples: unknown): Promise<ResultatMasse | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "mails_masse_ecriture", null, null); return refuse; }
  if (!Array.isArray(couples) || couples.length === 0 || couples.length > MAX_MAILS_MASSE) return echec("REC_MASSE_SELECTION");
  const vus = new Set<string>();
  for (const x of couples) {
    if (typeof x !== "object" || x === null || !idOpaque((x as { carteId?: unknown }).carteId) || typeof (x as { modeleId?: unknown }).modeleId !== "string") return echec("REC_MASSE_SELECTION");
    const cle = `${(x as { carteId: string }).carteId}|${(x as { modeleId: string }).modeleId}`;
    if (vus.has(cle)) return echec("REC_MASSE_SELECTION");
    vus.add(cle);
  }
  const liste = couples as { carteId: string; modeleId: string }[];
  const details: ResultatMasse["details"] = [];
  for (let i = 0; i < liste.length; i += 5) {
    const lot = await Promise.all(liste.slice(i, i + 5).map(async (x) => {
      const r = await envoyerMessageCandidat(ctx, x.carteId, x.modeleId, null, false).catch(() => ({ statut: "echec" as const, code: "REC_MESSAGE_ENVOI" }));
      return { carteId: x.carteId, issue: issueDe(r as { statut: string; code?: string }) };
    }));
    details.push(...lot);
  }
  const n = (i: Issue) => details.filter((d) => d.issue === i).length;
  return { statut: "ok", envoyes: n("envoye"), dejaEnvoyes: n("deja_envoye"), bloques: n("a_completer") + n("sans_adresse"), echecs: n("echec") + n("refuse"), details };
}
