/**
 * D-580 : routage des demandes de recrutement vers le RH référent du manager (écart au D-269 : « tout le RH voit tout » devient « le référent traite »). SERVEUR UNIQUEMENT.
 * RG-REC-DEM-07 : une demande n'est visible et traitable que par le RH référent du manager qui l'a déposée ; sans référent, ou si le référent n'est plus
 * un RH_ADMIN actif, tous les RH la voient (jamais de demande orpheline). Une demande déjà décidée reste visible de la personne qui l'a décidée (historique, D-269).
 * Le périmètre vient de la session et de la base, jamais du navigateur.
 */
import { admin, type CtxRec } from "./contexte";

export interface LigneReferent { id: number; referent: number | null }

/** Fonction pure : identifiants des managers dont les demandes sont réservées à un AUTRE RH que `moi`. */
export function managersReserves(moi: number, lignes: LigneReferent[], rhActifs: Set<number>): number[] {
  return lignes.filter((l) => l.referent != null && l.referent !== moi && rhActifs.has(l.referent)).map((l) => l.id);
}

/** Managers dont les demandes ne sont PAS pour ce RH (lecture serveur : référents renseignés + RH_ADMIN actifs). */
export async function managersReservesAutres(ctx: CtxRec): Promise<number[]> {
  const a = admin();
  const r = await a.from("collaborateurs").select("id_collaborateur, id_rh_referent").not("id_rh_referent", "is", null);
  if (r.error) throw new Error("referents");
  const lignes = (r.data ?? []).map((x) => ({ id: x.id_collaborateur as number, referent: x.id_rh_referent as number }));
  if (!lignes.length) return [];
  const ids = [...new Set(lignes.map((l) => l.referent))];
  const rh = await a.from("collaborateurs").select("id_collaborateur, date_embauche, date_fin_contrat").eq("profil_acces", "RH_ADMIN").in("id_collaborateur", ids);
  if (rh.error) throw new Error("referents");
  const j = ctx.dateRef;
  const actifs = new Set((rh.data ?? []).filter((x) => x.date_embauche <= j && (!x.date_fin_contrat || x.date_fin_contrat >= j)).map((x) => x.id_collaborateur as number));
  return managersReserves(ctx.moi.id, lignes, actifs);
}

/** Ce RH peut-il traiter la demande de ce manager ? (contrôle d'écriture, mêmes règles que la lecture). */
export async function rhPeutTraiter(ctx: CtxRec, idManager: number): Promise<boolean> {
  return !(await managersReservesAutres(ctx)).includes(idManager);
}

/** Liste des RH_ADMIN actifs proposés comme référent (réservé au RH en vue RH ; noms seulement). */
export async function listerRhReferents(ctx: CtxRec): Promise<{ id: number; nom: string }[] | null> {
  if (!ctx.estRh) return null;
  const r = await admin().from("collaborateurs").select("id_collaborateur, nom, prenom, date_embauche, date_fin_contrat").eq("profil_acces", "RH_ADMIN");
  if (r.error) throw new Error("referents");
  const j = ctx.dateRef;
  return (r.data ?? []).filter((x) => x.date_embauche <= j && (!x.date_fin_contrat || x.date_fin_contrat >= j))
    .map((x) => ({ id: x.id_collaborateur as number, nom: `${x.prenom} ${x.nom}` })).sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
}
