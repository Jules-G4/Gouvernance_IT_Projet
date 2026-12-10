"use server";
/**
 * Actions serveur des demandes du candidat du site carrière (RG-CAR-18 ; D-124) : effacement de la candidature, rectification des coordonnées, suppression du CV seul.
 * Le navigateur n'envoie que l'identifiant de la carte (et ses saisies pour la rectification) : session, rôle RH_ADMIN, vue et rattachement sont relus ici.
 */
import { rectifierCoordonnees, supprimerCvALaDemande } from "@/lib/carriere/demandes";
import { effacerALaDemande } from "@/lib/carriere/purge";
import { avecCtx } from "@/lib/recrutement/avec-ctx";
import { changerStatutDemandeDroit, copieDonneesCandidat, enregistrerDemandeDroit, listerDemandesDroit } from "@/lib/recrutement/droits-candidat";

export async function actionEffacerCarriere(carteId: string) {
  return avecCtx((ctx) => effacerALaDemande(ctx, carteId));
}

export async function actionRectifierCarriere(carteId: string, saisie: { nom: string; prenom: string; email: string; telephone: string }) {
  return avecCtx((ctx) => rectifierCoordonnees(ctx, carteId, saisie));
}

export async function actionSupprimerCvCarriere(carteId: string) {
  return avecCtx((ctx) => supprimerCvALaDemande(ctx, carteId));
}

// D-394 : registre des droits des candidats et copie des données (RH_ADMIN, relu côté serveur)
export async function actionListerDroits(carteId: string) {
  return avecCtx((ctx) => listerDemandesDroit(ctx, carteId));
}
export async function actionEnregistrerDroit(carteId: string, type: string, recueLe: string) {
  return avecCtx((ctx) => enregistrerDemandeDroit(ctx, carteId, type, recueLe));
}
export async function actionStatutDroit(carteId: string, id: string, statut: string) {
  return avecCtx((ctx) => changerStatutDemandeDroit(ctx, carteId, id, statut));
}
export async function actionCopieDonnees(carteId: string) {
  return avecCtx((ctx) => copieDonneesCandidat(ctx, carteId));
}
