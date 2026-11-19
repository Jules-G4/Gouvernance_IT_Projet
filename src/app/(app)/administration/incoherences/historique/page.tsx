/** Ancienne adresse (D-076) : redirige vers la page « Imports ». Les droits sont contrôlés par la page de destination. */
import { redirect } from "next/navigation";
import { urlImports } from "@/lib/liens";

export default function AncienneAdresse() {
  redirect(urlImports("historique"));
}
