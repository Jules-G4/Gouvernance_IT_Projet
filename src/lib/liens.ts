/**
 * Page « Imports » (D-076, menu M3) : une seule page, trois onglets : Importer, À traiter, Historique.
 * Les anciennes adresses (/administration/import, /administration/suivi-imports, /administration/incoherences...)
 * redirigent vers le bon onglet ; le contrôle des droits est fait par chaque onglet sur le serveur.
 */
export const ONGLETS_IMPORTS = ["importer", "a-traiter", "historique"] as const;
export type OngletImports = (typeof ONGLETS_IMPORTS)[number];
/** Anciens noms d'onglets du « Suivi des imports » (D-052), toujours acceptés dans l'adresse. */
export type OngletSuivi = "imports" | "rejets" | "incoherences";

export const URL_IMPORTS = "/imports";
export const URL_SUIVI = URL_IMPORTS;

export const urlImports = (onglet: OngletImports) => `${URL_IMPORTS}?onglet=${onglet}`;
/** Compatible avec les anciens appels : incohérences → À traiter ; imports et rejets → Historique. */
export const urlSuivi = (onglet: OngletSuivi) => urlImports(onglet === "incoherences" ? "a-traiter" : "historique");

const ANCIENS: Record<string, OngletImports> = { imports: "historique", rejets: "historique", incoherences: "a-traiter" };

/** Onglet demandé dans l'adresse ; « importer » si la valeur est absente ou inconnue. */
export function ongletDepuis(valeur: string | string[] | undefined): OngletImports {
  const v = (Array.isArray(valeur) ? valeur[0] : valeur) ?? "";
  if ((ONGLETS_IMPORTS as readonly string[]).includes(v)) return v as OngletImports;
  return ANCIENS[v] ?? "importer";
}
