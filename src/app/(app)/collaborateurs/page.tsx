/**
 * R-13 / R-14 : liste des collaborateurs (RH_ADMIN, vue RH) ou « Équipe » (MANAGER, vue manager).
 * Tout est décidé sur le serveur AVANT de lire une ligne : session, profil et statut actif relus en base,
 * vue active revérifiée, périmètre calculé, colonnes limitées au rôle (RG-GTA-44). Un COLLABORATEUR, ou toute
 * personne en vue collaborateur, reçoit « Oups, cette page n'est pas pour toi. ».
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { JulesState } from "@/components/jules/Jules";
import { contexteServeur } from "@/lib/collaborateurs/adaptateurs";
import { listerCollaborateurs } from "@/lib/collaborateurs/services";
import { ALT_JULES, BASE_PAS_A_JOUR, ERREUR, LISTE } from "@/lib/libelles";
import { texteSelonErreur } from "@/lib/erreurs-base";
import { lireFiltreListe } from "@/lib/collaborateurs/filtres-liste";
import ListeClient from "./ListeClient";

export const metadata: Metadata = { title: LISTE.titreOnglet };

export default async function PageListe({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const c = await contexteServeur();
  if (c.etat === "anonyme") redirect("/connexion");
  if (c.etat === "inactif") redirect("/deconnexion?motif=inactif");
  if (c.etat === "erreur") return <JulesState etat="erreur" titre={ERREUR.titre} texte={LISTE.erreur} alt={ALT_JULES.oups} niveauTitre={1} />;
  let r;
  try {
    r = await listerCollaborateurs(c.ctx);
  } catch (e) {
    return <JulesState etat="erreur" titre={ERREUR.titre} texte={texteSelonErreur(e, LISTE.erreur, BASE_PAS_A_JOUR)} alt={ALT_JULES.oups} niveauTitre={1} />;
  }
  if (r.statut === "vue_changee") redirect("/"); // la vue a changé : retour à l'accueil, sans afficher de données
  if (r.statut !== "ok") return <AccesRefuse />;
  // D-099 : codes de filtre simples de l'adresse (liste fermée) ; un simple réglage d'affichage, sans droit supplémentaire
  const filtre = lireFiltreListe(await searchParams);
  return <ListeClient niveau={r.niveau} lignes={r.lignes} filtre={filtre} />;
}
