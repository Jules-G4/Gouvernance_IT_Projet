/**
 * D-570 (RG-REC-170 à 175) : post LinkedIn automatique à la publication d'une offre. Calcul PUR (texte du post, état du jeton, adresses OAuth).
 * C'est un POST sur le profil du compte Jules (« Share on LinkedIn », scope w_member_social), PAS une offre « Jobs » LinkedIn (agrément partenaire requis).
 * Le post ne contient que des données déjà publiques du site carrière : poste, contrat, lieu s'il existe, lien. Jamais de nom de personne, de salaire ni de motif.
 */
export const SCOPES_LINKEDIN = "openid profile w_member_social";
export const DUREE_JETON_JOURS = 60;
export const SEUIL_RAPPEL_JOURS = 7;
export const LONGUEUR_MAX_POST = 3000;

export interface DonneesPost { intitule: string; contrat: string | null; lieu?: string | null; url: string }

/** Texte du post : court, sans emoji décoratif superflu, lien de candidature en dernière ligne (LinkedIn en tire l'aperçu). */
export function texteDuPost(d: DonneesPost): string {
  const detail = [d.contrat, d.lieu].map((x) => (x ?? "").trim()).filter(Boolean).join(" · ");
  const lignes = [`Nous recrutons : ${d.intitule.trim()}`, ...(detail ? [detail] : []), "", "Découvrez l'offre et postulez sur notre site carrière :", d.url];
  return lignes.join("\n").slice(0, LONGUEUR_MAX_POST);
}

export type EtatJeton = "absent" | "valide" | "bientot" | "expire";
export function etatJeton(expireLe: string | Date | null | undefined, maintenant: Date = new Date()): EtatJeton {
  if (!expireLe) return "absent";
  const t = new Date(expireLe).getTime();
  if (Number.isNaN(t)) return "absent";
  const restant = t - maintenant.getTime();
  if (restant <= 0) return "expire";
  return restant <= SEUIL_RAPPEL_JOURS * 86_400_000 ? "bientot" : "valide";
}
export const joursRestants = (expireLe: string | Date, maintenant: Date = new Date()): number =>
  Math.max(0, Math.ceil((new Date(expireLe).getTime() - maintenant.getTime()) / 86_400_000));

export const urlRedirectionLinkedin = (base: string) => `${base.replace(/\/$/, "")}/api/linkedin/callback`;

export function urlAutorisationLinkedin(clientId: string, redirectUri: string, state: string): string {
  const p = new URLSearchParams({ response_type: "code", client_id: clientId, redirect_uri: redirectUri, state, scope: SCOPES_LINKEDIN });
  return `https://www.linkedin.com/oauth/v2/authorization?${p.toString()}`;
}

export const urlPostLinkedin = (urn: string) => `https://www.linkedin.com/feed/update/${encodeURIComponent(urn)}/`;

/** Codes d'échec (jamais de texte brut de LinkedIn ni de donnée personnelle) -> message pour le RH. */
export const MESSAGES_ECHEC: Record<string, string> = {
  non_connecte: "Le compte LinkedIn de Jules n'est pas connecté.",
  jeton_expire: "La connexion LinkedIn a expiré (60 jours). Reconnecte le compte.",
  config: "L'application LinkedIn n'est pas configurée sur le site.",
  refuse: "LinkedIn a refusé la publication (droits ou connexion à renouveler).",
  limite: "LinkedIn limite temporairement les publications : réessaie plus tard.",
  reseau: "LinkedIn ne répond pas pour l'instant.",
  inconnue: "La publication sur LinkedIn n'a pas abouti.",
};
export const messageEchec = (code: string | null | undefined): string => MESSAGES_ECHEC[code ?? "inconnue"] ?? MESSAGES_ECHEC.inconnue;
