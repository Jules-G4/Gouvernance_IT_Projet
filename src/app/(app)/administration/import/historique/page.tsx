/** Ancienne adresse (D-052 point 4) : redirige vers l'onglet « Historique des imports ». Le contrôle des droits est fait par la page de destination. */
import { redirect } from "next/navigation";
import { urlSuivi } from "@/lib/liens";

export default function AncienHistoriqueImports() {
  redirect(urlSuivi("imports"));
}
