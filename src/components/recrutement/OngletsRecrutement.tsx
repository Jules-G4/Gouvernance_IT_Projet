/** Onglets du module : Offres · Calendrier · Onboarding · Statistiques (RH seulement). Une seule entrée de menu « Recrutement » (M3). */
import { Onglets } from "@/components/ui/base";

export default function OngletsRecrutement({ actif, rh }: { actif: "offres" | "calendrier" | "onboarding" | "statistiques"; rh: boolean }) {
  return (
    <Onglets
      etiquette="Sections du recrutement"
      onglets={[
        { href: "/recrutement", libelle: "Offres", actif: actif === "offres" },
        { href: "/recrutement/calendrier", libelle: "Calendrier", actif: actif === "calendrier" },
        { href: "/recrutement/onboarding", libelle: "Onboarding", actif: actif === "onboarding" },
        ...(rh ? [{ href: "/recrutement/statistiques", libelle: "Statistiques", actif: actif === "statistiques" }] : []),
      ]}
    />
  );
}
