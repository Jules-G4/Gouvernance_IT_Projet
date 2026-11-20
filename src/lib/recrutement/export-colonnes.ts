/** Colonnes de l'export des candidats d'une offre (RG-EXP-06) : liste fermée. Module sans accès aux données (utilisable côté navigateur). */
import type { ColonneExport } from "@/lib/export/moteur";
import { COLONNES } from "./regles";

export const COLONNES_CANDIDATS: ColonneExport[] = [
  { cle: "offre", titre: "Offre" }, { cle: "nom", titre: "Nom" }, { cle: "prenom", titre: "Prénom" },
  { cle: "etape", titre: "Étape", choix: true }, { cle: "candidature", titre: "Date de candidature" }, { cle: "source", titre: "Source" },
];
export const ETAPES_CANDIDATS: readonly string[] = COLONNES;

