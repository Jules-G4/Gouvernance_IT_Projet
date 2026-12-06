/**
 * Onglets du module, dans l'ordre du travail (D-253, Q-REC-UX-01) : Demandes · Mon pipeline (RH, D-278) · Offres · Vivier · Calendrier (D-267 : les statistiques sont dans « People analytics »).
 * Vivier et Statistiques : RH seulement ; Onboarding est dans la barre latérale du RH (D-250) ; D-116 D : plus d'onglet « Candidatures ».
 * Une seule entrée de menu « Recrutement » (M3). Compteurs : Demandes (à traiter, RH) et Offres (candidatures nouvelles).
 * D-301 : la recherche de candidats (D-248) est sur la même ligne que les onglets, à droite : plus de barre seule au-dessus des onglets.
 * `recherche` est décidé par le serveur (page) ; le contrôle réel reste dans l'action serveur.
 */
import { Onglets } from "@/components/ui/base";
import RechercheCandidatsSelonPage from "./RechercheCandidatsSelonPage";
import s from "./recrutement.module.css";

/** `nouvelles` : candidatures du site carrière non consultées par la personne (nombre seul, RG-CAR-14) ; `demandes` : demandes de recrutement en attente (RH). */
export default function OngletsRecrutement({ actif, rh, nouvelles = 0, demandes = 0, candidats = rh, recherche = false }: { actif: "offres" | "calendrier" | "demandes" | "vivier" | "pipeline"; rh: boolean; nouvelles?: number; demandes?: number; /** D-248 : onglet « Demandes » (RH et manager) ; la recherche de candidats est dans la barre du module (plus d'onglet « Candidats »). */ candidats?: boolean; recherche?: boolean }) {
  const onglets = (
    <Onglets
      etiquette="Sections du recrutement"
      onglets={[
        ...(candidats ? [{ href: "/recrutement/demandes", libelle: "Demandes", actif: actif === "demandes", ...(demandes > 0 ? { compteur: demandes } : {}) }] : []),
        ...(rh ? [{ href: "/recrutement/pipeline", libelle: "Mon pipeline", actif: actif === "pipeline" }] : []),
        { href: "/recrutement", libelle: "Offres", actif: actif === "offres", ...(nouvelles > 0 ? { compteur: nouvelles } : {}) },
        ...(rh ? [{ href: "/recrutement/vivier", libelle: "Vivier", actif: actif === "vivier" }] : []),
        { href: "/recrutement/calendrier", libelle: "Calendrier", actif: actif === "calendrier" },
      ]}
    />
  );
  if (!recherche) return onglets;
  return <div className={s.ongletsEtRecherche}>{onglets}<RechercheCandidatsSelonPage /></div>;
}
