/**
 * Point central des erreurs de base de données (colonne, table ou fonction manquante après une migration oubliée).
 *
 * Tous les services (absences, tableau de bord, recherche, import) lèvent leurs erreurs de lecture ou d'écriture par
 * `erreurService`. Si l'objet manquant est détecté, l'erreur levée est une `ErreurBaseNonAJour` : la page affiche alors
 * le message neutre « La base n'est pas à jour… » (aucun nom technique visible) et le journal serveur reçoit le code
 * d'erreur et le nom de l'objet manquant, pour que l'équipe sache quelle migration rejouer (supabase/controle-migrations.sql).
 * Fichier sans dépendance : aucun secret, aucune donnée de personne n'est journalisé.
 */

/** 42703 colonne, 42P01 table, PGRST202 fonction ; PGRST204 / PGRST205 : mêmes cas vus par le cache de schéma de PostgREST. */
export const CODES_BASE_PAS_A_JOUR = ["42703", "42P01", "PGRST202", "PGRST204", "PGRST205"] as const;

export type ErreurSupabase = { code?: string | null; message?: string | null; details?: string | null } | null | undefined;

export class ErreurBaseNonAJour extends Error {
  constructor(readonly code: string, readonly objet: string, nom: string) {
    super(`base non à jour (${code}) : ${objet} [${nom}]`);
    this.name = "ErreurBaseNonAJour";
  }
}

/** Nom de l'objet manquant, lu dans le message de PostgREST ou de PostgreSQL (journal serveur seulement). */
export function objetManquant(error: NonNullable<ErreurSupabase>): string {
  const texte = `${error.message ?? ""} ${error.details ?? ""}`;
  const motif =
    /column\s+"?([\w.]+)"?\s+(?:of relation\s+"?([\w.]+)"?\s+)?does not exist/i.exec(texte) ??
    /relation\s+"([\w.]+)"\s+does not exist/i.exec(texte) ??
    /Could not find the (?:function|table)\s+'?([\w.]+)/i.exec(texte) ??
    /Could not find the '([\w.]+)' column of '([\w.]+)'/i.exec(texte);
  if (!motif) return "inconnu";
  return motif[2] && /column/i.test(motif[0]) && !motif[1].includes(".") ? `${motif[2]}.${motif[1]}` : motif[1];
}

/** Vrai si l'erreur dit qu'un objet de base manque. */
export const estBasePasAJour = (error: ErreurSupabase): boolean => !!error?.code && (CODES_BASE_PAS_A_JOUR as readonly string[]).includes(error.code);

/**
 * Transforme l'erreur d'une requête Supabase en erreur à lever. `nom` = étape en échec (journal seulement).
 * Usage : `if (error) throw erreurService(error, "demandes");`
 */
export function erreurService(error: ErreurSupabase, nom: string): Error {
  if (error && estBasePasAJour(error)) {
    const e = new ErreurBaseNonAJour(error.code as string, objetManquant(error), nom);
    console.error(`[base non à jour] code ${e.code}, objet manquant : ${e.objet} (étape : ${nom}). Rejouer la migration correspondante (supabase/controle-migrations.sql).`);
    return e;
  }
  return new Error(nom);
}

/** Vrai si l'erreur interceptée vient d'une base non à jour (pour choisir le message affiché). */
export const estErreurBasePasAJour = (e: unknown): e is ErreurBaseNonAJour => e instanceof ErreurBaseNonAJour;

/** Texte à afficher : le message « base pas à jour » si c'est la cause, sinon le texte habituel de la page. */
export const texteSelonErreur = (e: unknown, parDefaut: string, messageBase: string): string => (estErreurBasePasAJour(e) ? messageBase : parDefaut);

/** Réponse d'une action serveur en échec : `base: true` signale une base non à jour (voir `avecContexte`). */
export const reponseErreur = (e: unknown): { statut: "erreur"; base?: true } => (estErreurBasePasAJour(e) ? { statut: "erreur", base: true } : { statut: "erreur" });
/** Texte d'un échec d'action côté écran : « base pas à jour » si le serveur l'a signalé, sinon le texte habituel. */
export const texteEchecAction = (r: unknown, parDefaut: string, messageBase: string): string =>
  typeof r === "object" && r !== null && (r as { base?: boolean }).base === true ? messageBase : parDefaut;
