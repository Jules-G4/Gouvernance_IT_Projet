"use server";
/** D-330, D-331 : actions du constructeur de rapports (RH, vue RH). Le rôle et la vue sont relus sur le serveur ; le navigateur n'envoie que des codes. */
import { enregistrerObjectif } from "@/lib/tableau-de-bord-rh/objectifs";
import { avecCtx } from "@/lib/recrutement/avec-ctx";
import { pdfUnRapport, produirePack } from "@/lib/tableau-de-bord-rh/bibliotheque";
import { enregistrerReference, enregistrerRapport, enregistrerSurMesure, executerRapport, executerSurMesure, supprimerRapport } from "@/lib/tableau-de-bord-rh/rapports";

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

/** D-486 : rapport sur mesure (plusieurs champs, champs calculés) et son enregistrement avec diffusion. */
export async function actionExecuterSurMesure(def: Record<string, unknown>) {
  return avecCtx((ctx) => executerSurMesure(ctx, def));
}
export async function actionEnregistrerSurMesure(def: Record<string, unknown>) {
  return avecCtx((ctx) => enregistrerSurMesure(ctx, def));
}

/** D-650 : PDF d'un rapport de la bibliothèque, et PDF ou Excel d'un pack (RH, vue RH ; le navigateur n'envoie que des codes). */
export async function actionPdfRapport(jeu: string, dimension: string, mesure: string, du?: string, au?: string, service?: string) {
  return avecCtx((ctx) => pdfUnRapport(ctx, { jeu, dimension, mesure, du, au, service }));
}
export async function actionTelechargerPack(pack: string, format: string, service?: string) {
  return avecCtx((ctx) => produirePack(ctx, { pack, format, service }));
}

/** D-672 : objectif d'un indicateur (RH, vue RH) ; valeur vide = objectif retiré. */
export async function actionEnregistrerObjectif(code: string, valeur: string) {
  return avecCtx((ctx) => enregistrerObjectif(ctx, code, valeur));
}
