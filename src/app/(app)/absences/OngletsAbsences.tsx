/** Onglets « Mes absences · À valider (n) · Mes décisions » (C-04) : seulement pour un MANAGER ou un RH_ADMIN. */
import { Onglets } from "@/components/ui/base";
import { ECRAN } from "@/lib/absences/ecrans";

export default function OngletsAbsences({ actif, role, aValider }: { actif: "mes" | "valider" | "decisions"; role: string; aValider: number }) {
  if (role === "COLLABORATEUR") return null;
  return (
    <Onglets
      etiquette={ECRAN.etiquetteOnglets}
      onglets={[
        { href: "/absences", libelle: ECRAN.mesAbsences, actif: actif === "mes" },
        { href: "/absences/a-valider", libelle: ECRAN.aValider(aValider, role === "RH_ADMIN"), actif: actif === "valider" },
        { href: "/absences/mes-decisions", libelle: ECRAN.mesDecisions, actif: actif === "decisions" },
      ]}
    />
  );
}
