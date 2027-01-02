/**
 * Onglets « À traiter (n) · Historique · Délégations » (D-083 point 6, D-116 B) : vues RH et Manager seulement.
 * Délégations : RH_ADMIN désigné, en vue RH. Le portail collaborateur (Mes absences, solde, historique, brouillons) n'a pas d'onglets.
 */
import { Onglets } from "@/components/ui/base";
import OngletsTempsAbsences from "@/components/temps-absences/OngletsTempsAbsences";
import { ECRAN } from "@/lib/absences/ecrans";
import type { ContexteAbs } from "@/lib/absences/services";
import { estDesigne } from "@/lib/absences/valideur";

/** Le serveur décide : RH_ADMIN désigné, en vue RH (RG-GTA-80 point 8). */
export const delegationVisible = (c: Pick<ContexteAbs, "moi" | "vue">) => c.moi.profil === "RH_ADMIN" && c.vue === "rh" && estDesigne(c.moi.id);

export default function OngletsAbsences({
  actif, role, vue, aValider, delegation = false,
}: { actif: "valider" | "historique" | "planning" | "delegation" | "regularisations" | "equipe" | "regles"; role: string; vue: string; aValider: number | null; delegation?: boolean }) {
  if (role === "COLLABORATEUR" || vue === "collaborateur") return null;
  // RG-GTA-221 : le RH a une seule entrée « Temps et absences » à trois onglets ; historique, régularisations et délégation vivent sous « Règles »
  if (role === "RH_ADMIN" && vue === "rh") return <OngletsTempsAbsences actif={actif === "valider" ? "valider" : actif === "equipe" ? "equipe" : actif === "planning" ? "planning" : "regles"} aValider={aValider} />;
  return (
    <Onglets
      etiquette={ECRAN.etiquetteOnglets}
      onglets={[
        { href: "/absences/a-valider", libelle: aValider === null ? ECRAN.aValider(0).replace(/\s*\(0\)$/, "") : ECRAN.aValider(aValider), actif: actif === "valider" },
        { href: "/absences/historique", libelle: ECRAN.ongletHistorique, actif: actif === "historique" },
        // D-193 : le manager ouvre le planning (tableau) de son équipe depuis les Absences
        ...(vue === "manager" ? [{ href: "/absences/planning", libelle: "Planning de l'équipe", actif: actif === "planning" }] : []),
        ...(role === "RH_ADMIN" && vue === "rh" ? [{ href: "/absences/regularisations", libelle: ECRAN.ongletRegularisations, actif: actif === "regularisations" }] : []),
        ...(delegation ? [{ href: "/absences/delegation", libelle: ECRAN.titreOngletDelegation, actif: actif === "delegation" }] : []),
      ]}
    />
  );
}
