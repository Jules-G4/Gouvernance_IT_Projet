/**
 * Catalogue complet de Jules : les fiches du lot D-091 (inchangées) et les sujets du chantier D-099 (GTA, Recrutement, Entretiens), plus les questions d'identité.
 * `FICHES` (fiches.ts) reste la liste du lot D-091 : la liste d'aide et le scénario de démonstration ne changent pas.
 */
import { FICHES, type Fiche } from "./fiches";
import { PLUS_ANCIENNES, SUJETS_GTA } from "./sujets-gta";
import { PLUS_ANCIENNES_ENT, SUJETS_ENT } from "./sujets-ent";
import { PLUS_ANCIENNES_REC, SUJETS_REC } from "./sujets-rec";
import { PLUS_ANCIENNES_ONB, SUJETS_ONB } from "./sujets-onb";
import { PLUS_ANCIENNES_PA, SUJETS_PA } from "./sujets-pa";
import { PLUS_EXPERT, SUJETS_EXPERT } from "./sujets-expert";
import { RENFORT } from "./formulations-renfort";
import { RENFORT_2 } from "./formulations-renfort-2";

const PLUS: Record<string, string[]> = { ...PLUS_ANCIENNES, ...PLUS_ANCIENNES_REC, ...PLUS_ANCIENNES_ENT, ...PLUS_ANCIENNES_ONB, ...PLUS_ANCIENNES_PA };

/** Les fiches du lot D-091 reçoivent leurs formulations supplémentaires (leur texte, leurs droits et leur code ne changent pas). */
const ANCIENNES: Fiche[] = FICHES.map((f) => (PLUS[f.code] ? Object.assign(f, { plus: PLUS[f.code] }) : f));

export const SUJETS: Fiche[] = [...SUJETS_GTA, ...SUJETS_REC, ...SUJETS_ENT, ...SUJETS_ONB, ...SUJETS_PA, ...SUJETS_EXPERT];
/** Toutes les fiches qu'un code ou une question peut atteindre. */
export const TOUTES_FICHES: Fiche[] = [...ANCIENNES, ...SUJETS];
/** Formulations d'une fiche pour le moteur de compréhension. */
export const formulationsDe = (f: Fiche): string[] => [...f.questions, ...(f.plus ?? [])];
/** D-660 : formulations du moteur = celles de la fiche + les formulations de renfort (audit du 18/12 ; tournures libres, testées à part dans tests/jules-expert-couverture.test.ts). */
export const formulationsMoteur = (f: Fiche): string[] => [...formulationsDe(f), ...(PLUS_EXPERT[f.code] ?? []), ...(RENFORT[f.code] ?? []), ...(RENFORT_2[f.code] ?? [])];

/** Sujets du chantier D-099 portés par une fiche du lot D-091 (même texte, formulations supplémentaires). */
export const SUJETS_PORTES_PAR_ANCIENNES: Readonly<Record<string, string>> = {
  "J-GTA-01": "FICHE_09", "J-GTA-03": "FICHE_11", "J-GTA-04": "FICHE_04", "J-GTA-15": "FICHE_06", "J-GTA-23": "FICHE_17", "J-GTA-26": "FICHE_19",
  "J-REC-01": "FICHE_01", "J-REC-03": "FICHE_13", "J-REC-12": "FICHE_21", "J-ENT-01": "FICHE_02", "J-ENT-05": "FICHE_15",
};
/** Sujets volontairement non codés : « SANS RÈGLE » (J-GTA-25, J-REC-18). */
export const SUJETS_IGNORES = ["J-GTA-25", "J-REC-18"] as const;
/** Tous les identifiants GTA, REC et ENT couverts. */
export const IDENTIFIANTS_COUVERTS: string[] = [...SUJETS.map((f) => f.code), ...Object.keys(SUJETS_PORTES_PAR_ANCIENNES)].sort();
