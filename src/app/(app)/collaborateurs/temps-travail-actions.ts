"use server";
/**
 * Action serveur du bloc « Temps de travail » (RG-GTA-203 à 207). Le navigateur n'envoie que ses choix (régime, date d'effet, durée, plages, jours du forfait,
 * cases) ; rôle, vue, personne active, date du jour, historique et crédit de RTT sont relus ou recalculés ici. Rien n'est écrit dans les journaux techniques.
 */
import { reponseErreur } from "@/lib/erreurs-base";
import { contexteTempsTravail } from "@/lib/temps-travail/adaptateurs";
import { enregistrerTempsTravail, type ReponseEnregistrement } from "@/lib/temps-travail/services";
import type { SaisieTempsTravail } from "@/lib/temps-travail/regles";

export type ReponseTempsTravail = ReponseEnregistrement | { statut: "session" } | { statut: "erreur"; base?: true };

export async function actionEnregistrerTempsTravail(idCollaborateur: number, saisie: SaisieTempsTravail): Promise<ReponseTempsTravail> {
  const c = await contexteTempsTravail();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try {
    return await enregistrerTempsTravail(c.ctx, idCollaborateur, saisie);
  } catch (e) {
    return reponseErreur(e);
  }
}
