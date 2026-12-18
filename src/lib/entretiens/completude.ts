/**
 * Complétude du formulaire d'entretien côté évaluateur (C-12, RG-ENT-08, RG-ENT-32) : calcul PUR, sans accès aux données ni au serveur.
 * Aide à la saisie seulement : le serveur refait les mêmes contrôles à la soumission (controlerSoumission, ent_controler_soumission).
 */
import { controlerSoumission, type ObjectifSaisi, type TypeCampagne } from "./regles";

/** `complete` = null quand le serveur n'exige rien pour cette section (bilan, souhaits : aucune règle de soumission). */
export interface SectionSommaire { id: string; titre: string; complete: boolean | null }
export interface Manque { section: string; texte: string }

export interface SaisieEvaluateur {
  type: TypeCampagne; objectifs: ObjectifSaisi[]; notes: (number | null)[]; evaluation: number | null;
}

/** Ce qui manque avant de pouvoir soumettre, dans l'ordre des sections ; liste vide = prêt à soumettre. */
export function elementsManquants(s: SaisieEvaluateur): Manque[] {
  const m: Manque[] = [];
  if (s.type === "parcours" || s.type === "mi_annee") return m;   // RG-ENT-11, RG-ENT-58 : ni note, ni évaluation globale, ni contrôle des poids (comme le serveur)
  const nonNotees = s.notes.filter((n) => n === null).length;
  if (nonNotees) m.push({ section: "s2", texte: `Note ${nonNotees} compétence${nonNotees > 1 ? "s" : ""} (section 2).` });
  const r = controlerSoumission(s.type, s.objectifs, s.notes.map((n) => n ?? 1), 1);
  if (!r.ok) {
    if (r.code === "ENT_NB_OBJECTIFS") m.push({ section: "s3", texte: `Ajoute ou retire des objectifs : il en faut 3 à 5 (il y en a ${r.nombre ?? 0}).` });
    else if (r.code === "ENT_OBJECTIF_INCOMPLET") m.push({ section: "s3", texte: "Complète l'indicateur et l'échéance de chaque objectif (section 3)." });
    else if (r.code === "ENT_POIDS_NUL") m.push({ section: "s3", texte: "Donne à chaque objectif un poids supérieur à 0 % (section 3)." });
    else if (r.code === "ENT_SOMME_POIDS") m.push({ section: "s3", texte: `La somme des poids fait ${r.somme ?? 0} % : elle doit faire 100 % (section 3).` });
  }
  if (s.evaluation === null) m.push({ section: "s5", texte: "Choisis l'évaluation globale (section 5)." });
  return m;
}

/** Sommaire des sections avec une coche « complète » (information portée aussi par le texte, jamais par la couleur seule). */
export function sommaire(s: SaisieEvaluateur): SectionSommaire[] {
  const manque = new Set(elementsManquants(s).map((x) => x.section));
  const exigees = s.type === "parcours" || s.type === "mi_annee" ? [] : ["s2", "s3", "s5"];
  const liste: [string, string][] = s.type === "parcours"
    ? [["s1", "Bilan du parcours"], ["s4", "Souhaits d'évolution et de formation"], ["s5p", "Actions de formation"]]
    : [["s1", "Bilan de l'année"], ["s2", "Compétences"], ["s3", "Objectifs"], ["s4", "Souhaits d'évolution"], ["s5", "Évaluation globale"]];
  return liste.map(([id, titre]) => ({ id, titre, complete: exigees.includes(id) ? !manque.has(id) : null }));
}
