/**
 * Pastille de statut d'un entretien, identique dans tout le module (RG-ENT-29) : Brouillon gris, En cours orange, Soumis bleu, Signé vert ;
 * l'état est aussi dit en mots et en icône, jamais par la couleur seule. RG-ENT-87 : « Soumis » porte une aide courte (infobulle focusable).
 */
import { Badge } from "@/components/ui/base";
import type { NomIcone } from "@/components/ui/Icone";
import { LIBELLE_STATUT, PASTILLE_STATUT, type StatutEntretien } from "@/lib/entretiens/regles";
import { AIDE_SOUMIS } from "@/lib/entretiens/zones-9box";
import c from "./entretiens.module.css";

export const ICONE_STATUT_ENTRETIEN: Record<StatutEntretien, NomIcone> = {
  brouillon: "cercle", en_cours: "attention", soumis: "info", signe: "coche", non_realise_depart: "cercle", annule: "cercle",
};

export default function PastilleStatut({ statut, libelle }: { statut: StatutEntretien; libelle?: string }) {
  const pastille = <Badge statut={PASTILLE_STATUT[statut]} icone={ICONE_STATUT_ENTRETIEN[statut]}>{libelle ?? LIBELLE_STATUT[statut]}</Badge>;
  if (statut !== "soumis") return pastille;
  return <span className={c.pastilleAide}>{pastille}<span className={c.aideStatut} tabIndex={0} role="img" aria-label={AIDE_SOUMIS} title={AIDE_SOUMIS}>?</span></span>;
}
