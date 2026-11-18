import { Onglets } from "@/components/ui/base";
import { INCOHERENCES } from "@/lib/libelles";

/** Onglets « À traiter (n) · Historique des rejets » (C-04). */
export default function OngletsIncoherences({ actif, n }: { actif: "liste" | "historique"; n: number }) {
  return (
    <Onglets
      etiquette={INCOHERENCES.titre}
      onglets={[
        { href: "/administration/incoherences", libelle: INCOHERENCES.ongletATraiter(n), actif: actif === "liste" },
        { href: "/administration/incoherences/historique", libelle: INCOHERENCES.ongletHistorique, actif: actif === "historique" },
      ]}
    />
  );
}
