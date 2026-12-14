/** Onglets du module : une seule entrée de menu « Entretiens » (M3), des onglets selon le rôle et la vue active. */
import { Onglets } from "@/components/ui/base";

export type OngletId = "campagnes" | "formulaires" | "a_realiser" | "equipe" | "talents" | "succession" | "mes";
export const LIBELLE_ONGLET: Record<OngletId, string> = {
  campagnes: "Campagnes", formulaires: "Formulaires", a_realiser: "À réaliser", equipe: "Mon équipe", talents: "Talents", succession: "Succession", mes: "Mes entretiens",
};

export default function OngletsEntretiens({ actif, disponibles }: { actif: OngletId; disponibles: OngletId[] }) {
  if (disponibles.length < 2) return null;
  return (
    <Onglets
      etiquette="Sections des entretiens"
      onglets={disponibles.map((o) => ({ href: o === disponibles[0] ? "/entretiens" : `/entretiens?onglet=${o}`, libelle: LIBELLE_ONGLET[o], actif: o === actif }))}
    />
  );
}
