import { Badge } from "@/components/ui/base";
import { STATUTS_IMPORT } from "@/lib/libelles";

/** Statut d'un import en badge : mot + icône (Terminé / Refusé / Interrompu). */
export default function BadgeStatutImport({ statut }: { statut: string }) {
  const st = statut === "termine" ? "succes" : statut === "en_cours" ? "neutre" : "erreur";
  return <Badge statut={st}>{STATUTS_IMPORT[statut] ?? statut}</Badge>;
}
