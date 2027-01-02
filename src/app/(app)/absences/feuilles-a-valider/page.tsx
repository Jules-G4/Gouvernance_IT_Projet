/** RG-GTA-221 : les feuilles de temps à valider sont dans la file unique « À valider » (Temps et absences). Ancienne adresse conservée : redirection. */
import { redirect } from "next/navigation";

export default function PageFeuillesAValider() {
  redirect("/absences/a-valider");
}
