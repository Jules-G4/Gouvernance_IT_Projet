/**
 * Campagnes préremplies (D-090 P2 étape 4) : 3 choix de départ qui REMPLISSENT le formulaire de création existant, rien d'autre.
 * - Les dates sont des SUGGESTIONS modifiables, jamais des obligations légales (aucune règle écrite ne fixe de calendrier : S-ENT-01).
 * - Pas de « période d'essai », pas de bibliothèque de modèles, pas de cycle automatique : le RH vérifie, modifie puis crée comme avant.
 * - Le serveur revalide tout à la création (RG-ENT-01) ; ce fichier ne décide d'aucun droit.
 * Fonction pure, testée (tests/entretiens-modeles-campagne.test.ts).
 */
import type { TypeCampagne } from "./regles";

export interface ModeleCampagne {
  id: "annuel" | "mi_annee" | "professionnel";
  libelle: string;
  nom: string;
  type: TypeCampagne;
  debut: string;
  cloture: string;
  population: "tous";
}

const BASES: { id: ModeleCampagne["id"]; libelle: string; prefixe: string; type: TypeCampagne; debut: [number, number]; cloture: [number, number] }[] = [
  { id: "annuel", libelle: "Entretien annuel", prefixe: "Entretien annuel", type: "annuel", debut: [1, 15], cloture: [3, 31] },
  { id: "mi_annee", libelle: "Mi-année", prefixe: "Entretien de mi-année", type: "mi_annee", debut: [6, 1], cloture: [7, 15] },
  { id: "professionnel", libelle: "Entretien professionnel", prefixe: "Entretien professionnel", type: "parcours", debut: [9, 1], cloture: [10, 31] },
];

const iso = (a: number, m: number, j: number) => `${a}-${String(m).padStart(2, "0")}-${String(j).padStart(2, "0")}`;

/** `jour` : date du jour au format AAAA-MM-JJ. L'année retenue est la première où la date de début suggérée n'est pas déjà passée. */
export function modelesCampagne(jour: string): ModeleCampagne[] {
  const annee = Number(jour.slice(0, 4));
  return BASES.map((b) => {
    const y = iso(annee, b.debut[0], b.debut[1]) >= jour ? annee : annee + 1;
    return { id: b.id, libelle: b.libelle, nom: `${b.prefixe} ${y}`, type: b.type, debut: iso(y, ...b.debut), cloture: iso(y, ...b.cloture), population: "tous" };
  });
}

export const MENTION_DATES_SUGGEREES = "Dates suggérées, à adapter à ton organisation : ce ne sont pas des obligations légales. Rien n'est créé tant que tu ne cliques pas sur « Créer la campagne ».";
