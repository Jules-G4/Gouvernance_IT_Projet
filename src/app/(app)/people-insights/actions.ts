"use server";
/**
 * Action serveur de People Insights : UNE lecture par indicateur (RG-PIN-14). Le navigateur n'envoie QUE le nom de l'indicateur :
 * jamais la personne, le rôle, la vue, la date du jour, une période, un service ni un type. Toute autre entrée est ignorée.
 * Session, rôle, statut actif, vue active et débit sont relus ou recalculés à chaque appel (services.ts). Tout refus a la même
 * réponse neutre, sans donnée. Réponse non conservée : une action Next.js est un POST, jamais mis en cache ni partagé.
 */
import { contextePin } from "@/lib/tableau-de-bord-rh/adaptateurs";
import { lireIndicateur, type ReponsePin } from "@/lib/people-insights/services";

export type ReponseActionPin = ReponsePin | { statut: "session" } | { statut: "erreur" };

export async function actionIndicateurPin(indicateur: unknown): Promise<ReponseActionPin> {
  const c = await contextePin();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try {
    return await lireIndicateur(c.ctx, indicateur);
  } catch {
    return { statut: "erreur" };
  }
}
