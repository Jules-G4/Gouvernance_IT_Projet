"use server";
/**
 * Actions serveur : recherche, révélation d'une valeur sensible, changement de vue.
 * Aucune de ces actions ne reçoit le rôle, la vue ou le périmètre du navigateur : ils sont relus sur le
 * serveur à chaque appel (contexteServeur). Les actions serveur de Next.js n'acceptent que POST depuis
 * la même origine (contrôle de l'origine contre le CSRF). Le texte recherché n'est jamais journalisé.
 */
import { contexteServeur } from "@/lib/collaborateurs/adaptateurs";
import { changerVue, rechercherCollaborateurs, reveler, type ReponseRecherche, type ReponseRevelation } from "@/lib/collaborateurs/services";
import type { Vue } from "@/lib/collaborateurs/acces";

export type ReponseAction<T> = T | { statut: "session" } | { statut: "erreur" };

export async function actionRechercher(terme: string, inclureInactifs: boolean): Promise<ReponseAction<ReponseRecherche>> {
  const c = await contexteServeur();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try {
    return await rechercherCollaborateurs(c.ctx, { terme, inclureInactifs });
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
