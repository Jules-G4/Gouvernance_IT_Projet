"use server";
/** D-330, D-331 : actions du constructeur de rapports (RH, vue RH). Le rôle et la vue sont relus sur le serveur ; le navigateur n'envoie que des codes. */
import { avecCtx } from "@/lib/recrutement/avec-ctx";
import { enregistrerReference, enregistrerRapport, executerRapport, supprimerRapport } from "@/lib/tableau-de-bord-rh/rapports";

export async function actionExecuterRapport(jeu: string, dimension: string, mesure: string, du?: string, au?: string, service?: string) {
  return avecCtx((ctx) => executerRapport(ctx, { jeu, dimension, mesure, du, au, service }));
}
export async function actionEnregistrerReference(saisie: Record<string, unknown>) {
  return avecCtx((ctx) => enregistrerReference(ctx, saisie));
}
export async function actionEnregistrerRapport(saisie: Record<string, unknown>) {
  return avecCtx((ctx) => enregistrerRapport(ctx, saisie));
}
export async function actionSupprimerRapport(id: string) {
  return avecCtx((ctx) => supprimerRapport(ctx, id));
}
