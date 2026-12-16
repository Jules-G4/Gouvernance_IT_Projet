/** Jeu de questions de référence de Jules (plan Jules expert, lot L0) : questions fictives, formulations naturelles, par module et par rôle. `attendu` = codes acceptés ("*" = tout sujet reconnu). */
import type { ProfilAssistant, VueAssistant } from "@/lib/assistant/types";

export interface QuestionEval { module: "GTA" | "Recrutement" | "Entretiens" | "Onboarding" | "People analytics"; texte: string; profil: ProfilAssistant; vue: VueAssistant; attendu: string[] }
const RH = { profil: "RH_ADMIN", vue: "rh" } as const;
const MG = { profil: "MANAGER", vue: "manager" } as const;
const CO = { profil: "COLLABORATEUR", vue: "collaborateur" } as const;
const q = (module: QuestionEval["module"], texte: string, r: typeof RH | typeof MG | typeof CO, ...attendu: string[]): QuestionEval => ({ module, texte, ...r, attendu });

export const JEU_EVALUATION: QuestionEval[] = [
  q("GTA", "combien de jours de congés il me reste", CO, "CONGES_SOLDE"),
  q("GTA", "comment poser des vacances", CO, "*"),
  q("GTA", "je veux annuler ma demande de congé", CO, "*"),
  q("GTA", "quelles demandes d'absence dois-je valider", MG, "ABSENCES_A_VALIDER"),
  q("GTA", "y a-t-il un problème", RH, "PROBLEMES"),
  q("GTA", "comment importer le fichier des collaborateurs", RH, "*"),
  q("Recrutement", "comment créer une offre d'emploi", RH, "*"),
  q("Recrutement", "comment mettre une offre en ligne", RH, "*"),
  q("Recrutement", "comment refuser une candidature", RH, "*"),
  q("Recrutement", "comment planifier un entretien avec un candidat", MG, "*"),
  q("Recrutement", "qu'est-ce qui reste à faire en recrutement", RH, "RECRUTEMENT_A_FAIRE"),
  q("Recrutement", "quels recrutements sont en cours", MG, "RECRUTEMENTS_EN_COURS"),
  q("Recrutement", "où est le cv du candidat", RH, "*"),
  q("Recrutement", "que signifient les colonnes du kanban", RH, "*"),
  q("Entretiens", "où retrouver mon entretien annuel", CO, "*"),
  q("Entretiens", "comment lancer une campagne d'entretiens", RH, "*"),
  q("Entretiens", "quels objectifs sont en retard", MG, "OBJECTIFS_EN_RETARD"),
  q("Entretiens", "quels talents à fort potentiel", RH, "TALENTS_FORT_POTENTIEL"),
  // Onboarding et People analytics : mesure de départ (lots L1 et L2 les feront monter)
  q("Onboarding", "comment préparer l'arrivée d'un nouveau salarié", RH, "*"),
  q("Onboarding", "où voir les tâches d'onboarding", RH, "*", "PRECISION"),
  q("Onboarding", "comment fonctionne l'onboarding", RH, "*"),
    q("People analytics", "où voir les statistiques du recrutement", RH, "*"),
  q("People analytics", "comment lire les indicateurs de people analytics", RH, "*"),
  q("People analytics", "pourquoi je vois autres effectifs réduits", RH, "J-PA-03"),
  q("People analytics", "comment est calculée la rotation", RH, "J-PA-06"),
  q("People analytics", "à quelle étape les candidats attendent le plus", RH, "J-PA-10"),
  q("People analytics", "comment exporter un rapport en csv", RH, "J-PA-12"),
  q("People analytics", "y a-t-il une prédiction de départ", RH, "J-PA-15"),
];
