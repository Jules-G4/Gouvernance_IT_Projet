/**
 * Onglets du module, dans l'ordre du travail (D-253, Q-REC-UX-01) : Demandes · Offres · Vivier · Statistiques · Calendrier.
 * Vivier et Statistiques : RH seulement ; Onboarding est dans la barre latérale du RH (D-250) ; D-116 D : plus d'onglet « Candidatures ».
 * Une seule entrée de menu « Recrutement » (M3). Compteurs : Demandes (à traiter, RH) et Offres (candidatures nouvelles).
 */
import { Onglets } from "@/components/ui/base";

/** `nouvelles` : candidatures du site carrière non consultées par la personne (nombre seul, RG-CAR-14) ; `demandes` : demandes de recrutement en attente (RH). */
export default function OngletsRecrutement({ actif, rh, nouvelles = 0, demandes = 0, candidats = rh }: { actif: "offres" | "calendrier" | "demandes" | "statistiques" | "vivier"; rh: boolean; nouvelles?: number; demandes?: number; /** D-248 : onglet « Demandes » (RH et manager) ; la recherche de candidats est dans la barre du module (plus d'onglet « Candidats »). */ candidats?: boolean }) {
  return (
    <Onglets
      etiquette="Sections du recrutement"
      onglets={[
        ...(candidats ? [{ href: "/recrutement/demandes", libelle: "Demandes", actif: actif === "demandes", ...(demandes > 0 ? { compteur: demandes } : {}) }] : []),
        { href: "/recrutement", libelle: "Offres", actif: actif === "offres", ...(nouvelles > 0 ? { compteur: nouvelles } : {}) },
        ...(rh ? [{ href: "/recrutement/vivier", libelle: "Vivier", actif: actif === "vivier" }, { href: "/recrutement/statistiques", libelle: "Statistiques", actif: actif === "statistiques" }] : []),
        { href: "/recrutement/calendrier", libelle: "Calendrier", actif: actif === "calendrier" },
      ]}
    />
  );
}
