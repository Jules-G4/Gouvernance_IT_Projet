/**
 * Libellés et types partagés du lot « Piloter les entretiens » (RG-ENT-89 et 90) : AUCUN accès base, importable par les composants du navigateur.
 * Le serveur (piloter.ts) revalide chaque code reçu ; le navigateur n'envoie que des choix.
 */
export const MOTIFS_REAFFECTATION = [
  { code: "manager_parti", libelle: "Manager parti ou contrat terminé" },
  { code: "manager_absent", libelle: "Manager absent durablement" },
  { code: "reorganisation", libelle: "Réorganisation de l'équipe" },
  { code: "erreur_affectation", libelle: "Erreur d'affectation corrigée" },
] as const;
export const MOTIFS_REPRISE = [
  { code: "erreur_saisie", libelle: "Erreur de saisie" },
  { code: "information_manquante", libelle: "Information manquante" },
  { code: "demande_evalue", libelle: "Demande de la personne évaluée" },
] as const;
export const COMMENTAIRE_MAX = 200;
export interface EvaluateurPossible { id: number; nom: string; propose: boolean }
export interface ChoixReaffectation { actuel: { id: number; nom: string }; evalue: string; possibles: EvaluateurPossible[] }
