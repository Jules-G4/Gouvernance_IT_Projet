/**
 * Service « Poser une question à Jules » (D-084), SANS IA. Ordre des contrôles (rgpd-securite, partie B) :
 *  1. texte valide ; 2. limite de débit (60 par minute et par personne) ; 3. sujets interdits (refus neutre) ;
 *  4. reconnaissance de l'intention (aucune lecture) ; 5. rôle + vue AVANT toute lecture ; 6. appel d'un service existant ;
 *  7. journal sans donnée personnelle (code, rôle, vue, résultat).
 * Le rôle, la vue et l'identité viennent du contexte serveur ; le texte tapé n'est ni transmis aux services ni journalisé.
 */
import { codeDans, ficheErreur } from "./codes-erreur";
import { dateFr, soldeTexte } from "@/lib/absences/messages";
import { INTENTIONS, MEMORISABLES, contientSujetInterdit, estAutorisee, type CodeIntention, type Intention } from "./intentions";
import { exemplesAide, lienAutorise, suggestionsPour, type Fiche } from "./fiches";
import { TOUTES_FICHES } from "./catalogue";
import { varianteDe } from "./conversation";
import { SUJETS_IDENTITE, type SujetIdentite } from "./identite";
import { comprendre, parContenu } from "./moteur";
import { RH_MANAGER } from "./intentions";
import { adresseAbsence, adresseOffre, datesDansLaPhrase, posteDemande, veutPoserUneAbsence } from "./prefill-regles";
import { choisirCible, declencheRecrutement, diagnosticOffres, actionPlanification, actionPreselection, entretienDansLaPhrase, hrefCandidat, hrefOffre, choixOffres, parleSansNommer, veutIntegrer, recommandations, reponseCandidat, reponseOffre, veutUneRecommandation } from "./recrutement-regles";
import { LONGUEUR_MAX, designeUneAutrePersonne, estQuestionSurSoi, typeDeSolde } from "./normalisation";
import type { CodeChemin, ContexteAssistant, LienReponse, LigneListe, MemoireReponse, ProfilAssistant, ReponseAssistant, ReponseTiroir, VueAssistant } from "./types";

export const LIMITE_PAR_MINUTE = 60;
export const MAX_LIGNES = 10;
/** D-270 : « ce qui reste à faire » est plafonné à cinq lignes (une action, pas un tableau de bord). */
export const MAX_A_FAIRE = 5;
/** La liste d'aide ne contient que des questions types (aucune donnée personnelle) : elle peut dépasser les 10 lignes des listes de personnes. */
export const MAX_LIGNES_AIDE = 30;
/** Relance proposée avec « Y aller » (D-099) : seulement quand la personne a le droit d'y aller. */
export const RELANCE = "Tu veux que je te montre ?";

export const MESSAGES = {
  neutre: "Je n'ai pas cette information pour toi.",
  limite: "Tu poses beaucoup de questions à la suite. Réessaie dans une minute.",
  inconnue: "Je n'ai pas compris ta question. Tu peux par exemple demander :",
  aide: "Voici les questions que je sais traiter :",
  pasEncore: "Cette information n'est pas encore disponible dans Jules.",
  aucun: "Rien à signaler pour le moment.",
};

const reponse = (statut: ReponseAssistant["statut"], texte: string, lignes: string[] = [], lien: LienReponse | null = null, max = MAX_LIGNES): ReponseAssistant =>
  ({ statut, texte, lignes: lignes.slice(0, max), lien });
// Question non comprise : UN seul exemple (le premier de la liste du rôle), pas toute la liste ; la liste complète reste pour « Que sais-tu faire ? ».
const reponseAide = (statut: "ok" | "inconnue", texte: string, c: ContexteAssistant) =>
  reponse(statut, texte, statut === "inconnue" ? suggestionsPour(c.moi.profil, c.vue).slice(0, 1) : exemplesAide(c.moi.profil, c.vue), null, MAX_LIGNES_AIDE);

/** Réponse d'une fiche : texte fixe, aucune lecture ; le lien est contrôlé contre le menu réel de la personne. */
function repondreFiche(c: ContexteAssistant, f: Fiche): ReponseAssistant {
  const x = f.contenu(c.moi.profil, c.vue);
  return reponse("ok", x.texte, x.lignes ?? [], lienAutorise(x.lien, c.moi.profil, c.vue));
}
const neutre = () => reponse("refuse", MESSAGES.neutre);
/** L3 : « Y aller avec moi » vers la fiche ou l'offre ; l'adresse est construite par le serveur à partir d'identifiants du périmètre de la personne. */
const ALLER = "Y aller avec moi";
const complet = (x: { prenom: string; nom: string }) => `${x.prenom} ${x.nom}`;

/**
 * L6 (D-472) : formulaires préremplis (N1). Jules prépare l'adresse de l'écran avec des valeurs de départ ; rien n'est enregistré, l'écran et le serveur revalident tout.
 * Absence : vue Collaborateur seulement (comme l'écran), dates trouvées dans la phrase. Offre : RH en vue RH, poste de la liste des postes de référence.
 * Rien de reconnu : null, la question suit le chemin habituel (explication).
 */
async function repondrePrefill(c: ContexteAssistant, texte: string): Promise<{ code: string; r: ReponseAssistant } | null> {
  // D-660 : « J'ai recruté X, je veux l'intégrer (sur l'offre Y) » parle d'une intégration, pas de l'ouverture d'une offre
  if (veutIntegrer(texte)) return null;
  if (c.vue === "collaborateur" && veutPoserUneAbsence(texte)) {
    const d = datesDansLaPhrase(texte, c.dateRef ?? new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" }));
    if (!d) return null;
    const periode = d.debut === d.fin ? `le ${dateFr(d.debut)}` : `du ${dateFr(d.debut)} au ${dateFr(d.fin)}`;
    return { code: "PREFILL_ABSENCE", r: reponse("ok", `Je t'ouvre le formulaire de demande d'absence avec les dates ${periode} déjà remplies. Choisis le type d'absence, relis, puis envoie : rien n'est envoyé tant que tu n'as pas validé.`, [], { href: adresseAbsence(d), libelle: ALLER }) };
  }
  if (c.vue === "rh" && c.moi.profil === "RH_ADMIN" && c.sources.recrutement?.postes) {
    const postes = await c.sources.recrutement.postes().catch(() => null);
    const poste = postes ? posteDemande(texte, postes) : null;
    if (!poste) return null;
    return { code: "PREFILL_OFFRE", r: reponse("ok", `Je t'ouvre le formulaire d'une nouvelle offre préremplie à partir du poste « ${poste} » : service, niveau, compétences, description et questions. Relis et modifie ce qui change : rien n'est enregistré tant que tu n'as pas cliqué.`, [], { href: adresseOffre(poste), libelle: ALLER }) };
  }
  return null;
}

/**
 * L3 (D-467) : questions sur UNE offre ou UNE personne du périmètre (« Où en est Marie Dupont ? », « Conseille-moi sur l'offre Chef de projet »).
 * Rôle et vue sont contrôlés AVANT toute lecture ; les offres viennent des services (droit par offre) ; le texte tapé ne fait que choisir parmi elles.
 * Retourne null quand rien n'est désigné : la question suit alors le chemin habituel (fiches, intentions). Jamais de décision, de refus ni de note.
 */
async function repondreRecrutementCible(c: ContexteAssistant, texte: string, derniereChance = false): Promise<{ code: string; r: ReponseAssistant } | null> {
  const S = c.sources.recrutement;
  // derniereChance (D-660) : la question n'a été comprise par aucun sujet (ex. réponse libre « elsa payan juriste contrat » à une précision) : on cherche une cible
  if (!S || !estAutorisee({ droits: RH_MANAGER }, c.moi.profil, c.vue) || !(derniereChance || declencheRecrutement(texte))) return null;
  const offres = await S.offres().catch(() => null);
  if (!offres) return null;
  const cible = choisirCible(texte, offres);
  if (!cible) {
    // D-660 : informations manquantes : Jules demande de quelle offre ou de quel candidat il s'agit, avec des boutons
    const sans = derniereChance ? null : parleSansNommer(texte);
    if (sans && offres.length > 0) {
      const texteDemande = sans === "offre" ? "De quelle offre parles-tu ? Choisis-la ci-dessous ou écris son intitulé ou son numéro (OFF-2026-0001)." : "De quel candidat parles-tu ? Écris son prénom et son nom, ou son numéro (CAN-2026-0001), ou choisis d'abord l'offre ci-dessous.";
      return { code: "REC_MANQUE", r: { ...reponse("ok", texteDemande), choix: choixOffres(offres) } };
    }
    return null;
  }
  if (cible.genre === "ambigu") return { code: "REC_AMBIGU", r: { ...reponse("ok", "Je veux être sûr de te répondre sur la bonne cible. Choisis :", cible.lignes), choix: cible.choix } };
  if (cible.genre === "candidat" && veutIntegrer(texte)) {
    // D-660 : intégration d'un candidat recruté : la marche à suivre (fiches J-REC-11, 14 et 33), avec la fiche du candidat comme point d'entrée
    const f = TOUTES_FICHES.find((x) => x.code === "J-REC-14");
    const base = f ? f.contenu(c.moi.profil, c.vue).texte : "";
    const etape = cible.carte.colonne === "Offre envoyée" ? "Elle est à l'étape « Offre envoyée » : tu peux la passer en « Intégré » (service RH, avec la date d'arrivée)." : cible.carte.colonne === "Intégré" ? "Elle est déjà « Intégrée » : il reste à créer le collaborateur depuis la fiche d'onboarding." : `Elle est à l'étape « ${cible.carte.colonne} » : « Intégré » ne se fait que depuis « Offre envoyée », avec la date d'arrivée.`;
    return { code: "REC_INTEGRER", r: reponse("ok", `Pour intégrer ${complet(cible.carte)} (offre « ${cible.offre.intitule} ») : ${etape}`, [base], { href: hrefCandidat(cible.offre, cible.carte), libelle: ALLER }) };
  }
  if (cible.genre === "candidat") {
    const f = await S.fiche(cible.carte.id).catch(() => null);
    const x = reponseCandidat(cible.carte, cible.offre, f, c.vue === "rh");
    // L7 (D-473) : actions proposées, exécutées seulement après « Confirmer » par l'action serveur de l'écran (droits relus). Planifier : service RH en vue RH.
    const demande = c.vue === "rh" && c.moi.profil === "RH_ADMIN" ? entretienDansLaPhrase(texte, c.dateRef ?? new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" })) : null;
    const action = (demande && actionPlanification(cible.carte, cible.offre, demande)) || actionPreselection(cible.carte, cible.offre);
    return { code: "REC_CANDIDAT", r: { ...reponse("ok", x.texte, x.lignes, { href: hrefCandidat(cible.offre, cible.carte), libelle: ALLER }), ...(action ? { actions: [action] } : {}) } };
  }
  const lien = { href: hrefOffre(cible.offre), libelle: ALLER };
  if (veutUneRecommandation(texte)) {
    const x = recommandations(cible.offre);
    return { code: "REC_RECO", r: reponse("ok", x.texte, x.lignes, lien) };
  }
  const x = reponseOffre(cible.offre);
  return { code: "REC_OFFRE", r: reponse("ok", x.texte, x.lignes, lien) };
}

async function noter(c: ContexteAssistant, code: string, statut: ReponseAssistant["statut"]) {
  try {
    await c.journal.noter({ code, role: c.moi.profil, vue: c.vue, resultat: statut });
  } catch {
    /* le journal ne doit jamais bloquer ni révéler la réponse */
  }
}

function liste(libelle: string, lignes: string[], lien: LienReponse, vide = MESSAGES.aucun): ReponseAssistant {
  if (lignes.length === 0) return reponse("ok", vide, [], lien);
  const plus = lignes.length > MAX_LIGNES ? ` (${MAX_LIGNES} affichés)` : "";
  return reponse("ok", `${libelle} : ${lignes.length}${plus}.`, lignes, lien);
}

/** Écarte la personne elle-même des listes de la ligne hiérarchique (jamais de donnée de potentiel sur soi). */
const sansMoi = (c: ContexteAssistant, l: LigneListe[]) => l.filter((x) => x.personneId !== c.moi.id).map((x) => x.libelle);

async function repondre(c: ContexteAssistant, i: Intention, texte: string): Promise<ReponseAssistant> {
  const S = c.sources;
  switch (i.code) {
    case "AIDE":
      return reponseAide("ok", MESSAGES.aide, c);
    case "CONGES_SOLDE": {
      const s = await S.soldes();
      if (!s) return neutre();
      const t = typeDeSolde(texte);
      const parts: string[] = [];
      if (s.cp !== null && t !== "RTT") parts.push(`${soldeTexte(s.cp)} de congés payés`);
      if (s.rtt !== null && t !== "CP") parts.push(`${soldeTexte(s.rtt)} de RTT`);
      const lien = c.vue === "collaborateur" ? { href: "/absences", libelle: "Voir mes absences" } : null;
      return parts.length ? reponse("ok", `Il te reste ${parts.join(" et ")}.`, [], lien) : reponse("ok", "Ton contrat n'a pas de solde de congés à afficher.", [], lien);
    }
    case "RECRUTEMENTS_EN_COURS": {
      const o = await S.offresEnCours();
      if (!o) return neutre();
      return liste("Offres en cours", o.map((x) => (x.candidatures === null ? x.intitule : `${x.intitule} (${x.candidatures} candidature${x.candidatures > 1 ? "s" : ""})`)), { href: "/recrutement", libelle: "Ouvrir le recrutement" });
    }
    case "RECRUTEMENT_A_FAIRE": {
      if (!S.resteAFaireRecrutement) return reponse("ok", MESSAGES.pasEncore);
      const l = await S.resteAFaireRecrutement();
      if (!l) return neutre();
      // D-270 : « Y aller » vers l'accueil du recrutement (RH en vue RH comme manager en vue manager) ; lignes : nombres et intitulés d'offre, jamais de nom
      const lien = { href: "/recrutement", libelle: "Ouvrir le recrutement" };
      if (l.length === 0) return reponse("ok", "Rien à faire en recrutement pour le moment : tout est à jour.", [], lien);
      const plus = l.length > MAX_A_FAIRE ? ` (${MAX_A_FAIRE} affichées)` : "";
      return reponse("ok", `À faire en recrutement : ${l.length}${plus}.`, l.map((x) => x.texte), lien, MAX_A_FAIRE);
    }
    case "PROBLEMES": {
      // D-340 (J1) : lignes de blocage de la carte « À faire maintenant » ; 5 au plus, jamais conservées ; « Y aller » vers le premier problème
      if (!S.problemes) return reponse("ok", MESSAGES.pasEncore);
      const p = await S.problemes();
      if (!p) return neutre();
      if (p.length === 0) return reponse("ok", "Aucun problème repéré : tout est en ordre de ton côté.");
      const plus = p.length > MAX_A_FAIRE ? ` (${MAX_A_FAIRE} affichés)` : "";
      const n = p.length > 1 ? `${p.length} points à régler` : "1 point à régler";
      return reponse("ok", `J'ai repéré ${n}${plus}. Commence par le premier :`, p.map((x) => x.texte), { href: p[0].href, libelle: p[0].libelle }, MAX_A_FAIRE);
    }
    case "ABSENCES_A_VALIDER": {
      // D-342 (J4) : 5 demandes au plus ; « Valider » proposé pour les cas simples, exécuté seulement après « Confirmer » dans le tiroir
      if (!S.absencesAValider) return reponse("ok", MESSAGES.pasEncore);
      const l = await S.absencesAValider();
      if (!l) return neutre();
      const lien = { href: "/absences/a-valider", libelle: "Ouvrir les demandes à valider" };
      if (l.length === 0) return reponse("ok", "Aucune demande d'absence à valider : tout est à jour.", [], lien);
      const vues = l.slice(0, MAX_A_FAIRE);
      const plus = l.length > MAX_A_FAIRE ? ` (${MAX_A_FAIRE} affichées)` : "";
      const actions = vues.filter((x) => x.confirmable).map((x) => ({ type: "valider-absence" as const, id: x.id, libelle: "Valider", recap: x.texte }));
      const ecran = vues.filter((x) => !x.confirmable).map((x) => x.texte);
      const note = ecran.length ? (actions.length ? " Celles-ci se traitent à l'écran (solde, télétravail, réserve ou arrêt) :" : " Elles se traitent à l'écran :") : "";
      return { ...reponse("ok", `Demandes à valider : ${l.length}${plus}.${note}`, ecran, lien, MAX_A_FAIRE), ...(actions.length ? { actions } : {}) };
    }
    case "OFFRES_DIAGNOSTIC": {
      // L3 : retards et goulots des offres du périmètre (seuils RG-REC-116) ; une ligne par offre, jamais de nom de candidat
      if (!S.recrutement) return reponse("ok", MESSAGES.pasEncore);
      const o = await S.recrutement.offres();
      if (!o) return neutre();
      const x = diagnosticOffres(o);
      return reponse("ok", x.texte, x.lignes, { href: "/recrutement", libelle: "Y aller avec moi" }, MAX_A_FAIRE);
    }
    case "ONBOARDING_A_FAIRE": {
      // Plan Jules expert L4/L7 : 5 onboardings au plus ; « Cocher » proposé pour la tâche arrivée à échéance, exécuté seulement après « Confirmer » (action de l'écran)
      if (!S.onboardingsARelever) return reponse("ok", MESSAGES.pasEncore);
      const l = await S.onboardingsARelever();
      if (!l) return neutre();
      const lien = { href: "/onboarding", libelle: "Ouvrir l'onboarding" };
      if (l.length === 0) return reponse("ok", "Rien à faire en onboarding pour le moment : tout est à jour.", [], lien);
      const vues = l.slice(0, MAX_A_FAIRE);
      const plus = l.length > MAX_A_FAIRE ? ` (${MAX_A_FAIRE} affichés)` : "";
      const actions = vues.filter((x) => x.tache).map((x) => ({ type: "cocher-tache-onboarding" as const, id: `${x.id}|${x.tache!.numero}`, libelle: "Cocher", recap: `${x.texte.split(" : ")[0]} : marquer « ${x.tache!.libelle} » comme faite` }));
      const ecran = vues.filter((x) => !x.tache).map((x) => x.texte);
      const note = ecran.length ? (actions.length ? " Celles-ci se traitent à l'écran :" : " Elles se traitent à l'écran :") : "";
      return { ...reponse("ok", `Onboardings à suivre : ${l.length}${plus}.${note}`, ecran, lien, MAX_A_FAIRE), ...(actions.length ? { actions } : {}) };
    }
    case "ARRIVEES_MOIS": {
      // L4 : dossiers dont l'arrivée tombe dans le mois en cours (RH en vue RH, relu par le service d'onboarding)
      if (!S.arriveesDuMois) return reponse("ok", MESSAGES.pasEncore);
      const l = await S.arriveesDuMois();
      if (!l) return neutre();
      const lien = { href: "/onboarding", libelle: "Ouvrir l'onboarding" };
      if (l.length === 0) return reponse("ok", "Aucune arrivée prévue ce mois-ci.", [], lien);
      const plus = l.length > MAX_A_FAIRE ? ` (${MAX_A_FAIRE} affichées)` : "";
      return reponse("ok", `Arrivées ce mois-ci : ${l.length}${plus}.`, l.map((x) => x.texte), lien, MAX_A_FAIRE);
    }
    case "DELAI_EMBAUCHE": {
      // L4 : même chiffre que la carte Recrutement du tableau de bord RH (publication → intégré, RG-REC-36), jamais par offre ni par personne
      if (!S.delaiEmbauche) return reponse("ok", MESSAGES.pasEncore);
      const d = await S.delaiEmbauche();
      if (!d) return neutre();
      const lien = { href: "/people-analytics?onglet=recrutement", libelle: "Ouvrir People analytics" };
      if (d.jours === null) return reponse("ok", "Pas encore assez d'offres pourvues pour calculer un délai d'embauche moyen.", [], lien);
      return reponse("ok", `Le délai d'embauche moyen est de ${String(d.jours).replace(".", ",")} jours, de la publication de l'offre à l'intégration, sur ${d.offres} offre${d.offres > 1 ? "s" : ""} pourvue${d.offres > 1 ? "s" : ""}.`, [], lien);
    }
    case "CANDIDATS_ATTENTE_ENTRETIEN": {
      const k = await S.candidatsEnAttenteEntretien();
      if (!k) return neutre();
      return liste("Candidats présélectionnés sans entretien planifié", k.map((x) => `${x.nom} — ${x.offre}`), { href: "/recrutement", libelle: "Ouvrir le recrutement" });
    }
    case "ENTRETIENS_A_REALISER":
    case "OBJECTIFS_EN_RETARD":
    case "TALENTS_FORT_POTENTIEL":
    case "CAMPAGNES_INCOMPLETES": {
      const m = S.moduleC;
      if (!m) return reponse("ok", MESSAGES.pasEncore);
      const soi = i.code === "OBJECTIFS_EN_RETARD" && c.vue === "collaborateur";
      // vue Collaborateur : uniquement SES objectifs ; une autre personne désignée (nom, équipe, numéro) : réponse neutre
      if (soi && designeUneAutrePersonne(texte)) return neutre();
      const appel = {
        ENTRETIENS_A_REALISER: () => m.entretiensARealiser(), OBJECTIFS_EN_RETARD: () => m.objectifsEnRetard(),
        TALENTS_FORT_POTENTIEL: () => m.talentsFortPotentiel(), CAMPAGNES_INCOMPLETES: () => m.campagnesIncompletes(),
      }[i.code];
      const l = await appel();
      if (!l) return neutre();
      const titres: Record<string, string> = {
        ENTRETIENS_A_REALISER: "Collaborateurs avec un entretien à réaliser", OBJECTIFS_EN_RETARD: soi ? "Tes objectifs en retard" : "Objectifs en retard",
        TALENTS_FORT_POTENTIEL: "Talents à fort potentiel", CAMPAGNES_INCOMPLETES: "Managers avec une campagne incomplète",
      };
      const ongletEquipe = c.vue === "manager" ? "equipe" : "campagnes";
      const liens: Record<string, LienReponse> = {
        ENTRETIENS_A_REALISER: { href: "/entretiens?onglet=a_realiser", libelle: "Ouvrir « Mes évaluations à conduire »" },
        OBJECTIFS_EN_RETARD: soi ? { href: "/entretiens", libelle: "Ouvrir « Mes entretiens »" } : { href: `/entretiens?onglet=${ongletEquipe}`, libelle: c.vue === "manager" ? "Ouvrir « Mon équipe »" : "Ouvrir « Campagnes »" },
        TALENTS_FORT_POTENTIEL: { href: "/entretiens?onglet=talents", libelle: "Ouvrir « Talents »" },
        CAMPAGNES_INCOMPLETES: { href: "/entretiens", libelle: "Ouvrir « Campagnes »" },
      };
      // la personne elle-même est retirée des listes de la ligne ; ses propres objectifs (vue Collaborateur) restent
      return liste(titres[i.code], soi ? l.map((x) => x.libelle) : sansMoi(c, l), liens[i.code]);
    }
  }
}

/** Lecture d'identité : la personne connectée seulement ; une panne ou une donnée absente donne la réponse neutre. */
async function repondreIdentite(c: ContexteAssistant, s: SujetIdentite): Promise<ReponseAssistant> {
  try {
    const x = await s.repondre(c);
    return x ? reponse("ok", x.texte, [], x.lien) : neutre();
  } catch {
    return neutre();
  }
}

/** Résultat interne : la réponse, et ce que le serveur autorise le navigateur à garder (rien par défaut). */
interface Traite { r: ReponseAssistant; memoire: MemoireReponse | null; chemin?: CodeChemin }
const sansMemoire = (r: ReponseAssistant): Traite => ({ r, memoire: null });
/** Mémorisable seulement si la réponse est « ok » ET que la question est dans la liste fermée des mémorisables et non sensible. */
const avecMemoire = (r: ReponseAssistant, code: string, question: string, donnees: boolean): Traite =>
  ({ r, memoire: r.statut === "ok" ? { code, question, donnees } : null });
const memoireIntention = (r: ReponseAssistant, i: Intention): Traite => {
  const m = MEMORISABLES[i.code];
  return m ? avecMemoire(r, i.code, i.exemple, m.donnees) : sansMemoire(r);
};
/** « Y aller » seulement si la réponse est bonne ET que la fiche a donné un lien autorisé par le menu réel (la matrice des droits décide). */
const cheminDe = (r: ReponseAssistant, f: Fiche): { chemin?: CodeChemin } => (r.statut === "ok" && r.lien && f.chemin ? { chemin: f.chemin } : {});
const memoireFiche = (r: ReponseAssistant, f: Fiche): Traite => ({ ...(f.sensible ? sansMemoire(r) : avecMemoire(r, f.code, f.exemple, false)), ...cheminDe(r, f) });

async function traiter(c: ContexteAssistant, texte: unknown): Promise<Traite> {
  // 1. texte valide (le texte n'est lu que pour choisir une intention)
  if (typeof texte !== "string" || texte.trim() === "" || texte.length > LONGUEUR_MAX) {
    const r = reponseAide("inconnue", MESSAGES.inconnue, c);
    await noter(c, "TEXTE_INVALIDE", r.statut);
    return sansMemoire(r);
  }
  // 2. limite de débit, avant toute lecture
  if (!(await c.limiteur.consommer(`assistant:${c.moi.id}`, LIMITE_PAR_MINUTE))) {
    const r = reponse("limite", MESSAGES.limite);
    await noter(c, "LIMITE", r.statut);
    return sansMemoire(r);
  }
  // 3. sujets jamais traités (salaire, naissance, maladie, motif…) : refus neutre
  if (contientSujetInterdit(texte)) {
    const r = neutre();
    await noter(c, "SUJET_INTERDIT", r.statut);
    return sansMemoire(r);
  }
  // 3 bis. code d'erreur collé (D-344) : message officiel de l'écran + étapes de résolution, pour tous les rôles ; code inconnu : réponse d'aide
  const codeErreur = codeDans(texte);
  if (codeErreur) {
    const f = ficheErreur(codeErreur);
    const r = f ? reponse("ok", f.texte, f.lignes) : reponseAide("inconnue", "Je ne connais pas ce code. Décris-moi ce qui s'affiche à l'écran, avec tes mots.", c);
    await noter(c, "CODE_ERREUR", r.statut);
    return sansMemoire(r);
  }
  // 3 ter bis. L6 : formulaire prérempli (absence avec ses dates, nouvelle offre depuis un poste)
  try {
    const p = await repondrePrefill(c, texte);
    if (p) {
      await noter(c, p.code, p.r.statut);
      return sansMemoire(p.r);
    }
  } catch {
    /* sans effet : la question suit le chemin habituel */
  }
  // 3 ter. L3 : une offre ou une personne du périmètre est désignée (aucune lecture avant le contrôle de rôle et de vue)
  try {
    const cible = await repondreRecrutementCible(c, texte);
    if (cible) {
      await noter(c, cible.code, cible.r.statut);
      return sansMemoire(cible.r);
    }
  } catch {
    /* une panne de lecture ne bloque jamais Jules : la question suit le chemin habituel */
  }
  // 4. compréhension : petites phrases, fiches, intentions, identité (aucune lecture à ce stade)
  let choix = comprendre(texte, c.moi.profil, c.vue);
  if (!choix) {
    // D-660 : rien compris : peut-être la réponse libre à une précision (nom, intitulé, numéro) ; sinon l'aide habituelle
    try {
      const derniere = await repondreRecrutementCible(c, texte, true);
      if (derniere) { await noter(c, derniere.code, derniere.r.statut); return sansMemoire(derniere.r); }
    } catch { /* sans effet */ }
    // D-660 : dernier recours, la recherche par contenu (mots rares) ; une fiche nette ou une précision
    choix = parContenu(texte, c.moi.profil, c.vue);
  }
  if (!choix) {
    const r = reponseAide("inconnue", MESSAGES.inconnue, c);
    await noter(c, "INCONNUE", r.statut);
    return sansMemoire(r);
  }
  // petites phrases : texte fixe, variante choisie à partir du texte (déterministe), valable pour tous les rôles et toutes les vues
  if (choix.type === "conversation") {
    const r = reponse("ok", varianteDe(choix.phrase, texte));
    await noter(c, choix.phrase.code, r.statut);
    return sansMemoire(r);
  }
  // deux sujets proches : une question de précision à deux choix, écrite en une phrase (seuls les sujets ouverts à cette personne sont proposés)
  if (choix.type === "precision") {
    const [a, b] = choix.choix;
    const r: ReponseAssistant = { ...reponse("ok", `Je veux être sûr de bien te répondre : tu parles de « ${a.exemple} » ou de « ${b.exemple} » ?`), choix: [a, b].map((x) => ({ libelle: x.exemple, question: x.exemple })) };
    await noter(c, "PRECISION", r.statut);
    return sansMemoire(r);
  }
  // identité : lue côté serveur pour la personne connectée et sa vue ; une autre personne désignée, ou un hors-rôle : la même réponse neutre
  if (choix.type === "identite") {
    const s = choix.sujet;
    if (choix.tiers || !estAutorisee(s, c.moi.profil, c.vue)) {
      const r = neutre();
      await noter(c, "J-ID", r.statut);
      return sansMemoire(r);
    }
    const r = await repondreIdentite(c, s);
    await noter(c, s.code, r.statut);
    return { ...(s.sensible ? sansMemoire(r) : avecMemoire(r, s.code, s.exemple, true)), ...(r.statut === "ok" && r.lien && s.chemin ? { chemin: s.chemin } : {}) };
  }
  // 5. rôle + vue AVANT toute réponse. Une fiche n'a aucune lecture : hors rôle ou hors vue, même réponse neutre que pour une donnée.
  if (choix.type === "fiche") {
    const f = choix.fiche;
    const ok = estAutorisee(f, c.moi.profil, c.vue);
    const r = ok ? repondreFiche(c, f) : neutre();
    await noter(c, f.code, r.statut);
    return ok ? memoireFiche(r, f) : sansMemoire(r);
  }
  const i = choix.intention;
  // puis question « sur soi », AVANT toute lecture
  if (!estAutorisee(i, c.moi.profil, c.vue) || (i.surSoi && !estQuestionSurSoi(texte))) {
    const r = neutre();
    await noter(c, i.code, r.statut);
    return sansMemoire(r);
  }
  // 6. un service existant calcule la réponse avec le périmètre de la personne
  let r: ReponseAssistant;
  try {
    r = await repondre(c, i, texte);
  } catch {
    r = neutre();
  }
  await noter(c, i.code, r.statut);
  // D-270 : « Y aller » vers l'écran de l'étape, seulement si la réponse est « ok » avec lien
  const CHEMINS: Partial<Record<CodeIntention, CodeChemin>> = { RECRUTEMENT_A_FAIRE: "recrutement", ABSENCES_A_VALIDER: "valider", ONBOARDING_A_FAIRE: "onboarding", ARRIVEES_MOIS: "onboarding" };
  const chemin = CHEMINS[i.code];
  return { ...memoireIntention(r, i), ...(chemin && r.statut === "ok" && r.lien ? { chemin } : {}) };
}

/** Point d'entrée. Ne lève jamais d'erreur vers l'appelant : une panne d'un service donne la réponse neutre. */
export async function poserQuestion(c: ContexteAssistant, texte: unknown): Promise<ReponseAssistant> {
  return (await traiter(c, texte)).r;
}

/** Même chemin et mêmes contrôles que `poserQuestion`, plus l'autorisation de mémoriser décidée par le serveur (D-101, contrôle 1). */
export async function poserQuestionTiroir(c: ContexteAssistant, texte: unknown): Promise<ReponseTiroir> {
  const { r, memoire, chemin } = await traiter(c, texte);
  return { ...r, memoire, ...(chemin ? { chemin, relance: RELANCE } : {}) };
}

/** Longueur maximale d'un code reçu : un code de la liste fermée est court ; au-delà, c'est autre chose. */
const LONGUEUR_CODE_MAX = 40;

/**
 * Rejeu d'une question RÉCENTE par son code (D-101, contrôle 6). C'est un NOUVEAU point d'entrée : il reprend tous les contrôles.
 *  - le code est comparé, mot pour mot, à la liste fermée des questions mémorisables de CE rôle et de CETTE vue (relus côté serveur) ;
 *  - code inconnu, hors rôle, hors vue, sensible, ou avec quoi que ce soit en plus (identifiant de personne…) : la même réponse neutre ;
 *  - la limite de débit et le journal sont ceux de la question tapée ; le journal reçoit un code connu, jamais la valeur reçue.
 * La question « sur soi » est vraie par construction : aucun identifiant n'est lu dans la requête.
 */
export async function rejouerParCode(c: ContexteAssistant, code: unknown): Promise<ReponseTiroir> {
  const refus = async (journal: string): Promise<ReponseTiroir> => {
    const r = neutre();
    await noter(c, journal, r.statut);
    return { ...r, memoire: null };
  };
  if (typeof code !== "string" || code.length === 0 || code.length > LONGUEUR_CODE_MAX) return refus("CODE_INCONNU");
  if (!(await c.limiteur.consommer(`assistant:${c.moi.id}`, LIMITE_PAR_MINUTE))) {
    const r = reponse("limite", MESSAGES.limite);
    await noter(c, "LIMITE", r.statut);
    return { ...r, memoire: null };
  }
  const f = TOUTES_FICHES.find((x) => x.code === code);
  if (f) {
    if (f.sensible || !estAutorisee(f, c.moi.profil, c.vue)) return refus("CODE_INCONNU");
    const r = repondreFiche(c, f);
    await noter(c, f.code, r.statut);
    const m = memoireFiche(r, f);
    return { ...r, memoire: m.memoire, ...(m.chemin ? { chemin: m.chemin, relance: RELANCE } : {}) };
  }
  const id = SUJETS_IDENTITE.find((x) => x.code === code);
  if (id) {
    if (id.sensible || !estAutorisee(id, c.moi.profil, c.vue)) return refus("CODE_INCONNU");
    const r = await repondreIdentite(c, id);
    await noter(c, id.code, r.statut);
    return { ...r, memoire: avecMemoire(r, id.code, id.exemple, true).memoire, ...(r.statut === "ok" && r.lien && id.chemin ? { chemin: id.chemin, relance: RELANCE } : {}) };
  }
  const i = INTENTIONS.find((x) => x.code === code);
  if (i && MEMORISABLES[i.code] && estAutorisee(i, c.moi.profil, c.vue)) {
    let r: ReponseAssistant;
    try {
      r = i.code === "AIDE" ? reponseAide("ok", MESSAGES.aide, c) : await repondre(c, i, "");
    } catch {
      r = neutre();
    }
    await noter(c, i.code, r.statut);
    return { ...r, memoire: memoireIntention(r, i).memoire };
  }
  return refus("CODE_INCONNU");
}

/**
 * Restauration du fil (ANO-QA-05) : pour des codes de fiches valides, non sensibles et ouvertes à CE rôle et CETTE vue, renvoie le texte FIXE actuel de la fiche
 * (sans lien). Tout autre code est ignoré en silence. Un seul jeton de limite ; journal : un code connu, jamais la liste reçue.
 */
export async function textesDeFiches(c: ContexteAssistant, codes: unknown): Promise<{ code: string; texte: string; lignes: string[] }[]> {
  if (!Array.isArray(codes) || codes.length === 0 || codes.length > 20 || !codes.every((x) => typeof x === "string" && x.length <= LONGUEUR_CODE_MAX)) return [];
  if (!(await c.limiteur.consommer(`assistant:${c.moi.id}`, LIMITE_PAR_MINUTE))) return [];
  const sortie: { code: string; texte: string; lignes: string[] }[] = [];
  for (const code of new Set(codes as string[])) {
    const f = TOUTES_FICHES.find((x) => x.code === code);
    if (!f || f.sensible || !estAutorisee(f, c.moi.profil, c.vue)) continue;
    const r = repondreFiche(c, f);
    sortie.push({ code, texte: r.texte, lignes: r.lignes });
  }
  await noter(c, "FIL_RESTAURE", "ok");
  return sortie;
}

/**
 * Chemins « Y aller » permis à CETTE personne (rôle et vue du serveur) : ceux dont la fiche lui est ouverte ET lui donne un lien du menu réel.
 * Un repère d'adresse d'un autre rôle ne produit ni halo ni bandeau (ANO-QA-03, CT-AST-26). Liste fermée, aucun droit de plus.
 */
export function cheminsAutorises(profil: ProfilAssistant, vue: VueAssistant): CodeChemin[] {
  const deFiches = TOUTES_FICHES.filter((f) => f.chemin && estAutorisee(f, profil, vue) && lienAutorise(f.contenu(profil, vue).lien, profil, vue)).map((f) => f.chemin!);
  const deIdentite = SUJETS_IDENTITE.filter((x) => x.chemin && estAutorisee(x, profil, vue)).map((x) => x.chemin!);
  return [...new Set([...deFiches, ...deIdentite])];
}

/** Questions que le navigateur peut garder pour CETTE personne (rôle et vue) : liste fermée envoyée à l'interface, code et question du serveur. */
export function catalogueMemorisable(profil: ProfilAssistant, vue: VueAssistant): { code: string; question: string }[] {
  return [
    ...INTENTIONS.filter((i) => MEMORISABLES[i.code] && estAutorisee(i, profil, vue)).map((i) => ({ code: i.code as string, question: i.exemple })),
    ...TOUTES_FICHES.filter((f) => !f.sensible && estAutorisee(f, profil, vue)).map((f) => ({ code: f.code, question: f.exemple })),
    ...SUJETS_IDENTITE.filter((x) => !x.sensible && estAutorisee(x, profil, vue)).map((x) => ({ code: x.code, question: x.exemple })),
  ];
}

export const CODES_INTENTIONS: CodeIntention[] = INTENTIONS.map((i) => i.code);
