"use server";
/**
 * Actions serveur : recherche, révélation d'une valeur sensible, changement de vue.
 * Aucune de ces actions ne reçoit le rôle, la vue ou le périmètre du navigateur : ils sont relus sur le
 * serveur à chaque appel (contexteServeur). Les actions serveur de Next.js n'acceptent que POST depuis
 * la même origine (contrôle de l'origine contre le CSRF). Le texte recherché n'est jamais journalisé.
 */
import { contexteRec } from "@/lib/recrutement/contexte";
import { listerRhReferents } from "@/lib/recrutement/demandes-referent";
import { contexteServeur } from "@/lib/collaborateurs/adaptateurs";
import { changerVue, etatVue, modifierFiche, rechercherCollaborateurs, reveler, type ReponseModification, type ReponseRecherche, type ReponseRevelation } from "@/lib/collaborateurs/services";
import type { Vue } from "@/lib/collaborateurs/acces";

export type ReponseAction<T> = T | { statut: "session" } | { statut: "erreur" };

export async function actionRechercher(terme: string): Promise<ReponseAction<ReponseRecherche>> {
  const c = await contexteServeur();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try {
    return await rechercherCollaborateurs(c.ctx, { terme });
  } catch {
    return { statut: "erreur" };
  }
}

export async function actionReveler(id: string, champ: string): Promise<ReponseAction<ReponseRevelation>> {
  const c = await contexteServeur();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try {
    return await reveler(c.ctx, id, champ);
  } catch {
    return { statut: "erreur" };
  }
}

/** Vue active relue sur le serveur (la vue est enregistrée par personne : un autre onglet ou appareil a pu la changer). null si session ou lecture indisponible. */
export async function actionVueCourante(): Promise<Vue | null> {
  const c = await contexteServeur();
  if (c.etat !== "actif") return null;
  try {
    return (await etatVue(c.ctx)).vue;
  } catch {
    return null;
  }
}

export async function actionChangerVue(vue: string): Promise<ReponseAction<{ statut: "ok"; vue: Vue } | { statut: "refuse" }>> {
  const c = await contexteServeur();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try {
    return await changerVue(c.ctx, vue);
  } catch {
    return { statut: "erreur" };
  }
}

/** D-164 : modification d'une fiche. Le navigateur n'envoie que l'identifiant et les valeurs saisies ; droits, vue et périmètre sont relus ici. */
export async function actionModifierFiche(id: string, champs: Record<string, string>): Promise<ReponseAction<ReponseModification>> {
  const c = await contexteServeur();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try {
    return await modifierFiche(c.ctx, id, champs);
  } catch {
    return { statut: "erreur" };
  }
}

/** D-580 : RH proposés comme référent dans la fiche (RH en vue RH seulement ; droit relu sur le serveur). */
export async function actionListerRhReferents(): Promise<{ statut: "ok"; rh: { id: number; nom: string }[] } | { statut: "refuse" } | { statut: "erreur" }> {
  try {
    const c = await contexteRec();
    if (c.etat !== "actif") return { statut: "refuse" };
    const rh = await listerRhReferents(c.ctx);
    return rh ? { statut: "ok", rh } : { statut: "refuse" };
  } catch {
    return { statut: "erreur" };
  }
}
