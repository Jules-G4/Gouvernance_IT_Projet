"use server";
/**
 * Action serveur du dépôt de candidature (public, sans session). Le navigateur n'envoie QUE : le jeton signé du formulaire, ses saisies, son fichier et le
 * champ-piège. Offre, version du texte, date, source, colonne, auteur et limites sont décidés par le serveur et la base. L'origine de la requête est
 * contrôlée par Next.js pour les actions serveur (même site seulement). Aucune adresse n'est écrite dans un journal : elle sert à un compteur HACHÉ.
 */
import { headers } from "next/headers";
import { deciderSignature, envoyerCodeSignature } from "@/lib/recrutement/signature";
import { deposer, type ResultatDepot } from "@/lib/carriere/service";
import { lireCompetencesConfirmees } from "@/lib/carriere/competences-depot";
import { LIMITES } from "@/lib/carriere/regles";
import { CHAMP_DOCUMENT, GENRES_DOCUMENT } from "@/lib/recrutement/documents-regles";

/** Ce que le navigateur reçoit : jamais d'identifiant interne ni de cause technique. */
export type ReponseDepot = ResultatDepot;

const CHAMPS = ["nom", "prenom", "email", "telephone", "message"] as const;

async function adresseVisiteur(): Promise<string> {
  const h = await headers();
  // Sur Vercel, ces en-têtes sont posés par la plateforme (le navigateur ne peut pas les imposer).
  return (h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "").trim();
}

export async function actionDeposer(formData: FormData): Promise<ReponseDepot> {
  try {
    const saisie: Record<string, unknown> = {};
    for (const c of CHAMPS) { const v = formData.get(c); saisie[c] = typeof v === "string" ? v : ""; }
    saisie.case = formData.get("case") === "on";
    // D-204 : réponses aux questions de l'offre (q1 à q5) : seulement des textes ; le serveur les relit contre les questions de l'offre
    const reponses: Record<string, string> = {};
    for (let i = 1; i <= 5; i++) { const v = formData.get(`q${i}`); if (typeof v === "string") reponses[String(i)] = v.slice(0, 1200); }
    saisie.reponses = reponses;
    const f = formData.get("cv");
    let fichier = null;
    if (f instanceof File && f.size > 0) {
      // Un fichier trop gros n'est pas lu en entier : seule sa taille réelle sert au refus.
      const octets = f.size > LIMITES.cvOctets ? new Uint8Array(0) : new Uint8Array(await f.arrayBuffer());
      fichier = { nom: f.name, type: f.type, octets, taille: f.size };
    }
    // D-208 : documents complémentaires facultatifs (lettre de motivation, de recommandation) ; un fichier trop gros n'est pas lu en entier
    const documents = [];
    for (const genre of GENRES_DOCUMENT) {
      const d = formData.get(CHAMP_DOCUMENT[genre]);
      if (d instanceof File && d.size > 0) documents.push({ genre, fichier: { nom: d.name, type: d.type, octets: d.size > LIMITES.cvOctets ? new Uint8Array(0) : new Uint8Array(await d.arrayBuffer()), taille: d.size } });
    }
    // D-417 : compétences vérifiées par le candidat (null = champ absent : le serveur analyse le PDF lui-même)
    const competences = lireCompetencesConfirmees(formData.get("competences"));
    return await deposer({ jeton: formData.get("jeton"), piege: formData.get("site_web"), saisie, fichier, documents, competences, ip: await adresseVisiteur() });
  } catch {
    return { statut: "probleme" };
  }
}

/** D-334 (RG-REC-143) : décision du candidat sur son offre de contrat (lien secret, sans session). Le serveur relit le document et son empreinte ; l'adresse ne sert qu'à un compteur HACHÉ. */
export async function actionDecisionSignature(secret: string, saisie: { decision: string; nom: string; lu: boolean; code?: string }) {
  try { return await deciderSignature(secret, saisie, await adresseVisiteur()); } catch { return { statut: "echec" as const, code: "REC_ERREUR" }; }
}

/** D-336 (RG-REC-146) : le candidat demande l'envoi du code de confirmation par courriel. */
export async function actionCodeSignature(secret: string) {
  try { return await envoyerCodeSignature(secret, await adresseVisiteur()); } catch { return { statut: "echec" as const, code: "REC_ERREUR" }; }
}
