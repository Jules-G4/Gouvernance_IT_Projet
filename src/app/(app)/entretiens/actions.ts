"use server";
/**
 * Actions serveur du module Entretiens. AUCUNE ne reçoit le rôle, la vue, l'auteur, l'évaluateur, le statut ou une date calculée :
 * tout est relu ou recalculé sur le serveur (contexteRec, droitEntretien). Le navigateur n'envoie que ses choix.
 */
import { annulerAvis, choixAvis, demanderAvis, repondreAvis } from "@/lib/entretiens/avis";
import { choixReaffectation, reaffecterEvaluateur, reprendreMain, rappelerSignature } from "@/lib/entretiens/piloter";
import { proposerCreneaux, choisirCreneau, refuserCreneaux, occupationsAgenda } from "@/lib/entretiens/creneaux-service";
import { avecCtx, type ReponseAction } from "@/lib/recrutement/avec-ctx";
import { annulerCampagne, creerCampagne, lancerCampagne, listeCampagnes, modifierCampagne, relancerEvaluateurs, relancerUnEvaluateur, suiviCampagne, supprimerCampagne, type SaisieCampagne } from "@/lib/entretiens/campagnes";
import { ajouterCompetence, enregistrerEntretien, ficheEntretien, retenirPiste, suivrePiste, finaliserEntretien, listeEntretiens, prendreConnaissance, soumettreEntretien, type Mode } from "@/lib/entretiens/entretien";
import { basculerModele, dupliquerModele, enregistrerModele, listeModeles, ouvrirModele, type SaisieModele } from "@/lib/entretiens/formulaires";
import { deciderAvancement, majAvancement, majObjectif } from "@/lib/entretiens/objectifs";
import { confirmerLotPotentiel, preparerLotPotentiel } from "@/lib/entretiens/lot-potentiel";
import { deciderSuccesseur, marquerPosteCle } from "@/lib/entretiens/succession-service";
import { corrigerPotentiel, grille9box, saisirPotentiel, type OptionsTableau } from "@/lib/entretiens/talents";

export type { ReponseAction };
const obj = (v: unknown): Record<string, unknown> => (typeof v === "object" && v ? (v as Record<string, unknown>) : {});

export async function actionCampagnes() { return avecCtx((ctx) => listeCampagnes(ctx)); }
export async function actionCreerCampagne(saisie: SaisieCampagne) { return avecCtx((ctx) => creerCampagne(ctx, obj(saisie))); }
export async function actionModifierCampagne(id: string, saisie: SaisieCampagne) { return avecCtx((ctx) => modifierCampagne(ctx, id, obj(saisie))); }
export async function actionSupprimerCampagne(id: string, confirmation: unknown) { return avecCtx((ctx) => supprimerCampagne(ctx, id, confirmation)); }
export async function actionAnnulerCampagne(id: string, saisie: unknown) { return avecCtx((ctx) => annulerCampagne(ctx, id, obj(saisie))); }
export async function actionRelancerEvaluateurs(id: string, evaluateurs?: number[]) { return avecCtx((ctx) => relancerEvaluateurs(ctx, id, evaluateurs)); }
export async function actionRelancerUnEvaluateur(evaluateur: number) { return avecCtx((ctx) => relancerUnEvaluateur(ctx, evaluateur)); }
export async function actionLancerCampagne(id: string) { return avecCtx((ctx) => lancerCampagne(ctx, id)); }
export async function actionSuivi(id: string) { return avecCtx((ctx) => suiviCampagne(ctx, id)); }

export async function actionListe(mode: Mode) { return avecCtx((ctx) => listeEntretiens(ctx, mode === "equipe" || mode === "mes" ? mode : "a_realiser")); }
export async function actionEntretien(id: string) { return avecCtx((ctx) => ficheEntretien(ctx, id)); }
export async function actionEnregistrer(id: string, saisie: Record<string, unknown>) { return avecCtx((ctx) => enregistrerEntretien(ctx, id, obj(saisie))); }
export async function actionAjouterCompetence(id: string, competence: string) { return avecCtx((ctx) => ajouterCompetence(ctx, id, competence)); }
export async function actionSoumettre(id: string) { return avecCtx((ctx) => soumettreEntretien(ctx, id)); }
export async function actionVu(id: string) { return avecCtx((ctx) => prendreConnaissance(ctx, id)); }
export async function actionFinaliser(id: string) { return avecCtx((ctx) => finaliserEntretien(ctx, id)); }
export async function actionMajObjectif(id: string, statut: string, commentaire: string) { return avecCtx((ctx) => majObjectif(ctx, id, statut, commentaire)); }
export async function actionMajAvancement(id: string, saisie: unknown) { return avecCtx((ctx) => majAvancement(ctx, id, saisie)); }
export async function actionDeciderAvancement(id: string, decision: string, motif: string) { return avecCtx((ctx) => deciderAvancement(ctx, id, decision, motif)); }

export async function actionGrille(service: string | null, options?: OptionsTableau) { return avecCtx((ctx) => grille9box(ctx, service, obj(options))); }
export async function actionPotentiel(collab: number, valeur: number) { return avecCtx((ctx) => saisirPotentiel(ctx, collab, valeur)); }
export async function actionCorrigerPotentiel(collab: number, valeur: number, motif: string, commentaire: string) { return avecCtx((ctx) => corrigerPotentiel(ctx, collab, valeur, motif, commentaire)); }
export async function actionEnregistrerAuto(id: string, saisie: Record<string, unknown>, attendu: string) { return avecCtx((ctx) => enregistrerEntretien(ctx, id, obj(saisie), { attendu })); }
export async function actionChoixReaffectation(id: string) { return avecCtx((ctx) => choixReaffectation(ctx, id)); }
export async function actionReaffecterEvaluateur(id: string, nouveau: number, motif: string, commentaire: string, attendu: number) { return avecCtx((ctx) => reaffecterEvaluateur(ctx, id, nouveau, motif, commentaire, attendu)); }
export async function actionChoixAvis(id: string) { return avecCtx((ctx) => choixAvis(ctx, id)); }
export async function actionDemanderAvis(id: string, sollicite: number) { return avecCtx((ctx) => demanderAvis(ctx, id, sollicite)); }
export async function actionAnnulerAvis(id: string) { return avecCtx((ctx) => annulerAvis(ctx, id)); }
export async function actionRepondreAvis(id: string, commentaire: string) { return avecCtx((ctx) => repondreAvis(ctx, id, commentaire)); }
export async function actionReprendreMain(id: string, motif: string, commentaire: string) { return avecCtx((ctx) => reprendreMain(ctx, id, motif, commentaire)); }
export async function actionRappelerSignature(id: string) { return avecCtx((ctx) => rappelerSignature(ctx, id)); }
export async function actionPreparerLot(lignes: unknown) { return avecCtx((ctx) => preparerLotPotentiel(ctx, lignes)); }
export async function actionConfirmerLot(jeton: string, lignes: unknown) { return avecCtx((ctx) => confirmerLotPotentiel(ctx, jeton, lignes)); }

export async function actionModeles() { return avecCtx((ctx) => listeModeles(ctx)); }
export async function actionOuvrirModele(id: string) { return avecCtx((ctx) => ouvrirModele(ctx, id)); }
export async function actionEnregistrerModele(id: string | null, saisie: SaisieModele) { return avecCtx((ctx) => enregistrerModele(ctx, id, obj(saisie))); }
export async function actionDupliquerModele(id: string) { return avecCtx((ctx) => dupliquerModele(ctx, id)); }
export async function actionBasculerModele(id: string, actif: boolean) { return avecCtx((ctx) => basculerModele(ctx, id, actif)); }

export async function actionMarquerPosteCle(intitule: string, actif: boolean) { return avecCtx((ctx) => marquerPosteCle(ctx, intitule, actif)); }
export async function actionDeciderSuccesseur(intitule: string, collab: number, decision: string, horizon: string | null) { return avecCtx((ctx) => deciderSuccesseur(ctx, intitule, collab, decision, horizon)); }
export async function actionRetenirPiste(id: string, piste: string, retenue: boolean) { return avecCtx((ctx) => retenirPiste(ctx, id, piste, retenue)); }
export async function actionSuivrePiste(id: string, piste: string, suivi: string) { return avecCtx((ctx) => suivrePiste(ctx, id, piste, suivi)); }
export async function actionProposerCreneaux(id: string, creneaux: { jour: string; heure: string; duree: number }[]) { return avecCtx((ctx) => proposerCreneaux(ctx, id, creneaux)); }
export async function actionRefuserCreneaux(id: string, motif?: string) { return avecCtx((ctx) => refuserCreneaux(ctx, id, motif)); }
export async function actionOccupationsAgenda(id: string) { return avecCtx((ctx) => occupationsAgenda(ctx, id)); }
export async function actionChoisirCreneau(id: string, jour: string, heure: string) { return avecCtx((ctx) => choisirCreneau(ctx, id, jour, heure)); }
