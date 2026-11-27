/**
 * Filtres enregistrés par personne (lot M). SERVEUR : chaque lecture et écriture est limitée à l'auteur connecté.
 * Un filtre ne contient que des codes connus (statut d'offre) : aucun texte libre, aucun identifiant de candidat.
 */
import { admin, type CtxRec } from "./contexte";

export const STATUTS_FILTRABLES = ["tous", "brouillon", "publiee", "pourvue", "annulee"] as const;
export type CriteresOffres = { statut: (typeof STATUTS_FILTRABLES)[number] };

/** Valeur par défaut à l'ouverture du module, sans filtre enregistré : offres publiées. */
export const STATUT_PAR_DEFAUT: CriteresOffres["statut"] = "publiee";

/** Contrôle d'un filtre reçu : seules les clés et valeurs connues passent. */
export function validerCriteresOffres(brut: unknown): CriteresOffres | null {
  if (!brut || typeof brut !== "object" || Array.isArray(brut)) return null;
  const cles = Object.keys(brut);
  if (cles.some((k) => k !== "statut")) return null;
  const statut = (brut as { statut?: unknown }).statut;
  if (typeof statut !== "string" || !(STATUTS_FILTRABLES as readonly string[]).includes(statut)) return null;
  return { statut: statut as CriteresOffres["statut"] };
}

export function validerNomFiltre(nom: unknown): string | null {
  if (typeof nom !== "string") return null;
  const t = nom.trim();
  return t.length >= 1 && t.length <= 60 ? t : null;
}

export interface FiltreEnregistre { id: string; nom: string; criteres: CriteresOffres; parDefaut: boolean }

export async function listerFiltres(ctx: CtxRec): Promise<FiltreEnregistre[]> {
  const { data, error } = await admin().from("filtres_enregistres").select("id, nom, criteres, par_defaut")
    .eq("auteur_id", ctx.moi.id).eq("module", "offres").order("nom", { ascending: true }).limit(50);
  if (error) throw new Error("filtres");
  return (data ?? []).flatMap((x) => {
    const c = validerCriteresOffres(x.criteres);
    return c ? [{ id: x.id as string, nom: x.nom as string, criteres: c, parDefaut: x.par_defaut as boolean }] : [];
  });
}

/** Filtre par défaut de la personne, ou null. */
export async function filtreParDefaut(ctx: CtxRec): Promise<CriteresOffres | null> {
  return (await listerFiltres(ctx)).find((f) => f.parDefaut)?.criteres ?? null;
}

export async function enregistrerFiltre(ctx: CtxRec, nomBrut: unknown, criteresBruts: unknown, parDefaut: boolean): Promise<{ statut: "ok" } | { statut: "echec"; message: string }> {
  const nom = validerNomFiltre(nomBrut);
  if (!nom) return { statut: "echec", message: "Donne un nom au filtre (60 caractères au plus)." };
  const c = validerCriteresOffres(criteresBruts);
  if (!c) return { statut: "echec", message: "Ce filtre n'est pas reconnu." };
  const a = admin();
  if (parDefaut) await a.from("filtres_enregistres").update({ par_defaut: false }).eq("auteur_id", ctx.moi.id).eq("module", "offres");
  const { error } = await a.from("filtres_enregistres").upsert(
    { auteur_id: ctx.moi.id, module: "offres", nom, criteres: c, par_defaut: parDefaut },
    { onConflict: "auteur_id,module,nom" },
  );
  if (error) return { statut: "echec", message: "Le filtre n'a pas pu être enregistré. Réessaie." };
  return { statut: "ok" };
}

export async function supprimerFiltre(ctx: CtxRec, id: unknown): Promise<{ statut: "ok" } | { statut: "echec"; message: string }> {
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) return { statut: "echec", message: "Filtre introuvable." };
  const { error } = await admin().from("filtres_enregistres").delete().eq("id", id).eq("auteur_id", ctx.moi.id);
  return error ? { statut: "echec", message: "Le filtre n'a pas pu être supprimé." } : { statut: "ok" };
}
