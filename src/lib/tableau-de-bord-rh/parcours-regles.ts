/**
 * D-620 (RG-PA-PAR-01 à 10) : indicateurs d'ONBOARDING et d'OFFBOARDING de People analytics (sous-onglets de Talent). Calcul PUR (aucune base, aucun navigateur),
 * sur des lignes SANS nom ni identifiant. Aucune règle de gestion nouvelle : ce sont des lectures des dossiers d'arrivée (RG-REC-30 à 34, RG-REC-124) et de départ (RG-OFF-01 à 05).
 * Confidentialité (RG-PA-RAP-01) : un taux ou une moyenne n'est montré que s'il repose sur au moins 5 dossiers ; un nombre de 1 à 4 s'affiche « moins de 5 » ;
 * les répartitions réunissent les petits groupes (moteur `agreger`). Le motif de départ est une donnée sensible : RH_ADMIN seulement (relu côté serveur).
 */
import { agreger, SEUIL_RAPPORT, type DimensionDef, type MesureDef, type Rapport } from "./rapports-regles";

export const SEUIL_PARCOURS = SEUIL_RAPPORT;
const JOUR = 86400000;
const jours = (de: string, a: string) => Math.round((Date.parse(`${a}T00:00:00Z`) - Date.parse(`${de}T00:00:00Z`)) / JOUR);
const arrondi1 = (n: number) => Math.round(n * 10) / 10;
const moyenne = (v: number[]) => (v.length >= SEUIL_PARCOURS ? arrondi1(v.reduce((s, x) => s + x, 0) / v.length) : null);
const taux = (ok: number, n: number) => (n >= SEUIL_PARCOURS ? arrondi1((ok / n) * 100) : null);
/** Un compte exact ou « moins de 5 » (jamais 1 à 4). */
export type Compte = { exact: number } | { petit: true };
export const compte = (n: number): Compte => (n === 0 || n >= SEUIL_PARCOURS ? { exact: n } : { petit: true });

/** Une arrivée (une fiche d'onboarding). `reponses` : les 5 réponses du questionnaire J+30 (1 à 4), absentes si non répondu. */
export interface LigneArrivee { service: string; contrat: string; arrivee: string; faites: number; total: number; derniereTache: string | null; reponses: number[] | null; j60: boolean; j90: boolean }
export interface IndicateursArrivees {
  nouveaux: Compte; aVenir: Compte; enCours: Compte;
  completionPct: number | null; parcoursCompletsPct: number | null; dureeIntegrationJours: number | null;
  questionnairePct: number | null; j60Pct: number | null; j90Pct: number | null; satisfaction: number | null;
  parService: Rapport; parContrat: Rapport;
}
const DIM_SERVICE: DimensionDef<LigneArrivee> = { code: "service", libelle: "Service", cle: (l) => l.service || "Non renseigné" };
const DIM_CONTRAT: DimensionDef<LigneArrivee> = { code: "contrat", libelle: "Type de contrat", cle: (l) => l.contrat || "Non renseigné" };
const MES_NB: MesureDef<never> = { code: "nb", libelle: "Arrivées", unite: "personnes", calcul: (g) => g.length };

/** `du` et `au` : fenêtre des arrivées comptées (date d'arrivée) ; `jour` : date du jour. Les arrivées à venir sont comptées à part. */
export function indicateursArrivees(lignes: LigneArrivee[], du: string, jour: string): IndicateursArrivees {
  const aVenir = lignes.filter((l) => l.arrivee > jour);
  const dansFenetre = lignes.filter((l) => l.arrivee >= du && l.arrivee <= jour);
  const enCours = lignes.filter((l) => l.arrivee <= jour && jours(l.arrivee, jour) < 90);
  const complets = dansFenetre.filter((l) => l.total > 0 && l.faites === l.total);
  const sommeFaites = dansFenetre.reduce((s, l) => s + l.faites, 0), sommeTotal = dansFenetre.reduce((s, l) => s + l.total, 0);
  const apres = (n: number) => dansFenetre.filter((l) => jours(l.arrivee, jour) >= n);
  const a30 = apres(30), a60 = apres(60), a90 = apres(90);
  const repondants = a30.filter((l) => l.reponses && l.reponses.length === 5);
  const notes = repondants.map((l) => (l.reponses as number[]).reduce((s, x) => s + x, 0) / 5);
  return {
    nouveaux: compte(dansFenetre.length), aVenir: compte(aVenir.length), enCours: compte(enCours.length),
    completionPct: dansFenetre.length >= SEUIL_PARCOURS && sommeTotal > 0 ? arrondi1((sommeFaites / sommeTotal) * 100) : null,
    parcoursCompletsPct: taux(complets.length, dansFenetre.length),
    dureeIntegrationJours: moyenne(complets.filter((l) => l.derniereTache).map((l) => Math.max(0, jours(l.arrivee, (l.derniereTache as string).slice(0, 10))))),
    questionnairePct: taux(repondants.length, a30.length),
    j60Pct: taux(a60.filter((l) => l.j60).length, a60.length),
    j90Pct: taux(a90.filter((l) => l.j90).length, a90.length),
    satisfaction: notes.length >= SEUIL_PARCOURS ? arrondi1(notes.reduce((s, x) => s + x, 0) / notes.length) : null,
    parService: agreger(dansFenetre, DIM_SERVICE, MES_NB as MesureDef<LigneArrivee>),
    parContrat: agreger(dansFenetre, DIM_CONTRAT, MES_NB as MesureDef<LigneArrivee>),
  };
}

/** Un départ (dossier d'offboarding non annulé). `obligatoiresFaites` / `obligatoiresTotal` : tâches obligatoires du dossier ; `courriel` : au moins un document de départ envoyé. */
export interface LigneDepart { service: string; motif: string; dateDepart: string; statut: string; ouvertLe: string; anciennete: number | null; obligatoiresFaites: number; obligatoiresTotal: number; courriel: boolean }
export interface IndicateursDeparts {
  departs: Compte; aVenir: Compte; enCours: Compte;
  anciennetePartantsAns: number | null; anticipationJours: number | null; dossiersCompletsPct: number | null; documentsEnvoyesPct: number | null;
  parMotif: Rapport; parService: Rapport;
}
const D_MOTIF: DimensionDef<LigneDepart> = { code: "motif", libelle: "Motif", cle: (l) => l.motif };
const D_SERVICE_DEP: DimensionDef<LigneDepart> = { code: "service", libelle: "Service", cle: (l) => l.service || "Non renseigné" };
const M_NB_DEP: MesureDef<LigneDepart> = { code: "nb", libelle: "Départs", unite: "personnes", calcul: (g) => g.length };

export function indicateursDeparts(lignes: LigneDepart[], du: string, jour: string): IndicateursDeparts {
  const fenetre = lignes.filter((l) => l.dateDepart >= du && l.dateDepart <= jour);
  const aVenir = lignes.filter((l) => l.dateDepart > jour);
  const enCours = lignes.filter((l) => l.statut === "en_cours");
  const anciennetes = fenetre.filter((l) => l.anciennete !== null).map((l) => l.anciennete as number);
  const anticipations = fenetre.map((l) => jours(l.ouvertLe.slice(0, 10), l.dateDepart)).filter((n) => n >= 0);
  const avecObligatoires = fenetre.filter((l) => l.obligatoiresTotal > 0);
  return {
    departs: compte(fenetre.length), aVenir: compte(aVenir.length), enCours: compte(enCours.length),
    anciennetePartantsAns: moyenne(anciennetes), anticipationJours: moyenne(anticipations),
    dossiersCompletsPct: taux(avecObligatoires.filter((l) => l.obligatoiresFaites >= l.obligatoiresTotal).length, avecObligatoires.length),
    documentsEnvoyesPct: taux(fenetre.filter((l) => l.courriel).length, fenetre.length),
    parMotif: agreger(fenetre, D_MOTIF, M_NB_DEP), parService: agreger(fenetre, D_SERVICE_DEP, M_NB_DEP),
  };
}
