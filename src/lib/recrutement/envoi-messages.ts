/**
 * Envoi réel des messages au candidat (lot L, RG-REC-66). SERVEUR UNIQUEMENT.
 * Protégé par deux verrous : la variable ENVOI_CANDIDATS_ACTIF doit valoir « oui », et une clé RESEND_API_KEY doit être présente.
 * Sans les deux : rien n'est envoyé, rien n'est marqué comme envoyé. Les textes reprennent les modèles déjà relus (modeles-refus).
 */
import { admin } from "./contexte";
import { modelesRefus, MENTION_NON_ENVOYE } from "./modeles-refus";

export const URL_ENVOI = "https://api.resend.com/emails";

export function envoiActif(env: Record<string, string | undefined> = process.env): boolean {
  return env.ENVOI_CANDIDATS_ACTIF === "oui" && !!env.RESEND_API_KEY;
}

export function sujetEtTexte(type: "accuse" | "refus", c: { prenom: string; nom: string; poste: string }): { sujet: string; texte: string } {
  if (type === "accuse") {
    return {
      sujet: `Votre candidature au poste de ${c.poste}`,
      texte: `Bonjour ${c.prenom},\n\nNous avons bien reçu votre candidature au poste de ${c.poste}. Nous revenons vers vous dès que votre dossier a été étudié.\n\nCordialement,\nLe service RH`,
    };
  }
  const modele = modelesRefus(c).find((m) => m.id === "direct");
  return { sujet: `Votre candidature au poste de ${c.poste}`, texte: modele?.texte.replace(/\n\n\[.*$/s, "") ?? "" };
}

export async function envoyerMessagesEnAttente(env: Record<string, string | undefined> = process.env, limite = 20): Promise<{ envoyes: number; echecs: number; inactif?: true }> {
  if (!envoiActif(env)) return { envoyes: 0, echecs: 0, inactif: true };
  const a = admin();
  const { data, error } = await a.from("messages_candidat").select("id, type, candidature_id").eq("statut", "en_attente").order("cree_le", { ascending: true }).limit(limite);
  if (error) throw new Error("file");
  let envoyes = 0;
  let echecs = 0;
  for (const m of data ?? []) {
    const c = await a.from("candidatures").select("prenom, nom, email, offre_id").eq("id", m.candidature_id).maybeSingle();
    const o = c.data ? await a.from("offres_emploi").select("intitule").eq("id", c.data.offre_id).maybeSingle() : null;
    if (!c.data || !o?.data) { echecs++; await a.from("messages_candidat").update({ statut: "echec" }).eq("id", m.id); continue; }
    const { sujet, texte } = sujetEtTexte(m.type as "accuse" | "refus", { prenom: c.data.prenom, nom: c.data.nom, poste: o.data.intitule });
    const r = await fetch(URL_ENVOI, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: env.ENVOI_EXPEDITEUR ?? "onboarding@resend.dev", to: [c.data.email], subject: sujet, text: `${texte}\n\n${MENTION_NON_ENVOYE}` }),
    }).catch(() => null);
    if (r && r.ok) {
      envoyes++;
      await a.from("messages_candidat").update({ statut: "envoye", envoye_le: new Date().toISOString() }).eq("id", m.id);
    } else {
      echecs++;
      await a.from("messages_candidat").update({ statut: "echec" }).eq("id", m.id);
    }
  }
  return { envoyes, echecs };
}
