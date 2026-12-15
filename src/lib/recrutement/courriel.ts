/**
 * Envoi de courriels du dossier d'arrivée (D-265, RG-REC-110, S-REC-27). SERVEUR UNIQUEMENT.
 * - Service configuré (COURRIEL_API_CLE + COURRIEL_EXPEDITEUR dans les variables d'environnement) : envoi réel par l'API HTTPS du service.
 * - Sinon MODE DÉMONSTRATION : le courriel est conservé dans la boîte d'envoi de démonstration, lisible du RH_ADMIN seul. Aucun courriel réel ne part.
 * RG-REC-126 (D-293) : aussi les messages au candidat (cible = candidature), avec au plus une pièce jointe texte (invitation .ics).
 * Aucune clé dans le dépôt ; le contenu d'un courriel (lien, code) n'est jamais écrit dans la trace.
 */
import { admin } from "./contexte";

/** `contenu` : texte (.ics), ou fichier binaire déjà encodé en base64 si `base64` est vrai (PDF de l'offre, D-306). */
export interface PieceJointe { nom: string; type: string; contenu: string; base64?: boolean }
export interface Courriel { destinataire: string; objet: string; corps: string; pieceJointe?: PieceJointe }
/** Rattachement du courriel en mode démonstration : dossier d'arrivée (D-265) ou candidature (RG-REC-126). */
export type CibleCourriel = string | { candidatureId: string } | { departId: number };
export type ModeEnvoi = "reel" | "demo";
export const modeEnvoi = (): ModeEnvoi => (process.env.COURRIEL_API_CLE && process.env.COURRIEL_EXPEDITEUR ? "reel" : "demo");

/** Envoie les courriels DANS L'ORDRE ; `false` au premier échec (le serveur n'enregistre alors rien). */
export async function envoyerCourriels(cible: CibleCourriel, liste: Courriel[]): Promise<boolean> {
  try {
    if (modeEnvoi() === "reel") {
      for (const c of liste) {
        const r = await fetch(process.env.COURRIEL_API_URL || "https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${process.env.COURRIEL_API_CLE}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            from: process.env.COURRIEL_EXPEDITEUR, to: [c.destinataire], subject: c.objet, text: c.corps,
            ...(c.pieceJointe ? { attachments: [{ filename: c.pieceJointe.nom, content: c.pieceJointe.base64 ? c.pieceJointe.contenu : Buffer.from(c.pieceJointe.contenu).toString("base64"), content_type: c.pieceJointe.type }] } : {}),
          }),
        });
        if (!r.ok) return false;
      }
      return true;
    }
    for (const c of liste) {
      const rattachement = typeof cible === "string" ? { onboarding_id: cible } : "departId" in cible ? { depart_id: cible.departId } : { candidature_id: cible.candidatureId };
      const { error } = await admin().from("courriels_demo").insert({ ...rattachement, destinataire: c.destinataire, objet: c.objet, corps: c.corps, piece_jointe_nom: c.pieceJointe?.nom ?? null, piece_jointe: c.pieceJointe?.contenu ?? null });
      if (error) return false;
    }
    return true;
  } catch {
    return false;
  }
}
