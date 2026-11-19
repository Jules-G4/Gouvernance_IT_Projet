/** Onglets du module : Offres · Calendrier · Statistiques (RH seulement). Une seule entrée de menu « Recrutement » (M3). */
import { Onglets } from "@/components/ui/base";

export default function OngletsRecrutement({ actif, rh }: { actif: "offres" | "calendrier" | "statistiques"; rh: boolean }) {
  return (
    <Onglets
      etiquette="Sections du recrutement"
      onglets={[
        { href: "/recrutement", libelle: "Offres", actif: actif === "offres" },
        { href: "/recrutement/calendrier", libelle: "Calendrier", actif: actif === "calendrier" },
        ...(rh ? [{ href: "/recrutement/statistiques", libelle: "Statistiques", actif: actif === "statistiques" }] : []),
      ]}
    />
  );
}
