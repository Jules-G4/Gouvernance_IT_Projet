/**
 * D-405 : la vue « Offres par candidature » (D-278, D-353) est retirée (retour d'Elsa, 11/12 : « n'apporte rien »). L'adresse reste valable (liens existants, signets) et mène à la liste des offres.
 */
import { redirect } from "next/navigation";

export default function PagePipeline() {
  redirect("/recrutement");
}
