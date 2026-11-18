/** Ancienne adresse (D-077) : la délégation est un onglet de « Absences et congés ». Les droits sont contrôlés par la page de destination. */
import { redirect } from "next/navigation";

export default function AncienneDelegation() {
  redirect("/absences/delegation");
}
