/** Onglets du module : une seule entrée de menu « Entretiens » (M3), des onglets selon le rôle et la vue active. */
import { Onglets } from "@/components/ui/base";

export type OngletId = "campagnes" | "pilotage" | "formulaires" | "a_realiser" | "equipe" | "talents" | "succession" | "mes";
export const LIBELLE_ONGLET: Record<OngletId, string> = {
  campagnes: "Campagnes", pilotage: "Pilotage", formulaires: "Formulaires", a_realiser: "Mes évaluations à conduire", equipe: "Mon équipe", talents: "Talents", succession: "Succession", mes: "Mes entretiens",
};

// D-458 : pour la RH, « Mes évaluations à conduire » n'apparaît que s'il y a au moins un entretien à son nom (ou si on est dessus) ; `aConduire` = son nombre.
export default function OngletsEntretiens({ actif, disponibles, aConduire }: { actif: OngletId; disponibles: OngletId[]; aConduire?: number }) {
  if (aConduire !== undefined && aConduire === 0 && actif !== "a_realiser") disponibles = disponibles.filter((o) => o !== "a_realiser");
  if (disponibles.length < 2) return null;
  return (
    <Onglets
      etiquette="Sections des entretiens"
      onglets={disponibles.map((o) => ({ href: o === disponibles[0] ? "/entretiens" : `/entretiens?onglet=${o}`, libelle: LIBELLE_ONGLET[o], actif: o === actif, ...(o === "a_realiser" && aConduire ? { compteur: aConduire, aideCompteur: "entretiens à conduire" } : {}) }))}
    />
  );
}
