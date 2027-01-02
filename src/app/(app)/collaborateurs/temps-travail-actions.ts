"use server";
/**
 * Action serveur du bloc « Temps de travail » (RG-GTA-203 à 207). Le navigateur n'envoie que ses choix (régime, date d'effet, durée, plages, jours du forfait,
 * cases) ; rôle, vue, personne active, date du jour, historique et crédit de RTT sont relus ou recalculés ici. Rien n'est écrit dans les journaux techniques.
 */
import { reponseErreur } from "@/lib/erreurs-base";
import { contexteN1, contexteTempsTravail } from "@/lib/temps-travail/adaptateurs";
import { reglerCompteurN1 } from "@/lib/temps-travail/n1";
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

/** RG-GTA-226 : le RH règle le compteur N+1 ; droit, personne active et valeur relus et contrôlés sur le serveur. */
export async function actionReglerN1(idCollaborateur: number, valeur: string, motif: string): Promise<Awaited<ReturnType<typeof reglerCompteurN1>> | { statut: "session" } | { statut: "erreur"; base?: true }> {
  const c = await contexteN1();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try {
    return await reglerCompteurN1(c.ctx, idCollaborateur, valeur, motif);
  } catch (e) {
    return reponseErreur(e);
  }
}
