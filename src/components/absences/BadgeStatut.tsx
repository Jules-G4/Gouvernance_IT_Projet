/** Badge de statut (C-06) : toujours un mot ET une icône, jamais la couleur seule (charte §2.3). Statuts exacts du CDC §5.3. */
import { Badge, type Statut } from "@/components/ui/base";
import type { NomIcone } from "@/components/ui/Icone";
import { NOM_STATUT } from "@/lib/absences/ecrans";
import type { StatutDemande } from "@/lib/absences/regles";

const CONF: Record<StatutDemande, { statut: Statut; icone: NomIcone | null }> = {
  brouillon: { statut: "neutre", icone: "cercle" },
  en_attente: { statut: "attention", icone: "historique" },
  validee: { statut: "succes", icone: "coche" },
  refusee: { statut: "erreur", icone: "croix" },
  annulee: { statut: "neutre", icone: "croix" },
};

export default function BadgeStatut({ statut }: { statut: StatutDemande }) {
  const c = CONF[statut];
  return <Badge statut={c.statut} icone={c.icone}>{NOM_STATUT[statut]}</Badge>;
}
