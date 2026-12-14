/**
 * Créneaux d'entretien (E-05, RG-ENT-62) : contrôles puis données. L'évaluateur propose (vue de gestion), la personne évaluée choisit (vue Collaborateur) ;
 * l'invitation .ics est délivrée aux deux parties seulement, pour un entretien planifié. Écriture par fonctions SQL ; le navigateur n'envoie que des choix.
 */
import { admin, echec, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { creneauxDe, droitEntretien } from "./entretien";
import { icsEntretien, nettoyerCreneaux } from "./creneaux";

export async function proposerCreneaux(ctx: CtxRec, id: unknown, brut: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitEntretien(ctx, id, "entretien_ecriture");
  if (!d || d.role !== "evaluateur") { if (d) await tracerRefus(ctx, "creneaux_proposer", d.e.id); return refuse; }
  const c = nettoyerCreneaux(brut, ctx.dateRef);
  if (!c.ok) return echec(c.code);
  const r = await rpc("ent_creneaux_proposer", { p_id: d.e.id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_creneaux: c.creneaux, p_aujourdhui: ctx.dateRef });
  if (!r.ok) return echec(r.code);
  return { statut: "ok" };
}

export async function choisirCreneau(ctx: CtxRec, id: unknown, jour: unknown, heure: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitEntretien(ctx, id, "entretien_ecriture");
  if (!d || d.role !== "evalue") { if (d) await tracerRefus(ctx, "creneau_choisir", d.e.id); return refuse; }
  if (typeof jour !== "string" || typeof heure !== "string") return echec("ENT_CRENEAUX");
  const r = await rpc("ent_creneau_choisir", { p_id: d.e.id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_jour: jour, p_heure: heure });
  if (!r.ok) return echec(r.code);
  return { statut: "ok" };
}

/** Invitation .ics : l'évaluateur et la personne évaluée seulement (jamais la RH ni le manager de la ligne : ce n'est pas leur agenda), créneau choisi obligatoire. */
export async function invitationEntretien(ctx: CtxRec, id: unknown, maintenant: Date): Promise<{ statut: "ok"; contenu: string; nom: string } | Refus> {
  const d = await droitEntretien(ctx, id, "creneaux_ics");
  if (!d || (d.role !== "evaluateur" && d.role !== "evalue")) { if (d) await tracerRefus(ctx, "creneaux_ics", d.e.id); return refuse; }
  const cx = (await creneauxDe(d.e.id))?.find((x) => x.statut === "choisi");
  if (!cx) return refuse;
  const autre = d.role === "evalue" ? d.e.id_evaluateur : d.e.id_evalue;
  const p = await admin().from("collaborateurs").select("prenom, nom").eq("id_collaborateur", autre).maybeSingle();
  const avec = p.data ? `${p.data.prenom} ${p.data.nom}` : "entretien";
  const horodatage = maintenant.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return { statut: "ok", contenu: icsEntretien({ id: d.e.id, typeLibelle: "Entretien", avec, creneau: cx }, horodatage), nom: `entretien-${cx.jour}.ics` };
}
