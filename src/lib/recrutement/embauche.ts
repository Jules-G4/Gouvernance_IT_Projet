/**
 * D-299 (choix d'Elsa PAYAN : « Tout en une étape ») : création de la fiche et du compte PUIS envoi automatique des accès (lien d'activation
 * + code, D-265) à l'adresse personnelle, sans second geste du RH. Arrivée à venir : compte actif tout de suite mais limité à « Mon arrivée »
 * (dépôt des documents) jusqu'à la date d'embauche ; arrivée atteinte : accès normaux, aucun envoi. Un échec d'envoi ne défait pas la
 * création : le RH le voit et renvoie depuis le dossier d'arrivée.
 */
import { envoyerAcces } from "./arrivee";
import type { CtxRec } from "./contexte";
import type { ModeEnvoi } from "./courriel";
import { creerCollaborateur, type ReponseCreation } from "./onboarding";

export type ResultatAcces = ModeEnvoi | "echec" | "sans_objet";
export type ReponseEmbauche = (Extract<ReponseCreation, { statut: "ok" }> & { acces: ResultatAcces }) | Exclude<ReponseCreation, { statut: "ok" }>;

export async function creerEtEnvoyerAcces(ctx: CtxRec, onboardingId: unknown, brut: Record<string, unknown>): Promise<ReponseEmbauche> {
  const r = await creerCollaborateur(ctx, onboardingId, brut);
  if (r.statut !== "ok") return r;
  if (r.actif) return { ...r, acces: "sans_objet" };
  try {
    const e = await envoyerAcces(ctx, onboardingId);
    return { ...r, acces: e.statut === "ok" ? e.mode : "echec" };
  } catch {
    return { ...r, acces: "echec" };
  }
}
