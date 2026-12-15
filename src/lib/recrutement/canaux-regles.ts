/**
 * D-482 (RG-REC-160) : canaux de diffusion d'une offre. Calcul PUR. Le « site carrière » est toujours inclus (non décochable) ;
 * les autres canaux sont une information de suivi saisie par le RH (aucun envoi automatique vers un site externe).
 */
export const CANAUX = [
  { code: "site_carriere", libelle: "Site carrière" },
  { code: "linkedin", libelle: "LinkedIn" },
  { code: "indeed", libelle: "Indeed" },
  { code: "welcome_to_the_jungle", libelle: "Welcome to the Jungle" },
  { code: "apec", libelle: "APEC" },
  { code: "france_travail", libelle: "France Travail" },
  { code: "jobteaser", libelle: "JobTeaser" },
  { code: "cooptation", libelle: "Cooptation interne" },
  { code: "autre", libelle: "Autre" },
] as const;
export const CODES_CANAUX: readonly string[] = CANAUX.map((c) => c.code);
export const CANAUX_PAR_DEFAUT: string[] = ["site_carriere"];

/** Normalise une saisie : codes connus, sans doublon, « site carrière » toujours présent et en premier, ordre du référentiel. */
export function normaliserCanaux(brut: unknown): string[] {
  const choisis = new Set<string>(["site_carriere"]);
  if (Array.isArray(brut)) for (const x of brut) if (typeof x === "string" && CODES_CANAUX.includes(x)) choisis.add(x);
  return CODES_CANAUX.filter((c) => choisis.has(c));
}
export const libelleCanal = (code: string): string => CANAUX.find((c) => c.code === code)?.libelle ?? code;
