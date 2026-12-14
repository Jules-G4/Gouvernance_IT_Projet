/**
 * D-200 : calcul pur des modèles de grille d'entretien (aucun accès serveur : utilisable par l'écran de la grille).
 * Un modèle peut être lié à UN type de contrat : il l'emporte sur le favori pour les entretiens des offres de ce contrat. Aucun score (RG-REC-27).
 */
import type { CritereGrille } from "./entretiens";
import { CRITERE_NEGOCIATION } from "./negociation-salaire";

export interface ModeleGrille { id: string; nom: string; typeContrat: string | null; questions: string[]; favori: boolean }
export const MAX_QUESTIONS_MODELE = 8;
export const MAX_CRITERES_GRILLE = 12;

/** Modèle proposé pour un entretien : celui du type de contrat de l'offre, sinon le favori, sinon le premier ; rien si aucun modèle. */
export function modelePropose(modeles: ModeleGrille[], typeContrat: string | null): ModeleGrille | null {
  return (typeContrat ? modeles.find((m) => m.typeContrat === typeContrat) : undefined) ?? modeles.find((m) => m.favori) ?? modeles[0] ?? null;
}

/**
 * Critères d'une grille : les questions du modèle (réponse libre), puis les compétences de l'offre (appréciation seule), 12 critères au plus.
 * `existants` : réponses déjà saisies, reprises quand la question porte le même libellé (changement de modèle sans perdre son travail).
 */
export function critereDepuisModele(questions: string[], competencesOffre: string[], existants: CritereGrille[] = []): CritereGrille[] {
  const qs = questions.slice(0, MAX_QUESTIONS_MODELE).map((q) => {
    const repris = existants.find((e) => e.type === "question" && e.libelle === q);
    return { libelle: q, type: "question" as const, appreciation: repris?.appreciation ?? "", note: repris?.note ?? "" };
  });
  // D-420 (RG-REC-152) : « Négociation de salaire » est un critère fixe de toute grille (réponse libre : montant évoqué), sauf si le modèle le pose déjà
  if (!qs.some((q) => q.libelle === CRITERE_NEGOCIATION) && qs.length < MAX_CRITERES_GRILLE) {
    const repris = existants.find((e) => e.libelle === CRITERE_NEGOCIATION);
    qs.push({ libelle: CRITERE_NEGOCIATION, type: "question" as const, appreciation: repris?.appreciation ?? "", note: repris?.note ?? "" });
  }
  const place = Math.max(0, MAX_CRITERES_GRILLE - qs.length);
  const comp = competencesOffre.map((c) => c.trim()).filter(Boolean).slice(0, Math.min(6, place)).map((c) => {
    const libelle = `Compétence : ${c}`.slice(0, 100);
    const repris = existants.find((e) => e.libelle === libelle);
    return { libelle, type: "competence" as const, appreciation: repris?.appreciation ?? "", note: "" };
  });
  return [...qs, ...comp];
}

