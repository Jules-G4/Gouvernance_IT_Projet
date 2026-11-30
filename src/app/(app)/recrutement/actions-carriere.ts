"use server";
/**
 * Actions serveur des demandes du candidat du site carrière (RG-CAR-18 ; D-124) : effacement de la candidature, rectification des coordonnées, suppression du CV seul.
 * Le navigateur n'envoie que l'identifiant de la carte (et ses saisies pour la rectification) : session, rôle RH_ADMIN, vue et rattachement sont relus ici.
 */
import { rectifierCoordonnees, supprimerCvALaDemande } from "@/lib/carriere/demandes";
import { effacerALaDemande } from "@/lib/carriere/purge";
import { avecCtx } from "@/lib/recrutement/avec-ctx";

export async function actionEffacerCarriere(carteId: string) {
  return avecCtx((ctx) => effacerALaDemande(ctx, carteId));
}

export async function actionRectifierCarriere(carteId: string, saisie: { nom: string; prenom: string; email: string; telephone: string }) {
  return avecCtx((ctx) => rectifierCoordonnees(ctx, carteId, saisie));
}

export async function actionSupprimerCvCarriere(carteId: string) {
  return avecCtx((ctx) => supprimerCvALaDemande(ctx, carteId));
}
