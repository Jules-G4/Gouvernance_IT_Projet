/**
 * D-321 (RG-CAR-30 à 33) : suivi de candidature côté candidat. Règles PURES.
 * Le lien contient l'identifiant de la candidature et une signature HMAC (secret du site) : on ne peut ni le deviner ni passer d'une candidature à une autre.
 * La page ne montre que l'étape en clair, la date de candidature et un délai moyen agrégé : jamais de nom, de note, de motif ni de coordonnées.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

const signer = (secret: string, carteId: string) => createHmac("sha256", secret).update(`suivi:${carteId}`).digest("base64url");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const fabriquerJetonSuivi = (secret: string, carteId: string) => `${carteId}.${signer(secret, carteId)}`;

export function lireJetonSuivi(secret: string, jeton: unknown): string | null {
  if (typeof jeton !== "string" || jeton.length > 100) return null;
  const [id, sig, reste] = jeton.split(".");
  if (!id || !sig || reste !== undefined || !UUID.test(id)) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(signer(secret, id));
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}

export interface EtapeSuivi { code: "recue" | "etude" | "entretien" | "offre" | "integre" | "terminee"; titre: string; phrase: string }
/** Étape en clair d'après la colonne du Kanban (jamais le nom interne ni le motif d'un refus). */
export function etapeSuivi(colonne: string): EtapeSuivi {
  switch (colonne) {
    case "Nouveau": return { code: "recue", titre: "Candidature reçue", phrase: "Nous avons bien reçu ta candidature. Notre équipe va la lire." };
    case "Présélectionné": return { code: "etude", titre: "Candidature en cours d'étude", phrase: "Ta candidature a retenu notre attention. Nous revenons vers toi pour la suite." };
    case "Entretien planifié": return { code: "entretien", titre: "Entretien à venir", phrase: "Un entretien est prévu. Le détail t'a été envoyé par courriel." };
    case "Offre envoyée": return { code: "offre", titre: "Proposition envoyée", phrase: "Nous t'avons envoyé une proposition. Nous attendons ta réponse." };
    case "Intégré": return { code: "integre", titre: "Bienvenue !", phrase: "Ta candidature est retenue : l'équipe RH t'accompagne pour ton arrivée." };
    default: return { code: "terminee", titre: "Processus terminé", phrase: "Ta candidature n'a pas été retenue pour ce poste. Merci pour ton intérêt, nous gardons ta candidature selon la durée annoncée à l'envoi." };
  }
}

/** Délai moyen de première réponse (jours entiers), seulement à partir de 5 réponses ; sinon null. */
export function delaiMoyenReponse(jours: number[]): number | null {
  const l = jours.filter((j) => Number.isFinite(j) && j >= 0);
  return l.length < 5 ? null : Math.round(l.reduce((s, j) => s + j, 0) / l.length);
}
