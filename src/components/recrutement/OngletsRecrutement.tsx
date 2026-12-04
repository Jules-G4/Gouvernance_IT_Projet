/** Onglets du module : Offres · Calendrier · Onboarding · Statistiques et Vivier (Statistiques et Vivier : RH seulement ; D-116 D : plus d'onglet « Candidatures »). Une seule entrée de menu « Recrutement » (M3). */
import { Onglets } from "@/components/ui/base";

/** `nouvelles` : candidatures du site carrière non consultées par la personne (nombre seul, RG-CAR-14) ; affiché sur l'onglet Offres seulement. */
export default function OngletsRecrutement({ actif, rh, nouvelles = 0, candidats = rh }: { actif: "offres" | "calendrier" | "onboarding" | "candidats" | "demandes" | "statistiques" | "vivier"; rh: boolean; nouvelles?: number; /** D-237 : onglet « Candidats » (RH et manager). */ candidats?: boolean }) {
  return (
    <Onglets
      etiquette="Sections du recrutement"
      onglets={[
        { href: "/recrutement", libelle: "Offres", actif: actif === "offres", ...(nouvelles > 0 ? { compteur: nouvelles } : {}) },
        { href: "/recrutement/calendrier", libelle: "Calendrier", actif: actif === "calendrier" },
        { href: "/recrutement/onboarding", libelle: "Onboarding", actif: actif === "onboarding" },
        ...(candidats ? [{ href: "/recrutement/candidats", libelle: "Candidats", actif: actif === "candidats" }, { href: "/recrutement/demandes", libelle: "Demandes", actif: actif === "demandes" }] : []),
        ...(rh ? [{ href: "/recrutement/statistiques", libelle: "Statistiques", actif: actif === "statistiques" }, { href: "/recrutement/vivier", libelle: "Vivier", actif: actif === "vivier" }] : []),
      ]}
    />
  );
}
