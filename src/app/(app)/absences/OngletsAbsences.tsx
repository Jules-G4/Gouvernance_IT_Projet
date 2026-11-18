/** Onglets « Mes absences · À valider (n) · Mes décisions · Délégation » (C-04) : MANAGER ou RH_ADMIN ; Délégation : RH désigné en vue RH. */
import { Onglets } from "@/components/ui/base";
import { ECRAN } from "@/lib/absences/ecrans";
import type { ContexteAbs } from "@/lib/absences/services";
import { estDesigne } from "@/lib/absences/valideur";

/** Le serveur décide : RH_ADMIN désigné, en vue RH (RG-GTA-80 point 8). */
export const delegationVisible = (c: Pick<ContexteAbs, "moi" | "vue">) => c.moi.profil === "RH_ADMIN" && c.vue === "rh" && estDesigne(c.moi.id);

export default function OngletsAbsences({
  actif, role, aValider, delegation = false,
}: { actif: "mes" | "valider" | "decisions" | "delegation"; role: string; aValider: number; delegation?: boolean }) {
  if (role === "COLLABORATEUR") return null;
  return (
    <Onglets
      etiquette={ECRAN.etiquetteOnglets}
      onglets={[
        { href: "/absences", libelle: ECRAN.mesAbsences, actif: actif === "mes" },
        { href: "/absences/a-valider", libelle: ECRAN.aValider(aValider, role === "RH_ADMIN"), actif: actif === "valider" },
        { href: "/absences/mes-decisions", libelle: ECRAN.mesDecisions, actif: actif === "decisions" },
        ...(delegation ? [{ href: "/absences/delegation", libelle: ECRAN.titreOngletDelegation, actif: actif === "delegation" }] : []),
      ]}
    />
  );
}
