"use server";
/**
 * Actions serveur de la feuille de temps (RG-GTA-208 à 213). Le navigateur n'envoie que ses choix (semaine, jours déclarés, action, motif) ;
 * identité, rôle, vue, date du jour, prévu et droit de décider sont relus ou recalculés sur le serveur. Rien n'est écrit dans les journaux techniques.
 */
import { reponseErreur } from "@/lib/erreurs-base";
import { contexteFeuille } from "@/lib/temps-travail/adaptateurs";
import { deciderFeuille, enregistrerMaFeuille, type ReponseDecisionFeuille, type ReponseEnvoiFeuille } from "@/lib/temps-travail/feuille-services";

type Technique = { statut: "session" } | { statut: "erreur"; base?: true };

export async function actionEnregistrerFeuille(semaine: string, jours: unknown, envoyer: boolean): Promise<ReponseEnvoiFeuille | Technique> {
  const c = await contexteFeuille();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try {
    return await enregistrerMaFeuille(c.ctx, semaine, jours, envoyer === true);
  } catch (e) {
    return reponseErreur(e);
  }
}

export async function actionDeciderFeuille(id: string, action: string, motif: string | null): Promise<ReponseDecisionFeuille | Technique> {
  const c = await contexteFeuille();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try {
    return await deciderFeuille(c.ctx, id, action, motif);
  } catch (e) {
    return reponseErreur(e);
  }
}
