/** Colonnes de l'export des entretiens d'une campagne (RG-EXP-08) : liste fermée, avancement seulement. Module sans accès aux données (utilisable côté navigateur). */
import type { ColonneExport } from "@/lib/export/moteur";
import { LIBELLE_STATUT, STATUTS } from "./regles";

export const COLONNES_ENTRETIENS: ColonneExport[] = [
  { cle: "campagne", titre: "Campagne" }, { cle: "type", titre: "Type de campagne" }, { cle: "nom", titre: "Nom" }, { cle: "prenom", titre: "Prénom" },
  { cle: "service", titre: "Service", choix: true }, { cle: "evaluateur", titre: "Évaluateur", choix: true }, { cle: "statut", titre: "Statut", choix: true },
  { cle: "cloture", titre: "Date de clôture de la campagne" }, { cle: "retard", titre: "En retard", choix: true },
];
export const CLES_ENTRETIENS = COLONNES_ENTRETIENS.map((c) => c.cle);
export const STATUTS_ENTRETIENS: readonly string[] = STATUTS.map((s) => LIBELLE_STATUT[s]);

