/** Ancienne adresse (D-116 B) : « Mes décisions » et « Demandes » sont réunis dans « Historique ». Les droits sont relus par la page de destination. */
import { redirect } from "next/navigation";

export default function AncienneAdresse() {
  redirect("/absences/historique");
}
