/**
 * D-329 (RG-REC-140) : génération et révocation du lien d'agenda abonnable. SERVEUR UNIQUEMENT.
 * RH (vue RH) et manager (vue manager) seulement, pour SON propre agenda : l'identité vient de la session. Le lien en clair n'est renvoyé qu'une fois.
 */
import { admin, refuse, tracerRefus, type CtxRec, type Refus } from "./contexte";
import { empreinteAgenda, lienAbonnement, lienAgenda, nouveauSecretAgenda } from "./agenda-regles";
import { baseSite } from "@/lib/carriere/diffusion";

const concerne = (ctx: CtxRec) => ctx.estRh || (ctx.moi.profil === "MANAGER" && ctx.vue === "manager");

export async function agendaActif(ctx: CtxRec): Promise<boolean | null> {
  if (!concerne(ctx)) return null;
  const { data, error } = await admin().from("agenda_jetons").select("id_collaborateur").eq("id_collaborateur", ctx.moi.id).maybeSingle();
  return error ? false : !!data; // lecture tolérante : sans la migration, « pas de lien »
}

export async function genererLienAgenda(ctx: CtxRec): Promise<{ statut: "ok"; lien: string; abonnement: string } | Refus> {
  if (!concerne(ctx)) { await tracerRefus(ctx, "agenda_generer", null, null); return refuse; }
  const secret = nouveauSecretAgenda();
  const { error } = await admin().from("agenda_jetons").upsert({ id_collaborateur: ctx.moi.id, empreinte: empreinteAgenda(secret), cree_le: new Date().toISOString() }, { onConflict: "id_collaborateur" });
  if (error) throw new Error("agenda");
  const lien = lienAgenda(baseSite(), secret);
  return { statut: "ok", lien, abonnement: lienAbonnement(lien) };
}

export async function revoquerLienAgenda(ctx: CtxRec): Promise<{ statut: "ok" } | Refus> {
  if (!concerne(ctx)) { await tracerRefus(ctx, "agenda_revoquer", null, null); return refuse; }
  const { error } = await admin().from("agenda_jetons").delete().eq("id_collaborateur", ctx.moi.id);
  if (error) throw new Error("agenda");
  return { statut: "ok" };
}
