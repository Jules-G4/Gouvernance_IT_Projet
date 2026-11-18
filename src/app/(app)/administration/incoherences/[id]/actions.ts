"use server";
/**
 * Décisions sur une ligne en incohérence (E-08, E-09). Chaque action relit en base que la personne est
 * RH_ADMIN actif AVANT d'utiliser la clé de service (P-02, P-06, INC-03) ; sinon « Accès refusé ».
 * L'auteur est la personne de la session, jamais une valeur envoyée par le navigateur (P-03).
 */
import { rhAdminOuRefus } from "@/lib/refus";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { COOKIE_MESSAGE } from "@/lib/session-constantes";
import { choisirConversion, corrigerEtValider, rejeterLigne, type IssueDecision } from "@/lib/import/decisions";
import { ACCES_REFUSE, IMPORT, MESSAGES_INC } from "@/lib/libelles";
import { adminServeur, motDePasseDemo } from "@/lib/supabase/admin";

export type ResultatAction = IssueDecision | { ok: false; acces: true; message: string };

async function contexte() {
  const moi = await rhAdminOuRefus("incoherence_decision");
  if (!moi) return null;
  const admin = adminServeur();
  return { moi: { id: moi.id, libelle: `${moi.prenom} ${moi.nom}` }, admin };
}

/** Message affiché sur la liste après une décision : cookie technique de courte durée, jamais dans l'adresse (RJ-10). */
async function memoriserMessage(r: IssueDecision) {
  if (r.ok || ("retourListe" in r && r.retourListe)) {
    (await cookies()).set(COOKIE_MESSAGE, JSON.stringify({ ok: r.ok, message: r.message }), {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/administration", maxAge: 30,
    });
  }
}

const refus = (): ResultatAction => ({ ok: false, acces: true, message: ACCES_REFUSE.titre });
const indisponible = (): ResultatAction => ({ ok: false, message: IMPORT.indisponible });

export async function actionConversion(id: string, choix: "accepter" | "refuser" | "changer"): Promise<ResultatAction> {
  const c = await contexte();
  if (!c) return refus();
  if (!c.admin) return indisponible();
  try {
    const r = await choisirConversion(c.admin, c.moi, String(id), choix);
    revalidatePath(`/administration/incoherences/${id}`);
    return r;
  } catch {
    return { ok: false, message: MESSAGES_INC.m15 };
  }
}

export async function actionValider(id: string, corrections: Record<string, string>, commentaire: string): Promise<ResultatAction> {
  const c = await contexte();
  if (!c) return refus();
  const mdp = motDePasseDemo();
  if (!c.admin || !mdp) return indisponible();
  try {
    const r = await corrigerEtValider(c.admin, c.moi, String(id), corrections ?? {}, String(commentaire ?? ""), mdp);
    await memoriserMessage(r);
    revalidatePath("/administration/suivi-imports");
    return r;
  } catch {
    return { ok: false, message: MESSAGES_INC.m15 };
  }
}

export async function actionRejeter(id: string, motif: string, commentaire: string): Promise<ResultatAction> {
  const c = await contexte();
  if (!c) return refus();
  if (!c.admin) return indisponible();
  try {
    const r = await rejeterLigne(c.admin, c.moi, String(id), String(motif ?? ""), String(commentaire ?? ""));
    await memoriserMessage(r);
    revalidatePath("/administration/suivi-imports");
    return r;
  } catch {
    return { ok: false, message: MESSAGES_INC.m15 };
  }
}
