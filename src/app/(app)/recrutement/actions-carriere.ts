"use server";
/** Action serveur de l'effacement à la demande du candidat du site carrière (RG-CAR-18). Le navigateur n'envoie que l'identifiant de la carte : rôle, vue et rattachement sont relus ici. */
import { effacerALaDemande } from "@/lib/carriere/purge";
import { avecCtx } from "@/lib/recrutement/avec-ctx";

export async function actionEffacerCarriere(carteId: string) {
  return avecCtx((ctx) => effacerALaDemande(ctx, carteId));
}
