/** Onglets du module : Offres · Calendrier · Onboarding · Statistiques et Vivier (Statistiques et Vivier : RH seulement ; D-116 D : plus d'onglet « Candidatures »). Une seule entrée de menu « Recrutement » (M3). */
import { Onglets } from "@/components/ui/base";

export default function OngletsRecrutement({ actif, rh }: { actif: "offres" | "calendrier" | "onboarding" | "statistiques" | "vivier"; rh: boolean }) {
  return (
    <Onglets
      etiquette="Sections du recrutement"
      onglets={[
        { href: "/recrutement", libelle: "Offres", actif: actif === "offres" },
        { href: "/recrutement/calendrier", libelle: "Calendrier", actif: actif === "calendrier" },
        { href: "/recrutement/onboarding", libelle: "Onboarding", actif: actif === "onboarding" },
        ...(rh ? [{ href: "/recrutement/statistiques", libelle: "Statistiques", actif: actif === "statistiques" }, { href: "/recrutement/vivier", libelle: "Vivier", actif: actif === "vivier" }] : []),
      ]}
    />
  );
}
