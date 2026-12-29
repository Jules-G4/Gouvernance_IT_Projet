/**
 * Onglets « À traiter (n) · Historique · Délégations » (D-083 point 6, D-116 B) : vues RH et Manager seulement.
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
}: { actif: "valider" | "historique" | "planning" | "delegation" | "regularisations" | "feuilles" | "signalements"; role: string; vue: string; aValider: number | null; delegation?: boolean }) {
  if (role === "COLLABORATEUR" || vue === "collaborateur") return null;
  return (
    <Onglets
      etiquette={ECRAN.etiquetteOnglets}
      onglets={[
        { href: "/absences/a-valider", libelle: aValider === null ? ECRAN.aValider(0).replace(/\s*\(0\)$/, "") : ECRAN.aValider(aValider), actif: actif === "valider" },
        { href: "/absences/historique", libelle: ECRAN.ongletHistorique, actif: actif === "historique" },
        // D-193 : le manager ouvre le planning (tableau) de son équipe depuis les Absences
        ...(vue === "manager" ? [{ href: "/absences/planning", libelle: "Planning de l'équipe", actif: actif === "planning" }] : []),
        // RG-GTA-212 : feuilles de temps envoyées par l'équipe (manager direct) ou par les personnes sans manager (RH)
        { href: "/absences/feuilles-a-valider", libelle: "Feuilles de temps", actif: actif === "feuilles" },
        { href: "/absences/signalements", libelle: "Signalements", actif: actif === "signalements" },
        ...(role === "RH_ADMIN" && vue === "rh" ? [{ href: "/absences/regularisations", libelle: ECRAN.ongletRegularisations, actif: actif === "regularisations" }] : []),
        ...(delegation ? [{ href: "/absences/delegation", libelle: ECRAN.titreOngletDelegation, actif: actif === "delegation" }] : []),
      ]}
    />
  );
}
