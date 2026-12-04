/**
 * Envoi de courriels du dossier d'arrivée (D-265, RG-REC-110, S-REC-27). SERVEUR UNIQUEMENT.
 * - Service configuré (COURRIEL_API_CLE + COURRIEL_EXPEDITEUR dans les variables d'environnement) : envoi réel par l'API HTTPS du service.
 * - Sinon MODE DÉMONSTRATION : le courriel est conservé dans la boîte d'envoi de démonstration, lisible du RH_ADMIN seul. Aucun courriel réel ne part.
 * Aucune clé dans le dépôt ; le contenu d'un courriel (lien, code) n'est jamais écrit dans la trace.
 */
import { admin } from "./contexte";

export interface Courriel { destinataire: string; objet: string; corps: string }
export type ModeEnvoi = "reel" | "demo";
export const modeEnvoi = (): ModeEnvoi => (process.env.COURRIEL_API_CLE && process.env.COURRIEL_EXPEDITEUR ? "reel" : "demo");

/** Envoie les courriels DANS L'ORDRE ; `false` au premier échec (le serveur n'enregistre alors rien). */
export async function envoyerCourriels(onboardingId: string, liste: Courriel[]): Promise<boolean> {
  try {
    if (modeEnvoi() === "reel") {
      for (const c of liste) {
        const r = await fetch(process.env.COURRIEL_API_URL || "https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${process.env.COURRIEL_API_CLE}`, "Content-Type": "application/json" },
          body: JSON.stringify({ from: process.env.COURRIEL_EXPEDITEUR, to: [c.destinataire], subject: c.objet, text: c.corps }),
        });
        if (!r.ok) return false;
      }
      return true;
    }
    for (const c of liste) {
      const { error } = await admin().from("courriels_demo").insert({ onboarding_id: onboardingId, destinataire: c.destinataire, objet: c.objet, corps: c.corps });
      if (error) return false;
    }
    return true;
  } catch {
    return false;
  }
}
