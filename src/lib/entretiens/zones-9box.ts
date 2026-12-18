/**
 * Zones de lecture de la grille 9-box (D-671, maquette Talents du 18/12/2026) : calcul PUR, aucune donnée.
 * Le calcul des cases ne change pas (CDC §8.5 : performance = évaluation globale signée, potentiel posé par la RH) ; ces noms et familles
 * ne sont que des REPÈRES DE LECTURE. L'état est toujours dit par un mot ET une icône, jamais par la couleur seule (RG-ENT-86).
 */
export type FamilleZone = "talent" | "solide" | "accompagner" | "traiter";
export interface Zone { nom: string; famille: FamilleZone }

/** ZONES[performance 0..2][potentiel 0..2] : performance faible, moyenne, forte ; potentiel faible, moyen, fort. */
export const ZONES: Zone[][] = [
  [{ nom: "À traiter", famille: "traiter" }, { nom: "À surveiller", famille: "accompagner" }, { nom: "À accompagner", famille: "accompagner" }],
  [{ nom: "À stabiliser", famille: "solide" }, { nom: "Solide", famille: "solide" }, { nom: "Futur talent", famille: "talent" }],
  [{ nom: "Expert", famille: "solide" }, { nom: "Performant", famille: "talent" }, { nom: "Talent clé", famille: "talent" }],
];

export const zoneDe = (perf: number, pot: number): Zone => ZONES[perf]?.[pot] ?? { nom: "", famille: "solide" };

export const LEGENDE_FAMILLES: { famille: FamilleZone; libelle: string }[] = [
  { famille: "talent", libelle: "Talents" },
  { famille: "solide", libelle: "Solides" },
  { famille: "accompagner", libelle: "À accompagner" },
  { famille: "traiter", libelle: "À traiter" },
];

/** Aide du mot « Soumis » (RG-ENT-87) : texte statique, aucune donnée ; le statut du CDC ne change pas. */
export const AIDE_SOUMIS = "Soumis : l'évaluateur a terminé sa partie et l'a envoyée. Il reste à la personne évaluée à la lire, puis à signer.";
