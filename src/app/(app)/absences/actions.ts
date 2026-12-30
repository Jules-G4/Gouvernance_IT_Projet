"use server";
/**
 * Actions serveur des absences. AUCUNE ne reçoit le demandeur, le rôle, la vue, la durée, le valideur, le statut ni le solde du
 * navigateur : tout cela est relu ou recalculé sur le serveur à chaque appel (contexteAbsences). Le navigateur envoie seulement
 * ses choix : type, dates, demi-journées, commentaire ; pour une décision : la demande, l'action, le motif.
 * Les actions serveur de Next.js n'acceptent que POST depuis la même origine (contrôle contre le CSRF).
 * Rien n'est écrit dans les journaux techniques (P-10) : ni type, ni commentaire, ni motif.
 */
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { rouvrirFeuillesPourDemande } from "@/lib/temps-travail/adaptateurs";
import { reponseErreur } from "@/lib/erreurs-base";
import {
  adresseArretMaladie, enregistrerRegularisationRh, regulariserAbsence, annulerMaDemande, annulerParRh, creerDelegation, decider, deposerArretMaladie, envoyerDemande, revoquerDelegation, supprimerBrouillon, verifierArretMaladie,
  type ReponseRegularisationRh, type SaisieRegularisationRh, type ReponseAnnulation, type ReponseAnnulationRh, type ReponseRegularisation, type SaisieRegularisation, type ReponseDecision, type ReponseEnvoi, type SaisieNavigateur,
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
  const r = await avecContexte((ctx) => decider(ctx, { id, action, motif, commentaire }));
  if (typeof r === "object" && r !== null && "statut" in r && r.statut === "ok" && action !== "refuser") await rouvrirFeuillesPourDemande(id); // RG-GTA-244
  return r;
}

export async function actionCreerDelegation(delegataire: string, debut: string, fin: string) {
  return avecContexte((ctx) => creerDelegation(ctx, { delegataire, debut, fin }));
}

export async function actionRevoquerDelegation(id: string) {
  return avecContexte((ctx) => revoquerDelegation(ctx, id));
}

// Pièce jointe de l'arrêt maladie (RG-GTA-166). Le navigateur n'envoie que l'identifiant de la demande et le fichier ;
// la personne, son rôle et sa vue sont relus ici, et le droit est recontrôlé par le service.
export async function actionDeposerArret(idDemande: string, formulaire: FormData) {
  const f = formulaire.get("fichier");
  if (!(f instanceof File)) return avecContexte(async () => ({ statut: "refuse" as const }));
  // un fichier trop lourd n'est pas lu en mémoire : le service le refuse avec un message
  const octets = f.size > 6 * 1024 * 1024 ? new Uint8Array(6 * 1024 * 1024) : new Uint8Array(await f.arrayBuffer());
  return avecContexte((ctx) => deposerArretMaladie(ctx, idDemande, f.name, octets));
}

export async function actionAdresseArret(idDemande: string) {
  return avecContexte((ctx) => adresseArretMaladie(ctx, idDemande));
}

export async function actionVerifierArret(idDemande: string) {
  return avecContexte((ctx) => verifierArretMaladie(ctx, idDemande));
}

// Régularisation d'une absence passée par le RH (RG-GTA-167) : le navigateur n'envoie que ses choix (la personne, le type, les dates,
// le motif) ; le rôle, la vue, la durée et le solde sont relus ou recalculés ici, à chaque appel.
/** RG-GTA-186 : régularisation saisie par le RH (enregistrement tracé, aucun solde touché) ; rôle et vue relus ici. */
export async function actionRegularisationRh(saisie: SaisieRegularisationRh): Promise<ReponseAction<ReponseRegularisationRh>> {
  return avecContexte((ctx) => enregistrerRegularisationRh(ctx, saisie));
}

export async function actionRegulariser(saisie: SaisieRegularisation): Promise<ReponseAction<ReponseRegularisation>> {
  return avecContexte((ctx) => regulariserAbsence(ctx, saisie));
}
