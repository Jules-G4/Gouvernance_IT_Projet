/** D-370 : toute adresse inconnue sous l'application connectée affiche la page « Introuvable » AVEC le menu (audit de navigation 09/12) : l'erreur est rendue dans la coquille. */
import { notFound } from "next/navigation";

export default function AdresseInconnue() {
  notFound();
}
