/**
 * Masquage des valeurs sensibles (D-026 QR-02) : salaire et date de naissance fautifs ne sont
 * affichés qu'en « valeur masquée » hors de l'écran de fin d'import. Appliqué sur le serveur,
 * avant l'envoi au navigateur, en plus du masquage fait à l'enregistrement.
 */
import { RAPPORT } from "./libelles";

export function valeurAffichee(colonne: string | null, valeur: string | null): string | null {
  if (colonne === "salaire_brut_mensuel") return RAPPORT.masqueSalaire;
  if (colonne === "date_naissance") return RAPPORT.masqueNaissance;
  return valeur;
}
