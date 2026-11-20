/**
 * Onglets « À traiter (n) · Mes décisions · Délégations » (D-083 point 6) : vues RH et Manager seulement.
 * Délégations : RH_ADMIN désigné, en vue RH. Le portail collaborateur (Mes absences, solde, historique, brouillons) n'a pas d'onglets.
 */
import { Onglets } from "@/components/ui/base";
import { ECRAN } from "@/lib/absences/ecrans";
import type { ContexteAbs } from "@/lib/absences/services";
import { estDesigne } from "@/lib/absences/valideur";

/** Le serveur décide : RH_ADMIN désigné, en vue RH (RG-GTA-80 point 8). */
export const delegationVisible = (c: Pick<ContexteAbs, "moi" | "vue">) => c.moi.profil === "RH_ADMIN" && c.vue === "rh" && estDesigne(c.moi.id);

export default function OngletsAbsences({
  actif, role, vue, aValider, delegation = false,
}: { actif: "valider" | "decisions" | "demandes" | "delegation"; role: string; vue: string; aValider: number; delegation?: boolean }) {
  if (role === "COLLABORATEUR" || vue === "collaborateur") return null;
  return (
    <Onglets
      etiquette={ECRAN.etiquetteOnglets}
      onglets={[
        { href: "/absences/a-valider", libelle: ECRAN.aValider(aValider), actif: actif === "valider" },
        { href: "/absences/mes-decisions", libelle: ECRAN.mesDecisions, actif: actif === "decisions" },
        { href: "/absences/demandes", libelle: ECRAN.demandes, actif: actif === "demandes" },
        ...(delegation ? [{ href: "/absences/delegation", libelle: ECRAN.titreOngletDelegation, actif: actif === "delegation" }] : []),
      ]}
    />
  );
}
