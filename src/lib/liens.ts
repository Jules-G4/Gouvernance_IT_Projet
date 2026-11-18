/**
 * Adresses de la page « Suivi des imports » (D-052 point 4) : une seule page, trois onglets.
 * Les anciennes adresses (/administration/import/historique, /administration/incoherences,
 * /administration/incoherences/historique) redirigent vers le bon onglet.
 */
export const ONGLETS_SUIVI = ["imports", "rejets", "incoherences"] as const;
export type OngletSuivi = (typeof ONGLETS_SUIVI)[number];

export const URL_SUIVI = "/administration/suivi-imports";

export const urlSuivi = (onglet: OngletSuivi) => `${URL_SUIVI}?onglet=${onglet}`;

/** Onglet demandé dans l'adresse ; « imports » si la valeur est absente ou inconnue. */
export function ongletDepuis(valeur: string | string[] | undefined): OngletSuivi {
  const v = Array.isArray(valeur) ? valeur[0] : valeur;
  return (ONGLETS_SUIVI as readonly string[]).includes(v ?? "") ? (v as OngletSuivi) : "imports";
}
