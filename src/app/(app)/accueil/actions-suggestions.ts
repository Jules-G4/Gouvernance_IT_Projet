"use server";
/** D-143, RG-SUG-03 : accord du collaborateur pour utiliser ses souhaits d'entretien (session et vue relues côté serveur). */
import { avecCtx } from "@/lib/recrutement/avec-ctx";
import { changerAccord } from "@/lib/recrutement/suggestions-service";

export async function actionAccordSuggestions(accepte: boolean) {
  return avecCtx((ctx) => changerAccord(ctx, accepte));
}
