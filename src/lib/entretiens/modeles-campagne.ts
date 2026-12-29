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

/** RG-ENT-98 : la clôture ne bloque pas la saisie ; elle sert seulement au suivi (« En retard »). */
export const AIDE_DATE_CLOTURE = "Cette date guide le suivi : elle ne bloque pas la saisie. Après la clôture, les entretiens non signés passent « En retard ».";
export const MENTION_DATES_SUGGEREES = "Dates suggérées, à adapter à ton organisation : ce ne sont pas des obligations légales. Rien n'est créé tant que tu ne cliques pas sur « Créer la campagne ».";

/**
 * Reconduire une campagne (C-06, RG-ENT-59) : préremplit une nouvelle campagne identique décalée d'un an (nom, type, dates, population).
 * Le décalage du 29/02 donne le 28/02 ; un nom sans année reçoit « (reconduite) ». Aucune donnée n'est créée tant que la RH ne valide pas le formulaire.
 */
export function reconduire(k: { nom: string; type: string; dateDebut: string; dateCloture: string; populationType: string; populationValeur: string | null }): { nom: string; type: string; debut: string; cloture: string; population: string; valeur: string } {
  const an = (d: string) => {
    const [a, m, j] = d.split("-").map(Number);
    const jourMax = new Date(Date.UTC(a + 1, m, 0)).getUTCDate();
    return `${a + 1}-${String(m).padStart(2, "0")}-${String(Math.min(j, jourMax)).padStart(2, "0")}`;
  };
  const annee = /\b(20\d{2})\b/.exec(k.nom);
  const nom = annee ? k.nom.replace(annee[1], String(Number(annee[1]) + 1)) : `${k.nom} (reconduite)`;
  return { nom, type: k.type, debut: an(k.dateDebut), cloture: an(k.dateCloture), population: k.populationType, valeur: k.populationValeur ?? "" };
}
