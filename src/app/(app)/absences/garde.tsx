/**
 * Entrée commune des pages d'absences : session, rôle et statut actif relus en base, vue active relue sur le serveur.
 * Personne non connectée : connexion ; compte devenu inactif : déconnexion ; panne : message d'erreur sans donnée.
 */
import { redirect } from "next/navigation";
import type { ReactElement } from "react";
import { JulesState } from "@/components/jules/Jules";
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import type { ContexteAbs } from "@/lib/absences/services";
import { ALT_JULES, BASE_PAS_A_JOUR, ERREUR } from "@/lib/libelles";
import { texteSelonErreur } from "@/lib/erreurs-base";
import { ECRAN } from "@/lib/absences/ecrans";

export async function ouvrirAbsences(): Promise<{ ctx: ContexteAbs } | { page: ReactElement }> {
  const c = await contexteAbsences();
  if (c.etat === "anonyme") redirect("/connexion");
  if (c.etat === "inactif") redirect("/deconnexion?motif=inactif");
  if (c.etat === "erreur") return { page: <JulesState etat="erreur" titre={ERREUR.titre} texte={ECRAN.erreurChargement} alt={ALT_JULES.oups} niveauTitre={1} /> };
  return { ctx: c.ctx };
}

/** `cause` : l'erreur interceptée, pour dire « la base n'est pas à jour » quand c'est la raison. */
export const pageErreur = (cause?: unknown) => <JulesState etat="erreur" titre={ERREUR.titre} texte={texteSelonErreur(cause, ECRAN.erreurChargement, BASE_PAS_A_JOUR)} alt={ALT_JULES.oups} niveauTitre={1} />;
