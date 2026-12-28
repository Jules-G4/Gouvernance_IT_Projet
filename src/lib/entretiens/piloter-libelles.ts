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

/**
 * Recherche d'un nouvel évaluateur au fil de la frappe (D-672, maquette validée) : « va » → les noms dont un mot (prénom ou nom) commence par « va ».
 * Casse et accents ignorés. Sans saisie : la personne proposée en tête puis les premiers noms. Filtre d'affichage seulement ; la liste vient du serveur et le choix est recontrôlé (RG-ENT-89).
 */
const sansAccents = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function filtrerEvaluateurs(possibles: readonly EvaluateurPossible[], saisie: string, max = 8): EvaluateurPossible[] {
  const q = sansAccents(saisie).trim();
  const ok = q === "" ? [...possibles] : possibles.filter((p) => sansAccents(p.nom).split(/[\s-]+/).some((mot) => mot.startsWith(q)) || sansAccents(p.nom).startsWith(q));
  return ok.sort((a, b) => Number(b.propose) - Number(a.propose)).slice(0, max);
}
