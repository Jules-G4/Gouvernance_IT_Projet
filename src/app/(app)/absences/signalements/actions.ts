"use server";
/** Actions serveur des signalements (RG-GTA-214 à 217) : le navigateur n'envoie que la nature, le message et l'identifiant ; identité, rôle, vue et droit relus ici. */
import { reponseErreur } from "@/lib/erreurs-base";
import { contexteSignalement } from "@/lib/temps-travail/adaptateurs";
import { creerSignalement, prendreEnCompte } from "@/lib/temps-travail/signalements";

type Technique = { statut: "session" } | { statut: "erreur"; base?: true };
type Rep = { statut: "ok" } | { statut: "echec"; message: string } | { statut: "refuse" };

export async function actionCreerSignalement(nature: string, message: string): Promise<Rep | Technique> {
  const c = await contexteSignalement();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try { return await creerSignalement(c.ctx, nature, message); } catch (e) { return reponseErreur(e); }
}

export async function actionPrendreEnCompte(id: string): Promise<Rep | Technique> {
  const c = await contexteSignalement();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try { return await prendreEnCompte(c.ctx, id); } catch (e) { return reponseErreur(e); }
}
