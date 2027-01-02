"use server";
/** Actions des réunions de l'agenda commun (D-693) : session et statut actif relus à chaque appel ; le navigateur n'envoie que ses choix. */
import { revalidatePath } from "next/cache";
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { annulerReunion, enregistrerReunion, repondreReunion, type ReponseReunion } from "@/lib/agenda/reunions";
import { messageReunion, type SaisieReunion } from "@/lib/agenda/reunions-regles";

async function agir(f: (moi: number) => Promise<ReponseReunion>): Promise<ReponseReunion> {
  try {
    const c = await contexteAbsences();
    if (c.etat !== "actif") return { statut: "echec", message: messageReunion("AGENDA_INTROUVABLE") };
    const r = await f(c.ctx.moi.id);
    if (r.statut === "ok") revalidatePath("/calendrier");
    return r;
  } catch {
    return { statut: "echec", message: messageReunion("") };
  }
}

export async function actionEnregistrerReunion(saisie: SaisieReunion) { return agir((moi) => enregistrerReunion(moi, saisie)); }
export async function actionAnnulerReunion(id: unknown) { return agir((moi) => annulerReunion(moi, id)); }
export async function actionRepondreReunion(id: unknown, reponse: unknown) { return agir((moi) => repondreReunion(moi, id, reponse)); }
