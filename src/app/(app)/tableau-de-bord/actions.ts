"use server";
/**
 * Actions serveur du tableau de bord manager. Elles ne reçoivent JAMAIS le manager, le rôle, la vue, la date du jour ni une
 * personne : le navigateur n'envoie que le nom du bloc, le périmètre, la semaine et (pagination) un nombre de lignes. Tout le
 * reste (session, rôle et statut actif, vue active, équipe) est relu ou recalculé ici à chaque appel (contexteAbsences).
 * Toute autre clé, tout identifiant, tout périmètre inventé : même réponse neutre « refuse », sans donnée (RG-GTA-115 point 6).
 * Les actions de Next.js n'acceptent que POST depuis la même origine (contrôle contre le CSRF) ; rien n'est écrit dans les journaux techniques.
 */
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import {
  blocAbsents, blocAlertes, blocDemandes, blocEffectif, blocJours, blocSolde, type ReponseBloc,
  type BlocAbsents, type BlocAlertes, type BlocEffectif, type BlocJours, type BlocSolde,
} from "@/lib/tableau-de-bord/services";
import type { CarteDemande } from "@/lib/absences/services";

export type DonneesBloc = BlocEffectif | BlocAlertes | CarteDemande[] | BlocAbsents | BlocJours | BlocSolde;
export type ReponseActionBloc = ReponseBloc<DonneesBloc> | { statut: "session" } | { statut: "erreur" };

const BLOCS = {
  effectif: blocEffectif, alertes: blocAlertes, demandes: blocDemandes, absents: blocAbsents, jours: blocJours, solde: blocSolde,
} as const;

export async function actionBlocTableauDeBord(bloc: string, entree?: unknown): Promise<ReponseActionBloc> {
  const c = await contexteAbsences();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  if (typeof bloc !== "string" || !Object.prototype.hasOwnProperty.call(BLOCS, bloc)) return { statut: "refuse" };
  try {
    return (await BLOCS[bloc as keyof typeof BLOCS](c.ctx, entree)) as ReponseActionBloc;
  } catch {
    return { statut: "erreur" };
  }
}
