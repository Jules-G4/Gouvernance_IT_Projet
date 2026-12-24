"use server";
/**
 * Actions serveur du module Recrutement. AUCUNE ne reçoit le rôle, la vue, l'auteur, l'offre d'une carte, la colonne de départ réelle,
 * le statut ni une date calculée : tout est relu ou recalculé sur le serveur (contexteRec, droitSurOffre, droitSurCarte).
 * Le navigateur n'envoie que ses choix. Rien de personnel n'est écrit dans les journaux techniques (P-10).
 */
import { ajouterEtiquette, lireAvis, listerEtiquettes, retirerEtiquette, soumettreAvis } from "@/lib/recrutement/evaluation";
import { apercuPost, deconnecterLinkedin, reessayerPost } from "@/lib/recrutement/linkedin";
import { creerLienCreneaux, lienDeCarte, revoquerLienCreneaux, suggestionsCreneaux } from "@/lib/recrutement/liens-creneaux";
import { choisirParrain, cocherTacheParrain } from "@/lib/recrutement/parrain";
import { enregistrerCoutOffre } from "@/lib/recrutement/cout-offre";
import { enregistrerFourchetteOffre } from "@/lib/recrutement/fourchette-offre";
import { changerEtapeEntretien, enregistrerParcoursOffre } from "@/lib/recrutement/parcours-offre";
import { enregistrerCanauxOffre } from "@/lib/recrutement/canaux-offre";
import { cocherDepart, cocherMateriel, clore as cloreDepart, envoyerDocumentsSortie, ouvrirDepart } from "@/lib/recrutement/cycle";
import { demanderSignature } from "@/lib/recrutement/signature";
import { genererLienAgenda, revoquerLienAgenda } from "@/lib/recrutement/agenda";
import { enregistrerCddOffre } from "@/lib/recrutement/cdd-offre";
import { marquerPointIntegration, repondreQuestionnaire } from "@/lib/recrutement/suivi-integration";
import { envoyerMessageCandidat, mailsEnvoyesDeLaCarte } from "@/lib/recrutement/messages-candidat";
import { creerEtEnvoyerAcces } from "@/lib/recrutement/embauche";
import { avecCtx, type ReponseAction } from "@/lib/recrutement/avec-ctx";
import { rechercherCandidatures, rechercherDansKanban } from "@/lib/recrutement/filtre-candidatures";
import type { DemandeFiltre } from "@/lib/recrutement/filtre-codes";
import { basculerFavori, deplacerCarte, saisirCandidat, type DemandeMouvement } from "@/lib/recrutement/candidats";
import { preciserMotif, retirerRefus, ajouterNote, ajouterEchange, suivreOffre, definirCvFichier, definirCvLien, ficheCandidat, notesCandidat } from "@/lib/recrutement/fiche";
import { avertissementsEntretien, changerStatutEntretien, definirLienVisio, candidatsPlanifiables, enregistrerGrille, interlocuteursPossibles, lireGrille, planifierEntretien, type SaisieEntretien } from "@/lib/recrutement/entretiens";
import { etatPourOffre, mesCandidatures, postuler, preparerFormulaire, retirer, type DemandePostuler } from "@/lib/recrutement/interne";
import { cocherTache, corrigerArrivee, creerCollaborateur } from "@/lib/recrutement/onboarding";
import { enregistrerDpae, envoyerAcces, justificatifRh, rouvrirDossier } from "@/lib/recrutement/arrivee";
import {
  ajouterAuVivier, ficheVivier, listeVivier, modifierEtiquettes, offresPubliees, reactiverVersOffre, renouvelerConsentement, retirerDuVivier,
  type FiltresVivier, type SaisieConsentement, type SaisieReactivation,
} from "@/lib/recrutement/vivier";
import { echec } from "@/lib/recrutement/contexte";
import { recommander, traiter as traiterCooptation } from "@/lib/recrutement/cooptation";
import { annulerDemande, creerDemande, deciderDemande, relierDemande } from "@/lib/recrutement/demandes";
import { preciserEnMasse } from "@/lib/recrutement/motifs-en-masse";
import { CHAMP_DOCUMENT, GENRES_DOCUMENT } from "@/lib/recrutement/documents-regles";
import { agendaDuJour, enregistrerEvenement, supprimerEvenement, type SaisieEvenement } from "@/lib/recrutement/evenements-calendrier";
import { enregistrerModele, listeModeles, supprimerModele } from "@/lib/recrutement/modeles-grille";
import { analyserOffre, reanalyserCv } from "@/lib/recrutement/analyse-cv";
import { relancerAnalyseIa, reglerAnalyseIa } from "@/lib/recrutement/analyse-cv-llm";
import { ajouterPosteReference, supprimerPosteReference, preRemplirDepuisPoste, annulerOffre, candidaturesAClorePour, cartesActivesDe, dupliquerOffre, enregistrerOffre, publierOffre, reprendreOffres, rouvrirOffre } from "@/lib/recrutement/offres";

export type { ReponseAction };

export async function actionEnregistrerOffre(id: string | null, brut: Record<string, unknown>) {
  return avecCtx((ctx) => enregistrerOffre(ctx, id, typeof brut === "object" && brut ? brut : {}));
}
/** `relu` : la case « J'ai relu » de la publication (RG-CAR-03, QRC-15) : exigée ICI, côté serveur, jamais seulement par le bouton de l'écran. */
export async function actionPublierOffre(id: string, relu?: boolean) {
  return avecCtx((ctx) => (relu === true ? publierOffre(ctx, id) : Promise.resolve(echec("CAR_RELU"))));
}
export async function actionAnnulerOffre(id: string) {
  return avecCtx((ctx) => annulerOffre(ctx, id));
}
export async function actionDupliquerOffre(id: string) {
  return avecCtx((ctx) => dupliquerOffre(ctx, id));
}
export async function actionReprendreOffres(ids: string[]) {
  return avecCtx((ctx) => reprendreOffres(ctx, ids));
}
export async function actionRouvrirOffre(id: string) {
  return avecCtx((ctx) => rouvrirOffre(ctx, id));
}
export async function actionPreciserMotif(carteId: string, motif: string, commentaire: string) {
  return avecCtx((ctx) => preciserMotif(ctx, carteId, motif, commentaire));
}
export async function actionRetirerRefus(carteId: string, motif: string) {
  return avecCtx((ctx) => retirerRefus(ctx, carteId, motif));
}
export async function actionAnalyserOffre(offreId: string) {
  return avecCtx((ctx) => analyserOffre(ctx, offreId));
}
export async function actionLienVisio(entretienId: string, lien: string) {
  return avecCtx((ctx) => definirLienVisio(ctx, entretienId, lien));
}
export async function actionGrille(entretienId: string) {
  return avecCtx((ctx) => lireGrille(ctx, entretienId));
}
export async function actionEnregistrerGrille(entretienId: string, saisie: { criteres: unknown; questions: unknown; synthese: unknown; recommandation?: unknown }, terminer: boolean) {
  return avecCtx((ctx) => enregistrerGrille(ctx, entretienId, saisie, terminer));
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

export async function actionBasculerFavori(carteId: string) {
  return avecCtx((ctx) => basculerFavori(ctx, carteId));
}

export async function actionFiche(carteId: string, apercu = false) {
  return avecCtx((ctx) => ficheCandidat(ctx, carteId, apercu === true)); // D-288 : apercu = préchargement, sans effet de bord
}
export async function actionNotes(carteId: string) {
  return avecCtx((ctx) => notesCandidat(ctx, carteId));
}
/** D-672 : avis indépendants par critère et étiquettes libres (droit relu sur le serveur depuis la candidature). */
export async function actionLireAvis(carteId: string) { return avecCtx((ctx) => lireAvis(ctx, carteId)); }
export async function actionSoumettreAvis(carteId: string, notes: Record<string, number>) { return avecCtx((ctx) => soumettreAvis(ctx, carteId, notes)); }
export async function actionListerEtiquettes(carteId: string) { return avecCtx((ctx) => listerEtiquettes(ctx, carteId)); }
export async function actionAjouterEtiquette(carteId: string, etiquette: string) { return avecCtx((ctx) => ajouterEtiquette(ctx, carteId, etiquette)); }
export async function actionRetirerEtiquette(carteId: string, etiquette: string) { return avecCtx((ctx) => retirerEtiquette(ctx, carteId, etiquette)); }
export async function actionAjouterNote(carteId: string, texte: string, entretienId: string | null) {
  return avecCtx((ctx) => ajouterNote(ctx, carteId, texte, entretienId));
}
export async function actionAjouterEchange(carteId: string, canal: string, sens: string, texte: string) {
  return avecCtx((ctx) => ajouterEchange(ctx, carteId, canal, sens, texte));
}
/** RG-REC-126 (D-293) : envoi d'un message au candidat (et invitation .ics pour la confirmation d'entretien). */
export async function actionEnvoyerMessageCandidat(carteId: string, modeleId: string, texte: string) {
  return avecCtx((ctx) => envoyerMessageCandidat(ctx, carteId, modeleId, texte));
}
/** RG-REC-127 (D-437) : mail automatique en un clic (texte du modèle) ; `renvoyer` = renvoi volontaire d'un mail déjà parti. */
export async function actionEnvoyerMailAuto(carteId: string, modeleId: string, renvoyer: boolean) {
  return avecCtx((ctx) => envoyerMessageCandidat(ctx, carteId, modeleId, null, renvoyer === true));
}
export async function actionMailsEnvoyes(carteId: string) {
  return avecCtx((ctx) => mailsEnvoyesDeLaCarte(ctx, carteId));
}
export async function actionSuivreOffre(carteId: string, delai: string | null, reponse: string | null) {
  return avecCtx((ctx) => suivreOffre(ctx, carteId, delai, reponse));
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
export async function actionCandidatsPlanifiables(texte: string) {
  return avecCtx((ctx) => candidatsPlanifiables(ctx, texte));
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
// Dossier d'arrivée (D-265, RG-REC-110 à 115) : RH_ADMIN seul, relu en base ; le navigateur n'envoie que l'identifiant de la fiche et ses choix.
export async function actionEnvoyerAcces(onboardingId: string) {
  return avecCtx((ctx) => envoyerAcces(ctx, onboardingId));
}
export async function actionRouvrirDossier(onboardingId: string, motif: string) {
  return avecCtx((ctx) => rouvrirDossier(ctx, onboardingId, motif));
}
export async function actionEnregistrerDpae(onboardingId: string) {
  return avecCtx((ctx) => enregistrerDpae(ctx, onboardingId));
}
export async function actionLireJustificatifRh(onboardingId: string, type: string) {
  return avecCtx((ctx) => justificatifRh(ctx, onboardingId, type));
}
export async function actionCreerCollaborateur(onboardingId: string, brut: Record<string, unknown>) {
  // D-299 : création puis envoi automatique des accès (arrivée à venir)
  return avecCtx((ctx) => creerEtEnvoyerAcces(ctx, onboardingId, typeof brut === "object" && brut ? brut : {}));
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
/** D-161 : le CV (PDF) arrive dans un FormData ; le navigateur n'envoie que des choix (offre, compétences, message, confirmation) et le fichier. */
export async function actionPostuler(offreId: string, formData: FormData) {
  const f = formData.get("cv");
  let competences: unknown = [];
  try { competences = JSON.parse(String(formData.get("competences") ?? "[]")); } catch { competences = []; }
  let reponses: unknown = {};
  try { reponses = JSON.parse(String(formData.get("reponses") ?? "{}")); } catch { reponses = {}; }
  return avecCtx(async (ctx) => {
    const cv = f instanceof File && f.size > 0 ? { nom: f.name, octets: new Uint8Array(await f.arrayBuffer()) } : null;
    const documents = [];
    for (const genre of GENRES_DOCUMENT) {
      const d = formData.get(CHAMP_DOCUMENT[genre]);
      if (d instanceof File && d.size > 0) documents.push({ genre, nom: d.name, octets: new Uint8Array(await d.arrayBuffer()) });
    }
    const demande: DemandePostuler = { documents, reponses, competences, message: formData.get("message") ?? "", confirmeLigne: formData.get("confirmeLigne") === "1", cv };
    return postuler(ctx, offreId, demande);
  });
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

/** D-200 : modèles de grille d'entretien (RH seulement ; le contrôle est refait côté serveur). */
export async function actionListeModeles() {
  return avecCtx((ctx) => listeModeles(ctx));
}
export async function actionEnregistrerModele(id: string | null, brut: Record<string, unknown>) {
  return avecCtx((ctx) => enregistrerModele(ctx, id, brut));
}
export async function actionSupprimerModele(id: string) {
  return avecCtx((ctx) => supprimerModele(ctx, id));
}

/** D-203 : événements personnels du calendrier et agenda d'un jour (aide à la planification). */
export async function actionEnregistrerEvenement(id: string | null, saisie: SaisieEvenement) {
  return avecCtx((ctx) => enregistrerEvenement(ctx, id, typeof saisie === "object" && saisie ? saisie : { titre: "", date: "", heure: "", duree: 0, note: "" }));
}
export async function actionSupprimerEvenement(id: string) {
  return avecCtx((ctx) => supprimerEvenement(ctx, id));
}
export async function actionAgendaJour(jour: string) {
  return avecCtx((ctx) => agendaDuJour(ctx, jour));
}

/** D-210 : refus à motif « à préciser », précision en masse (RH, offres que la personne gère). */
export async function actionPreciserEnMasse(ids: string[], motif: string, commentaire: string) {
  return avecCtx((ctx) => preciserEnMasse(ctx, ids, motif, commentaire));
}

/** D-211 : pré-remplissage de l'offre depuis le poste de référence (RH ; aide à la saisie, rien n'est enregistré). */
export async function actionSupprimerPosteReference(intitule: string) {
  return avecCtx((ctx) => supprimerPosteReference(ctx, intitule));
}
export async function actionAjouterPosteReference(intitule: string) {
  return avecCtx((ctx) => ajouterPosteReference(ctx, intitule));
}
export async function actionPreRemplirOffre(poste: string) {
  return avecCtx((ctx) => preRemplirDepuisPoste(ctx, poste));
}

/** D-244 (M5) : demandes de recrutement. Le rôle, l'auteur et le statut sont relus sur le serveur ; le navigateur n'envoie que ses choix. */
export async function actionCreerDemande(saisie: Record<string, unknown>) {
  return avecCtx((ctx) => creerDemande(ctx, saisie));
}
export async function actionDeciderDemande(id: string, decision: string, motif: string) {
  return avecCtx((ctx) => deciderDemande(ctx, id, decision, motif));
}
export async function actionRelierDemande(id: string, offreId: string) {
  return avecCtx((ctx) => relierDemande(ctx, id, offreId));
}
export async function actionAnnulerDemande(id: string) {
  return avecCtx((ctx) => annulerDemande(ctx, id));
}

// D-291 (RG-REC-124) : suivi d'intégration 30-60-90
export async function actionSuggestionsCreneaux(carteId: string, duree: number) {
  return avecCtx((ctx) => suggestionsCreneaux(ctx, carteId, duree));
}
export async function actionCreerLienCreneaux(carteId: string, creneaux: string[], type: string, duree: number) {
  return avecCtx((ctx) => creerLienCreneaux(ctx, carteId, { creneaux, type, duree }));
}
export async function actionRevoquerLienCreneaux(carteId: string) {
  return avecCtx((ctx) => revoquerLienCreneaux(ctx, carteId));
}
export async function actionLienDeCarte(carteId: string) {
  return avecCtx((ctx) => lienDeCarte(ctx, carteId));
}
export async function actionChoisirParrain(onboardingId: string, parrainId: number | null) {
  return avecCtx((ctx) => choisirParrain(ctx, onboardingId, parrainId));
}
export async function actionCocherTacheParrain(onboardingId: string, numero: number, fait: boolean) {
  return avecCtx((ctx) => cocherTacheParrain(ctx, onboardingId, numero, fait));
}
export async function actionAnalyserCv(carteId: string) {
  // D-662 : le bouton unique « Analyser le CV » relance la lecture par mots-clés puis l'analyse par IA (si active et configurée)
  return avecCtx(async (ctx) => {
    const r = await reanalyserCv(ctx, carteId);
    if (r.statut === "ok") await relancerAnalyseIa(ctx, carteId);
    return r;
  });
}
export async function actionReglerAnalyseIa(active: boolean, plafond: number | null) {
  return avecCtx((ctx) => reglerAnalyseIa(ctx, active, plafond));
}
export async function actionEnregistrerFourchetteOffre(offreId: string, min: string, max: string) {
  return avecCtx((ctx) => enregistrerFourchetteOffre(ctx, offreId, min, max));
}
export async function actionEnregistrerCanauxOffre(offreId: string, canaux: string[]) {
  return avecCtx((ctx) => enregistrerCanauxOffre(ctx, offreId, canaux));
}
export async function actionEnregistrerParcoursOffre(offreId: string, etapes: string[], memoriser: boolean) {
  return avecCtx((ctx) => enregistrerParcoursOffre(ctx, offreId, etapes, memoriser));
}
export async function actionChangerEtapeEntretien(carteId: string, etape: number) {
  return avecCtx((ctx) => changerEtapeEntretien(ctx, carteId, etape));
}
export async function actionEnregistrerCoutOffre(offreId: string, cout: string) {
  return avecCtx((ctx) => enregistrerCoutOffre(ctx, offreId, cout));
}
export async function actionMarquerPointIntegration(onboardingId: string, jalon: string, fait: boolean) {
  return avecCtx((ctx) => marquerPointIntegration(ctx, onboardingId, jalon, fait));
}
export async function actionRepondreQuestionnaire(reponses: number[], commentaire: string) {
  return avecCtx((ctx) => repondreQuestionnaire(ctx, reponses, commentaire));
}

/** D-322 : cooptation (collaborateur) et traitement (RH). Le navigateur n'envoie que l'offre, la personne recommandée et son choix. */
export async function actionRecommander(offreId: string, formData: FormData) {
  const brut: Record<string, unknown> = {};
  for (const c of ["prenom", "nom", "email", "message"]) { const v = formData.get(c); brut[c] = typeof v === "string" ? v : ""; }
  brut.accord = formData.get("accord") === "on";
  // D-419 : CV de la personne recommandée (obligatoire) ; un fichier trop gros n'est pas lu en entier (le serveur le refuse sur sa taille réelle)
  const f = formData.get("cv");
  const cv = f instanceof File && f.size > 0 ? { nom: f.name, octets: f.size > 3 * 1024 * 1024 ? new Uint8Array(3 * 1024 * 1024 + 1) : new Uint8Array(await f.arrayBuffer()), competences: typeof formData.get("competences") === "string" ? (formData.get("competences") as string) : null } : null;
  return avecCtx((ctx) => recommander(ctx, offreId, brut, cv));
}
export async function actionTraiterCooptation(id: string, issue: string) {
  return avecCtx((ctx) => traiterCooptation(ctx, id, issue));
}

// D-327 (RG-REC-139) : motif légal, dates et précision du CDD sur l'offre (RH, ses offres)
export async function actionEnregistrerCddOffre(offreId: string, saisie: Record<string, unknown>) {
  return avecCtx((ctx) => enregistrerCddOffre(ctx, offreId, saisie));
}

// D-329 (RG-REC-140) : agenda abonnable
export async function actionGenererLienAgenda() {
  return avecCtx((ctx) => genererLienAgenda(ctx));
}
export async function actionRevoquerLienAgenda() {
  return avecCtx((ctx) => revoquerLienAgenda(ctx));
}

// D-332, D-333 : matériel et accès IT à l'arrivée ; offboarding (RH, vue RH ; tout est relu et revérifié sur le serveur)
export async function actionCocherMateriel(onboardingId: string, code: string, fait: boolean) {
  return avecCtx((ctx) => cocherMateriel(ctx, onboardingId, code, fait));
}
export async function actionOuvrirDepart(saisie: Record<string, unknown>) {
  return avecCtx((ctx) => ouvrirDepart(ctx, saisie));
}
export async function actionCocherDepart(id: number, code: string, fait: boolean) {
  return avecCtx((ctx) => cocherDepart(ctx, id, code, fait));
}
export async function actionEnvoyerDocumentsSortie(id: number) {
  return avecCtx((ctx) => envoyerDocumentsSortie(ctx, String(id)));
}
export async function actionCloreDepart(id: number, statut: string) {
  return avecCtx((ctx) => cloreDepart(ctx, id, statut));
}

// D-334 (RG-REC-141) : demande de signature électronique simple de l'offre de contrat (RH gestionnaire de l'offre)
export async function actionDemanderSignature(carteId: string, conditions: Record<string, unknown>, avecCode = false) {
  return avecCtx((ctx) => demanderSignature(ctx, carteId, conditions, avecCode === true));
}

/** D-570 : aperçu du post LinkedIn (texte public) avant publication ; RH seulement. */
export async function actionApercuLinkedin(offreId: string) {
  return avecCtx((ctx) => apercuPost(ctx, offreId));
}
/** D-570 (RG-REC-174) : nouvel essai du post LinkedIn d'une offre publiée, après un échec. */
export async function actionReessayerLinkedin(offreId: string) {
  return avecCtx((ctx) => reessayerPost(ctx, offreId));
}
/** D-570 : déconnecte le compte LinkedIn de Jules (supprime le jeton). */
export async function actionDeconnecterLinkedin() {
  return avecCtx((ctx) => deconnecterLinkedin(ctx));
}
