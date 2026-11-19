/**
 * Entrée commune des pages du module Recrutement : session, rôle, statut actif et vue relus en base.
 * Personne non connectée : connexion ; compte devenu inactif : déconnexion ; panne : message d'erreur sans donnée.
 */
import { redirect } from "next/navigation";
import { JulesState } from "@/components/jules/Jules";
import { contexteRec, type CtxRec } from "@/lib/recrutement/contexte";
import { ALT_JULES, ERREUR } from "@/lib/libelles";
import type { ReactElement } from "react";

export const pageErreurRec = () => (
  <JulesState etat="erreur" titre={ERREUR.titre} texte="Cette page n'a pas pu être chargée. Vérifie ta connexion, puis réessaie. Rien n'a été modifié." alt={ALT_JULES.oups} niveauTitre={1} />
);

export async function ouvrirRec(): Promise<{ ctx: CtxRec } | { page: ReactElement }> {
  const c = await contexteRec();
  if (c.etat === "anonyme") redirect("/connexion");
  if (c.etat === "inactif") redirect("/deconnexion?motif=inactif");
  if (c.etat === "erreur") return { page: pageErreurRec() };
  return { ctx: c.ctx };
}
