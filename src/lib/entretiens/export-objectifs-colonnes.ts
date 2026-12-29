/**
 * Colonnes du rapport « suivi des objectifs » (RG-ENT-95, matrice 11.16 RAP-02) : LISTE FERMÉE. Jamais de commentaire, d'évaluation, de potentiel, de souhait,
 * de salaire ni de date de naissance. Module sans accès aux données (utilisable côté navigateur).
 */
import type { ColonneExport } from "@/lib/export/moteur";

export const COLONNES_OBJECTIFS: ColonneExport[] = [
  { cle: "nom", titre: "Nom" }, { cle: "prenom", titre: "Prénom" }, { cle: "service", titre: "Service", choix: true }, { cle: "campagne", titre: "Campagne", choix: true },
  { cle: "intitule", titre: "Intitulé de l'objectif" }, { cle: "poids", titre: "Poids (%)" }, { cle: "echeance", titre: "Échéance" },
  { cle: "avancement", titre: "Avancement (%)" }, { cle: "statut", titre: "Statut de l'objectif", choix: true }, { cle: "retard", titre: "En retard", choix: true },
];
export const CLES_OBJECTIFS = COLONNES_OBJECTIFS.map((c) => c.cle);
