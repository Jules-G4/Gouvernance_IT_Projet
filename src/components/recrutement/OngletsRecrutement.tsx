/**
 * Onglets du module, dans l'ordre du travail (D-253, Q-REC-UX-01) : Demandes · Mon pipeline (RH, D-278) · Offres · Vivier · Calendrier (D-267 : les statistiques sont dans « People analytics »).
 * D-353 : plus d'onglet « Mon pipeline » ; il devient la vue « Par candidature » de l'onglet Offres (même adresse /recrutement/pipeline : liens de Jules et de l'accueil inchangés).
 * Vivier et Statistiques : RH seulement ; Onboarding est dans la barre latérale du RH (D-250) ; D-116 D : plus d'onglet « Candidatures ».
 * Une seule entrée de menu « Recrutement » (M3). Compteurs : Demandes (à traiter, RH) et Offres (candidatures nouvelles).
 * D-301 : la recherche de candidats (D-248) est sur la même ligne que les onglets, à droite : plus de barre seule au-dessus des onglets.
 * `recherche` est décidé par le serveur (page) ; le contrôle réel reste dans l'action serveur.
 */
import { Onglets } from "@/components/ui/base";
import RechercheCandidatsSelonPage from "./RechercheCandidatsSelonPage";
import s from "./recrutement.module.css";

/** `nouvelles` : candidatures du site carrière non consultées par la personne (nombre seul, RG-CAR-14) ; `demandes` : demandes de recrutement en attente (RH). */
export default function OngletsRecrutement({ actif, rh, nouvelles = 0, demandes = 0, candidats = rh, recherche = false }: { actif: "offres" | "calendrier" | "demandes" | "vivier" | "pipeline" | "mails"; rh: boolean; nouvelles?: number; demandes?: number; /** D-248 : onglet « Demandes » (RH et manager) ; la recherche de candidats est dans la barre du module (plus d'onglet « Candidats »). */ candidats?: boolean; recherche?: boolean }) {
  const onglets = (
    <Onglets
      etiquette="Sections du recrutement"
      onglets={[
        ...(candidats ? [{ href: "/recrutement/demandes", libelle: "Demandes", actif: actif === "demandes", ...(demandes > 0 ? { compteur: demandes, aideCompteur: demandes > 1 ? "demandes à traiter" : "demande à traiter" } : {}) }] : []),
        { href: "/recrutement", libelle: "Offres", actif: actif === "offres" || actif === "pipeline", ...(nouvelles > 0 ? { compteur: nouvelles, aideCompteur: nouvelles > 1 ? "nouvelles candidatures à trier" : "nouvelle candidature à trier" } : {}) },
        ...(rh ? [{ href: "/recrutement/vivier", libelle: "Vivier", actif: actif === "vivier" }] : []),
        ...(rh ? [{ href: "/recrutement/mails", libelle: "Mails", actif: actif === "mails" }] : []),
        { href: "/recrutement/calendrier", libelle: "Calendrier", actif: actif === "calendrier" },
      ]}
    />
  );
  // D-405 : la vue « Par candidature » est retirée (l'adresse /recrutement/pipeline redirige vers les offres)
  const vue = null;
  if (!recherche) return <>{onglets}{vue}</>;
  return <><div className={s.ongletsEtRecherche}>{onglets}<RechercheCandidatsSelonPage /></div>{vue}</>;
}
