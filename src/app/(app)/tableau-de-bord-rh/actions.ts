"use server";
/**
 * Action serveur du tableau de bord RH : UNE lecture par carte (RG-TBRH-12 point 5, 15). Le navigateur n'envoie QUE le nom de la carte :
 * jamais la personne, le rôle, la vue, la date du jour, une période ni un identifiant. Session, rôle et statut actif, vue active et
 * débit sont relus ou recalculés à chaque appel (services.ts). Tout refus a la même réponse neutre, sans donnée.
 * Réponse non conservée : une action Next.js est un POST, jamais mis en cache ni partagé.
 */
import { contexteTbrh } from "@/lib/tableau-de-bord-rh/adaptateurs";
import { lireCarte, type DonneesCarte, type ReponseCarte } from "@/lib/tableau-de-bord-rh/services";

export type ReponseActionCarte = ReponseCarte<DonneesCarte> | { statut: "session" } | { statut: "erreur" };

export async function actionCarteTableauRh(carte: unknown, entree?: unknown): Promise<ReponseActionCarte> {
  const c = await contexteTbrh();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try {
    return await lireCarte(c.ctx, carte, entree);
  } catch {
    return { statut: "erreur" };
  }
}
