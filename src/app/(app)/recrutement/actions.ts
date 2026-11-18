"use server";
/**
 * Actions serveur du module Recrutement. AUCUNE ne reçoit le rôle, la vue, l'auteur, l'offre d'une carte, la colonne de départ réelle,
 * le statut ni une date calculée : tout est relu ou recalculé sur le serveur (contexteRec, droitSurOffre, droitSurCarte).
 * Le navigateur n'envoie que ses choix. Rien de personnel n'est écrit dans les journaux techniques (P-10).
 */
import { contexteRec, type CtxRec } from "@/lib/recrutement/contexte";
import { deplacerCarte, saisirCandidat, type DemandeMouvement } from "@/lib/recrutement/candidats";
import { ajouterNote, definirCvFichier, definirCvLien, ficheCandidat, notesCandidat } from "@/lib/recrutement/fiche";
import { avertissementsEntretien, changerStatutEntretien, interlocuteursPossibles, planifierEntretien, type SaisieEntretien } from "@/lib/recrutement/entretiens";
import { cocherTache, corrigerArrivee, creerCollaborateur } from "@/lib/recrutement/onboarding";
import { annulerOffre, cartesActivesDe, enregistrerOffre, publierOffre } from "@/lib/recrutement/offres";

export type ReponseAction<T> = T | { statut: "session" } | { statut: "erreur" };

export async function avecCtx<T>(f: (ctx: CtxRec) => Promise<T>): Promise<ReponseAction<T>> {
  const c = await contexteRec();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try {
    return await f(c.ctx);
  } catch {
    return { statut: "erreur" };
  }
}

export async function actionEnregistrerOffre(id: string | null, brut: Record<string, unknown>) {
  return avecCtx((ctx) => enregistrerOffre(ctx, id, typeof brut === "object" && brut ? brut : {}));
}
export async function actionPublierOffre(id: string) {
  return avecCtx((ctx) => publierOffre(ctx, id));
}
export async function actionAnnulerOffre(id: string) {
  return avecCtx((ctx) => annulerOffre(ctx, id));
}
export async function actionCartesActives(id: string) {
  return avecCtx((ctx) => cartesActivesDe(ctx, id));
}

export async function actionSaisirCandidat(offreId: string, brut: Record<string, unknown>) {
  return avecCtx((ctx) => saisirCandidat(ctx, offreId, typeof brut === "object" && brut ? brut : {}));
}
export async function actionDeplacer(carteId: string, demande: DemandeMouvement) {
  return avecCtx((ctx) => deplacerCarte(ctx, carteId, typeof demande === "object" && demande ? demande : { depuis: null, vers: null }));
}

export async function actionFiche(carteId: string) {
  return avecCtx((ctx) => ficheCandidat(ctx, carteId));
}
export async function actionNotes(carteId: string) {
  return avecCtx((ctx) => notesCandidat(ctx, carteId));
}
export async function actionAjouterNote(carteId: string, texte: string, entretienId: string | null) {
  return avecCtx((ctx) => ajouterNote(ctx, carteId, texte, entretienId));
}
export async function actionLienCv(carteId: string, lien: string) {
  return avecCtx((ctx) => definirCvLien(ctx, carteId, lien));
}
export async function actionFichierCv(formData: FormData) {
  const carteId = formData.get("carteId");
  const f = formData.get("fichier");
  return avecCtx(async (ctx) => {
    if (!(f instanceof File)) return { statut: "echec" as const, code: "REC_CV_VIDE", message: "Ce fichier est vide." };
    return definirCvFichier(ctx, carteId, f.name, new Uint8Array(await f.arrayBuffer()));
  });
}

export async function actionInterlocuteurs(carteId: string) {
  return avecCtx((ctx) => interlocuteursPossibles(ctx, carteId));
}
export async function actionAvertissementsEntretien(carteId: string, date: string, interlocuteurs: number[]) {
  return avecCtx((ctx) => avertissementsEntretien(ctx, carteId, date, interlocuteurs));
}
export async function actionPlanifierEntretien(carteId: string, saisie: SaisieEntretien) {
  return avecCtx((ctx) => planifierEntretien(ctx, carteId, typeof saisie === "object" && saisie ? saisie : { type: null, date: null, heure: null, duree: null, interlocuteurs: null }));
}
export async function actionStatutEntretien(entretienId: string, statut: string) {
  return avecCtx((ctx) => changerStatutEntretien(ctx, entretienId, statut));
}

export async function actionCocherTache(onboardingId: string, numero: number, cochee: boolean) {
  return avecCtx((ctx) => cocherTache(ctx, onboardingId, numero, cochee));
}
export async function actionCorrigerArrivee(onboardingId: string, date: string) {
  return avecCtx((ctx) => corrigerArrivee(ctx, onboardingId, date));
}
export async function actionCreerCollaborateur(onboardingId: string, brut: Record<string, unknown>) {
  return avecCtx((ctx) => creerCollaborateur(ctx, onboardingId, typeof brut === "object" && brut ? brut : {}));
}
