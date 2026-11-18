/** Ancienne adresse (D-052 point 4) : redirige vers l'onglet « Incohérences à traiter ». Le contrôle des droits est fait par la page de destination. */
import { redirect } from "next/navigation";
import { urlSuivi } from "@/lib/liens";

export default function AncienneListeIncoherences() {
  redirect(urlSuivi("incoherences"));
}
