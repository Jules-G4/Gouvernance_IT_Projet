"use server";
/**
 * Actions serveur du module Recrutement. AUCUNE ne reçoit le rôle, la vue, l'auteur, l'offre d'une carte, la colonne de départ réelle,
 * le statut ni une date calculée : tout est relu ou recalculé sur le serveur (contexteRec, droitSurOffre, droitSurCarte).
 * Le navigateur n'envoie que ses choix. Rien de personnel n'est écrit dans les journaux techniques (P-10).
 */
import { avecCtx, type ReponseAction } from "@/lib/recrutement/avec-ctx";
import { enregistrerFiltre, listerFiltres, supprimerFiltre } from "@/lib/recrutement/filtres-enregistres";
import { definirQuestions, listerQuestions } from "@/lib/recrutement/preselection";
import type { ModuleFiltre } from "@/lib/recrutement/filtres-modules";
import { rechercherCandidatures, rechercherDansKanban } from "@/lib/recrutement/filtre-candidatures";
import type { DemandeFiltre } from "@/lib/recrutement/filtre-codes";
import { deplacerCarte, saisirCandidat, type DemandeMouvement } from "@/lib/recrutement/candidats";
import { ajouterNote, changerProposition, definirCvFichier, definirCvLien, evaluerCritere, ficheCandidat, notesCandidat } from "@/lib/recrutement/fiche";
import { avertissementsEntretien, changerStatutEntretien, interlocuteursPossibles, planifierEntretien, type SaisieEntretien } from "@/lib/recrutement/entretiens";
import { etatPourOffre, mesCandidatures, postuler, preparerFormulaire, retirer, type DemandePostuler } from "@/lib/recrutement/interne";
import { cocherTache, corrigerArrivee, creerCollaborateur } from "@/lib/recrutement/onboarding";
import {
  ajouterAuVivier, ficheVivier, listeVivier, modifierEtiquettes, offresPubliees, reactiverVersOffre, renouvelerConsentement, retirerDuVivier,
  type FiltresVivier, type SaisieConsentement, type SaisieReactivation,
} from "@/lib/recrutement/vivier";
import { annulerOffre, candidaturesAClorePour, cartesActivesDe, enregistrerOffre, publierOffre } from "@/lib/recrutement/offres";

export type { ReponseAction };

export async function actionEnregistrerOffre(id: string | null, brut: Record<string, unknown>) {
  return avecCtx((ctx) => enregistrerOffre(ctx, id, typeof brut === "object" && brut ? brut : {}));
}
export async function actionPublierOffre(id: string) {
  return avecCtx((ctx) => publierOffre(ctx, id));
}
export async function actionAnnulerOffre(id: string) {
  return avecCtx((ctx) => annulerOffre(ctx, id));
}
export async function actionCartesActives(id: string) {
  return avecCtx((ctx) => cartesActivesDe(ctx, id));
}

export async function actionCandidaturesAClore(id: string) {
  return avecCtx((ctx) => candidaturesAClorePour(ctx, id));
}

export async function actionSaisirCandidat(offreId: string, brut: Record<string, unknown>) {
  return avecCtx((ctx) => saisirCandidat(ctx, offreId, typeof brut === "object" && brut ? brut : {}));
}
export async function actionDeplacer(carteId: string, demande: DemandeMouvement) {
  return avecCtx((ctx) => deplacerCarte(ctx, carteId, typeof demande === "object" && demande ? demande : { depuis: null, vers: null }));
}

export async function actionFiche(carteId: string) {
  return avecCtx((ctx) => ficheCandidat(ctx, carteId));
}
export async function actionNotes(carteId: string) {
  return avecCtx((ctx) => notesCandidat(ctx, carteId));
}
export async function actionAjouterNote(carteId: string, texte: string, entretienId: string | null) {
  return avecCtx((ctx) => ajouterNote(ctx, carteId, texte, entretienId));
}
export async function actionChangerProposition(carteId: string, statut: string) {
  return avecCtx((ctx) => changerProposition(ctx, carteId, statut));
}
export async function actionEvaluerCritere(carteId: string, entretienId: string, critere: string, observation: string) {
  return avecCtx((ctx) => evaluerCritere(ctx, carteId, entretienId, critere, observation));
}
export async function actionQuestionsOffre(offreId: string) {
  return avecCtx((ctx) => listerQuestions(ctx, offreId));
}
export async function actionDefinirQuestions(offreId: string, questions: unknown) {
  return avecCtx((ctx) => definirQuestions(ctx, offreId, questions));
}
export async function actionFiltresOffres() {
  return avecCtx((ctx) => listerFiltres(ctx));
}
export async function actionEnregistrerFiltreOffres(nom: string, criteres: unknown, parDefaut: boolean) {
  return avecCtx((ctx) => enregistrerFiltre(ctx, nom, criteres, parDefaut));
}
export async function actionSupprimerFiltreOffres(id: string) {
  return avecCtx((ctx) => supprimerFiltre(ctx, id));
}
export async function actionLienCv(carteId: string, lien: string) {
  return avecCtx((ctx) => definirCvLien(ctx, carteId, lien));
}
export async function actionFichierCv(formData: FormData) {
  const carteId = formData.get("carteId");
  const f = formData.get("fichier");
  return avecCtx(async (ctx) => {
    if (!(f instanceof File)) return { statut: "echec" as const, code: "REC_CV_VIDE", message: "Ce fichier est vide." };
    return definirCvFichier(ctx, carteId, f.name, new Uint8Array(await f.arrayBuffer()));
  });
}

export async function actionInterlocuteurs(carteId: string) {
  return avecCtx((ctx) => interlocuteursPossibles(ctx, carteId));
}
export async function actionAvertissementsEntretien(carteId: string, date: string, interlocuteurs: number[]) {
  return avecCtx((ctx) => avertissementsEntretien(ctx, carteId, date, interlocuteurs));
}
export async function actionPlanifierEntretien(carteId: string, saisie: SaisieEntretien) {
  return avecCtx((ctx) => planifierEntretien(ctx, carteId, typeof saisie === "object" && saisie ? saisie : { type: null, date: null, heure: null, duree: null, interlocuteurs: null }));
}
export async function actionStatutEntretien(entretienId: string, statut: string) {
  return avecCtx((ctx) => changerStatutEntretien(ctx, entretienId, statut));
}

export async function actionCocherTache(onboardingId: string, numero: number, cochee: boolean) {
  return avecCtx((ctx) => cocherTache(ctx, onboardingId, numero, cochee));
}
export async function actionCorrigerArrivee(onboardingId: string, date: string) {
  return avecCtx((ctx) => corrigerArrivee(ctx, onboardingId, date));
}
export async function actionCreerCollaborateur(onboardingId: string, brut: Record<string, unknown>) {
  return avecCtx((ctx) => creerCollaborateur(ctx, onboardingId, typeof brut === "object" && brut ? brut : {}));
}

// Vivier (RG-VIV-01 à 16) : chaque action relit session, rôle et vue ; seul le RH_ADMIN en vue RH passe, les autres reçoivent « refuse » sans donnée.
/**
 * Recherche et filtres des candidatures (RG-FIL-01 à 17). Le navigateur n'envoie que des critères ; les mots voyagent dans le corps de cette
 * requête, jamais dans l'adresse. Rôle, vue et périmètre sont relus par le serveur.
 */
/** Plus appelée par un écran depuis D-116 D (l'onglet « Candidatures » est supprimé) ; conservée avec ses contrôles serveur, car la recette scriptée (docs/recette/scripts) l'appelle. */
export async function actionRechercheCandidatures(demande: DemandeFiltre) {
  return avecCtx((ctx) => rechercherCandidatures(ctx, demande));
}
export async function actionRechercheKanban(offreId: string, demande: DemandeFiltre) {
  return avecCtx((ctx) => rechercherDansKanban(ctx, offreId, demande));
}
export async function actionListeVivier(filtres: FiltresVivier) {
  return avecCtx((ctx) => listeVivier(ctx, typeof filtres === "object" && filtres ? filtres : {}));
}
export async function actionFicheVivier(ficheId: string) {
  return avecCtx((ctx) => ficheVivier(ctx, ficheId));
}
export async function actionAjouterVivier(carteId: string, saisie: SaisieConsentement) {
  return avecCtx((ctx) => ajouterAuVivier(ctx, carteId, typeof saisie === "object" && saisie ? saisie : {}));
}
export async function actionEtiquettesVivier(ficheId: string, etiquettes: string[]) {
  return avecCtx((ctx) => modifierEtiquettes(ctx, ficheId, etiquettes));
}
export async function actionRenouvelerVivier(ficheId: string, saisie: SaisieConsentement) {
  return avecCtx((ctx) => renouvelerConsentement(ctx, ficheId, typeof saisie === "object" && saisie ? saisie : {}));
}
export async function actionRetirerVivier(ficheId: string) {
  return avecCtx((ctx) => retirerDuVivier(ctx, ficheId));
}
export async function actionOffresVivier() {
  return avecCtx((ctx) => offresPubliees(ctx));
}
export async function actionReactiverVivier(ficheId: string, saisie: SaisieReactivation) {
  return avecCtx((ctx) => reactiverVersOffre(ctx, ficheId, typeof saisie === "object" && saisie ? saisie : {}));
}

// Candidature interne (RG-INT-01 à 16) : le navigateur n'envoie que l'offre (ou l'identifiant opaque de SA candidature) et ses choix ;
// identité, vue, éligibilité, conflits, date et source sont relus ou décidés par le serveur. Aucune de ces actions ne notifie qui que ce soit.
export async function actionFormulaireInterne(offreId: string) {
  return avecCtx((ctx) => preparerFormulaire(ctx, offreId));
}
export async function actionPostuler(offreId: string, demande: DemandePostuler) {
  return avecCtx((ctx) => postuler(ctx, offreId, typeof demande === "object" && demande ? demande : {}));
}
export async function actionMesCandidatures() {
  return avecCtx((ctx) => mesCandidatures(ctx));
}
export async function actionRetirerCandidature(candidatureId: string) {
  return avecCtx((ctx) => retirer(ctx, candidatureId));
}
export async function actionEtatPostuler(offreId: string) {
  return avecCtx(async (ctx) => ({ statut: "ok" as const, etat: await etatPourOffre(ctx, offreId) }));
}

export async function actionFiltresModule(module: ModuleFiltre) {
  return avecCtx((ctx) => listerFiltres(ctx, module));
}
export async function actionEnregistrerFiltreModule(module: ModuleFiltre, nom: string, criteres: unknown, parDefaut: boolean) {
  return avecCtx((ctx) => enregistrerFiltre(ctx, nom, criteres, parDefaut, module));
}
export async function actionSupprimerFiltreModule(id: string) {
  return avecCtx((ctx) => supprimerFiltre(ctx, id));
}
