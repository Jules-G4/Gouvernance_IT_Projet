"use server";
/**
 * Actions serveur des absences. AUCUNE ne reçoit le demandeur, le rôle, la vue, la durée, le valideur, le statut ni le solde du
 * navigateur : tout cela est relu ou recalculé sur le serveur à chaque appel (contexteAbsences). Le navigateur envoie seulement
 * ses choix : type, dates, demi-journées, commentaire ; pour une décision : la demande, l'action, le motif.
 * Les actions serveur de Next.js n'acceptent que POST depuis la même origine (contrôle contre le CSRF).
 * Rien n'est écrit dans les journaux techniques (P-10) : ni type, ni commentaire, ni motif.
 */
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { reponseErreur } from "@/lib/erreurs-base";
import {
  annulerMaDemande, annulerParRh, creerDelegation, decider, envoyerDemande, revoquerDelegation, supprimerBrouillon,
  type ReponseAnnulation, type ReponseAnnulationRh, type ReponseDecision, type ReponseEnvoi, type SaisieNavigateur,
} from "@/lib/absences/services";

export type ReponseAction<T> = T | { statut: "session" } | { statut: "erreur"; base?: true };

async function avecContexte<T>(f: (c: Extract<Awaited<ReturnType<typeof contexteAbsences>>, { etat: "actif" }>["ctx"]) => Promise<T>): Promise<ReponseAction<T>> {
  const c = await contexteAbsences();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try {
    return await f(c.ctx);
  } catch (e) {
    return reponseErreur(e);
  }
}

export async function actionEnvoyer(saisie: SaisieNavigateur, mode: "brouillon" | "envoyer"): Promise<ReponseAction<ReponseEnvoi>> {
  return avecContexte((ctx) => envoyerDemande(ctx, saisie, mode === "brouillon" ? "brouillon" : "envoyer"));
}

export async function actionSupprimerBrouillon(id: string) {
  return avecContexte((ctx) => supprimerBrouillon(ctx, id));
}

export async function actionAnnuler(id: string): Promise<ReponseAction<ReponseAnnulation>> {
  return avecContexte((ctx) => annulerMaDemande(ctx, id));
}

export async function actionAnnulerParRh(id: string, motif: string): Promise<ReponseAction<ReponseAnnulationRh>> {
  return avecContexte((ctx) => annulerParRh(ctx, id, motif));
}

export async function actionDecider(id: string, action: string, motif?: string, commentaire?: string): Promise<ReponseAction<ReponseDecision>> {
  return avecContexte((ctx) => decider(ctx, { id, action, motif, commentaire }));
}

export async function actionCreerDelegation(delegataire: string, debut: string, fin: string) {
  return avecContexte((ctx) => creerDelegation(ctx, { delegataire, debut, fin }));
}

export async function actionRevoquerDelegation(id: string) {
  return avecContexte((ctx) => revoquerDelegation(ctx, id));
}
