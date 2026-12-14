/**
 * D-427 (RG-REC-139 bis) : salariés que l'on peut désigner comme « salarié remplacé » d'un CDD de remplacement. SERVEUR UNIQUEMENT.
 * Manager (vue manager) : sa ligne hiérarchique (directs et indirects, D-006), actifs, hors lui-même ; RH (vue RH) : tous les salariés actifs.
 * Autre rôle ou vue : liste vide. Le périmètre vient de la session ; le navigateur n'envoie qu'un identifiant, revérifié ici avant toute écriture.
 */
import { ligneHierarchique } from "@/lib/collaborateurs/acces";
import { admin, type CtxRec } from "./contexte";
import { noeuds } from "./interne";

export interface SalarieChoix { id: number; libelle: string }

export async function salariesRemplacables(ctx: CtxRec): Promise<SalarieChoix[]> {
  const estManager = ctx.moi.profil === "MANAGER" && ctx.vue === "manager";
  if (!ctx.estRh && !estManager) return [];
  let q = admin().from("collaborateurs").select("id_collaborateur, nom, prenom, code_service, date_embauche, date_fin_contrat").limit(2000);
  if (!ctx.estRh) {
    const ids = [...ligneHierarchique(ctx.moi.id, await noeuds(), ctx.dateRef)];
    if (ids.length === 0) return [];
    q = q.in("id_collaborateur", ids);
  }
  const { data, error } = await q;
  if (error) throw new Error("salaries");
  return (data ?? [])
    .filter((p) => p.date_embauche <= ctx.dateRef && (!p.date_fin_contrat || p.date_fin_contrat >= ctx.dateRef))
    .sort((a, b) => `${a.nom} ${a.prenom}`.localeCompare(`${b.nom} ${b.prenom}`, "fr"))
    .map((p) => ({ id: p.id_collaborateur as number, libelle: `${p.nom} ${p.prenom}${p.code_service ? ` (${p.code_service})` : ""}` }));
}

/** Contrôle serveur : l'identifiant choisi figure bien dans la liste autorisée pour cette session. */
export async function salarieAutorise(ctx: CtxRec, id: number): Promise<boolean> {
  return (await salariesRemplacables(ctx)).some((s) => s.id === id);
}

/** Nom d'un salarié pour l'affichage (« NOM Prénom »), ou null. Appelé seulement pour des demandes/offres déjà autorisées. */
export async function nomsSalaries(ids: number[]): Promise<Map<number, string>> {
  const m = new Map<number, string>();
  if (!ids.length) return m;
  const { data, error } = await admin().from("collaborateurs").select("id_collaborateur, nom, prenom").in("id_collaborateur", ids);
  if (error) throw new Error("salaries");
  for (const p of data ?? []) m.set(p.id_collaborateur as number, `${p.prenom} ${p.nom}`);
  return m;
}
