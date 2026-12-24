"use server";
/**
 * Actions de « Mon arrivée » (D-265, RG-REC-111 à 113, 115). L'identité et le dossier viennent de la SESSION (contexteFutur) : le navigateur n'envoie
 * que ses choix (champs, type de pièce, fichier). Toute autre personne que le futur collaborateur reçoit « session ».
 */
import { choisirMateriel, deposerPhoto, maPhoto, retirerPhoto } from "@/lib/recrutement/accueil";
import { accuserLecture, contexteFutur, confirmerMesInfos, deposerJustificatif, modifierMesInfos, monJustificatif, retirerJustificatif, transmettreMonDossier, type FuturCtx } from "@/lib/recrutement/arrivee";

type Rep<T> = T | { statut: "session" } | { statut: "erreur" };
async function avecFutur<T>(f: (c: FuturCtx) => Promise<T>): Promise<Rep<T>> {
  const c = await contexteFutur();
  if (c.etat !== "futur") return { statut: "session" };
  try { return await f(c.f); } catch { return { statut: "erreur" }; }
}

export async function actionModifierMesInfos(brut: Record<string, unknown>) {
  return avecFutur((f) => modifierMesInfos(f, typeof brut === "object" && brut ? brut : {}));
}
export async function actionConfirmerMesInfos(sejour: boolean) {
  return avecFutur((f) => confirmerMesInfos(f, sejour));
}
export async function actionDeposerJustificatif(donnees: FormData) {
  return avecFutur(async (f) => {
    const fichier = donnees.get("fichier");
    if (!(fichier instanceof File)) return { statut: "echec" as const, code: "ONB_FICHIER_VIDE", message: "Choisis un fichier." };
    return deposerJustificatif(f, donnees.get("type"), new Uint8Array(await fichier.arrayBuffer()));
  });
}
export async function actionRetirerJustificatif(type: string) {
  return avecFutur((f) => retirerJustificatif(f, type));
}
export async function actionTransmettreDossier() {
  return avecFutur((f) => transmettreMonDossier(f));
}
export async function actionOuvrirMonJustificatif(type: string) {
  return avecFutur((f) => monJustificatif(f, type));
}
export async function actionAccuserLecture(document: string) {
  return avecFutur((f) => accuserLecture(f, document));
}

// D-684 : matériel et photo de profil (l'identité vient de la session)
export async function actionChoisirMateriel(choix: string) {
  return avecFutur((f) => choisirMateriel(f, choix));
}
export async function actionDeposerPhoto(donnees: FormData) {
  return avecFutur(async (f) => {
    const fichier = donnees.get("fichier");
    if (!(fichier instanceof File)) return { statut: "echec" as const, code: "ONB_FICHIER_VIDE", message: "Choisis un fichier." };
    return deposerPhoto(f, new Uint8Array(await fichier.arrayBuffer()));
  });
}
export async function actionRetirerPhoto() {
  return avecFutur((f) => retirerPhoto(f));
}
export async function actionOuvrirMaPhoto() {
  return avecFutur((f) => maPhoto(f));
}
