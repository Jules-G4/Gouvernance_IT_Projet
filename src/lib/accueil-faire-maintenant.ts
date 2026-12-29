/**
 * Carte « À faire maintenant » de l'accueil (D-091, docs/produit/a-faire-maintenant.md) : règles d'ordre et de plafond.
 * Fonctions pures, sans lecture ni écriture : le serveur leur donne des nombres et des textes déjà calculés par les services existants.
 *
 * Règles (RG-GTA-137, 139, accueil v2 D-102) :
 * - deux groupes : « À faire » (les actions) et « En cours » (les informations), 5 lignes au plus PAR GROUPE, une phrase et un seul bouton par ligne ;
 * - dans un groupe : l'ordre du tableau de la spécification de la spécification (champ « ordre ») ;
 *   à ordre égal, l'ordre de réception (les rappels arrivent déjà « plus récent d'abord ») ;
 * - aucun score, aucun état mémorisé : tout est recalculé à chaque affichage ;
 * - une source en panne n'efface pas les autres ; si rien d'autre ne s'affiche, on le dit (« panne »), jamais un faux « Tout est à jour ».
 *
 * D-141 (retours du 01/12/2026, RG-GTA-150 à 153) : seules les tâches DU RÔLE (RH : profil à corriger, absences à arbitrer, candidatures,
 * entretiens de recrutement à venir, onboardings à clôturer ; plus de ligne « rejets du dernier import », plus d'entretiens annuels) ;
 * une tâche peut être cochée « C'est fait » et reste masquée jusqu'à du nouveau (`appliquerMasques`).
 */
import { FAIRE, TDB } from "@/lib/libelles";
import { JULES_DEMANDE_RH } from "@/lib/libelles-jules";
import { urlSuivi } from "@/lib/liens";
import { adresseAvecRepere } from "@/lib/assistant/accompagnement";
import { texteRappel } from "@/lib/absences/rappels";
import { relanceManagerDue } from "@/lib/absences/regles";
import type { RappelCollab } from "@/lib/absences/services";

/** Plafond par groupe (« À faire », « En cours »), accueil v2 (D-102, RG-GTA-137). */
export const MAX_LIGNES_FAIRE = 5;

export interface LigneFaire {
  /** Identifiant stable de la ligne (pour la clé d'affichage et les tests). */
  id: string;
  /** Rang dans le tableau de la spécification (1 = première). */
  ordre: number;
  /** Information à lire : passe après toute action. */
  information?: boolean;
  /** D-380 : information pour la cloche seulement, jamais dans « Mes tâches » (une tâche = une action attendue). */
  notifSeulement?: boolean;
  /** Retard : accent « attention » (icône et mot, jamais la couleur seule). */
  attention?: boolean;
  texte: string;
  lien: { href: string; libelle: string };
  /** Nombre déjà calculé que la ligne annonce (demandes, entretiens, lignes d'import) : sert à la phrase de Jules, rien d'autre. */
  nombre?: number;
}

export type SourceFaire = { statut: "ok"; lignes: LigneFaire[] } | { statut: "panne" };
export type CarteFaire = { etat: "lignes"; lignes: LigneFaire[]; /** D-141 : tâches cochées « C'est fait » et encore masquées. */ masquees?: number; /** Actions (« À faire ») au-delà du plafond, annoncées avec un lien (ANO-CF-03). */ autres?: number; /** Informations (« En cours ») au-delà du plafond. */ autresEnCours?: number; /** D-358 : toutes les tâches sont affichées (lien « Réduire »). */ toutAffiche?: true; /** Une source n'a pas pu être lue (ANO-QA-01) : jamais « Tout est à jour », même s'il ne reste que des informations. */ panne?: true } | { etat: "a_jour"; masquees?: number } | { etat: "panne" };

export const sourceOk = (lignes: (LigneFaire | null)[] = []): SourceFaire => ({ statut: "ok", lignes: lignes.filter((l): l is LigneFaire => l !== null) });
export const sourcePanne: SourceFaire = { statut: "panne" };

/** Ordre figé : actions, puis informations ; dans un groupe, ordre du tableau (RG-GTA-141 inchangé) ; tri stable (l'ordre de réception départage). */
export function ordonner(lignes: LigneFaire[]): LigneFaire[] {
  return lignes
    .map((l, i) => ({ l, i }))
    .sort((a, b) => Number(!!a.l.information) - Number(!!b.l.information) || a.l.ordre - b.l.ordre || a.i - b.i)
    .map((x) => x.l);
}

/** D-358 : `tout` (adresse ?tout=1) montre toutes les tâches au lieu des 5 premières par groupe : « et n autres » devient un lien. */
export function composerCarte(sources: SourceFaire[], masques: readonly MasqueTache[] = [], aujourdhui?: string, tout = false): CarteFaire {
  const toutes = ordonner(sources.flatMap((s) => (s.statut === "ok" ? s.lignes : [])));
  const { visibles: lignes, masquees } = appliquerMasques(toutes, masques, aujourdhui);
  const m = masquees ? { masquees } : {};
  const actions = lignes.filter((l) => !l.information);
  const infos = lignes.filter((l) => l.information);
  if (lignes.length > 0) {
    const max = tout ? Infinity : MAX_LIGNES_FAIRE;
    const autres = Math.max(0, actions.length - max);
    const autresEnCours = Math.max(0, infos.length - max);
    return { etat: "lignes", lignes: [...actions.slice(0, max), ...infos.slice(0, max)], ...(autres ? { autres } : {}), ...(autresEnCours ? { autresEnCours } : {}), ...(tout && (actions.length > MAX_LIGNES_FAIRE || infos.length > MAX_LIGNES_FAIRE) ? { toutAffiche: true as const } : {}), ...(sources.some((s) => s.statut === "panne") ? { panne: true as const } : {}), ...m };
  }
  return sources.some((s) => s.statut === "panne") ? { etat: "panne" } : { etat: "a_jour", ...m };
}

/** Thème d'une ligne, d'après la page qu'elle ouvre (aucune donnée de plus) : Absences, Entretiens, Recrutement, Données. */
export type ThemeTache = "Absences" | "Entretiens" | "Recrutement" | "Données";
export const THEMES: readonly ThemeTache[] = ["Absences", "Entretiens", "Recrutement", "Données"];
export function themeDe(href: string): ThemeTache {
  if (href.startsWith("/absences")) return "Absences";
  if (href.startsWith("/entretiens")) return "Entretiens";
  if (href.startsWith("/recrutement") || href.startsWith("/onboarding")) return "Recrutement";
  return "Données";
}
/** Le bouton d'une tâche arrive avec le halo « Y aller » quand la page a un chemin accompagné (liste fermée, D-100) ; aucun droit de plus. */
export function lienAvecHalo(href: string): string {
  return href === "/absences/a-valider" ? adresseAvecRepere(href, "valider-1") : href;
}

// ---------------------------------------------------------------------------
// Construction des lignes : des nombres et des textes déjà calculés, jamais de nom, de solde, de type d'absence ni de 9-box
// ---------------------------------------------------------------------------

/** Nombres du module Entretiens (resumeAccueilEntretiens) : aucun contenu d'entretien, aucun potentiel. */
export interface ChiffresEntretiens { aLire: number; aTraiter: number; enRetard: number; objectifsEnRetard: number; relance?: number }

const ENTRETIENS = "/entretiens";
const ongletEntretiens = (onglet: "mes" | "a_realiser") => `${ENTRETIENS}?onglet=${onglet}`;

/** Collaborateur (et vue collaborateur d'un manager ou du RH) : ses propres entretiens et objectifs seulement. */
export function lignesEntretiensCollaborateur(e: ChiffresEntretiens): LigneFaire[] {
  return [
    e.aLire > 0 ? { id: "entretien-a-lire", ordre: 1, texte: FAIRE.lireEntretien, lien: { href: ENTRETIENS, libelle: FAIRE.lienLireEntretien } } : null,
    e.objectifsEnRetard > 0 ? { id: "objectifs-en-retard", ordre: 3, attention: true, texte: FAIRE.objectifsEnRetard(e.objectifsEnRetard), lien: { href: `${ongletEntretiens("mes")}#titre-objectifs`, libelle: FAIRE.lienObjectifs } } : null,
  ].filter((l): l is LigneFaire => l !== null);
}

/** Un rappel de demande d'absence (RG-GTA-133, 134) : texte inchangé, refus d'abord, informations ensuite. */
/** D-249 : notification au manager quand le RH décide sur sa demande de recrutement. */
export function ligneDecisionDemande(d: { id: string; intitule: string; statut: "acceptee" | "refusee" | "offre_annulee"; motif: string | null }): LigneFaire {
  const lien = { href: "/recrutement/demandes", libelle: "Voir ma demande" };
  if (d.statut === "offre_annulee") return { id: `demande-annulee-${d.id}`, ordre: 5, information: true, notifSeulement: true, texte: `L'offre liée à ta demande « ${d.intitule} » a été annulée par le service RH.`, lien };
  if (d.statut === "acceptee") return { id: `demande-${d.id}`, ordre: 5, information: true, notifSeulement: true, texte: `Félicitations ! Ta demande de recrutement « ${d.intitule} » a été acceptée : le service RH prépare l'offre, elle apparaîtra dans Mes offres une fois publiée.`, lien };
  return { id: `demande-${d.id}`, ordre: 2, texte: `Ta demande de recrutement « ${d.intitule} » a été refusée${d.motif ? ` : ${d.motif}` : "."}`, lien };
}


/** D-309 (lot C, point 21 ; RG-REC-127) : recrues à surveiller en période d'essai (RH seulement : la liste ne calcule la vigilance que pour le RH). */
export function ligneVigilance(n: number): LigneFaire | null {
  return n > 0 ? { id: "vigilance-integration", ordre: 3, attention: true, nombre: n, texte: n > 1 ? `${n} recrues à surveiller en période d'essai (suivi d'intégration).` : "1 recrue à surveiller en période d'essai (suivi d'intégration).", lien: { href: "/onboarding", libelle: "Voir l'onboarding" } } : null;
}

/** D-308 (RG-REC-138) : grilles d'entretien non terminées plus de 48 h après l'entretien (interlocuteur seulement). */
export function ligneGrillesEnRetard(n: number): LigneFaire | null {
  return n > 0 ? { id: "grilles-en-retard", ordre: 2, attention: true, nombre: n, texte: n > 1 ? `${n} grilles d'entretien à finaliser : l'entretien date de plus de 48 h.` : "1 grille d'entretien à finaliser : l'entretien date de plus de 48 h.", lien: { href: "/recrutement/calendrier", libelle: "Ouvrir le calendrier" } } : null;
}

/** D-303 (RG-REC-137) : liens de créneaux expirés sans choix du candidat (cartes encore en « Présélectionné »). */
export function ligneLiensExpires(n: number): LigneFaire | null {
  return n > 0 ? { id: "liens-creneaux-expires", ordre: 3, attention: true, nombre: n, texte: n > 1 ? `${n} candidats n'ont pas choisi leur créneau à temps : renvoie un lien ou planifie toi-même.` : "1 candidat n'a pas choisi son créneau à temps : renvoie un lien ou planifie toi-même.", lien: { href: "/recrutement", libelle: "Voir mon pipeline" } } : null;
}

/** D-303 (RG-ONB-PAR-02) : tâches de parrain à faire (échéance atteinte ou dans 7 jours). */
export function ligneParrainage(n: number): LigneFaire | null {
  return n > 0 ? { id: "parrainage", ordre: 3, nombre: n, texte: n > 1 ? `Parrainage : ${n} moments à prévoir avec ta nouvelle recrue.` : "Parrainage : 1 moment à prévoir avec ta nouvelle recrue.", lien: { href: "/parrainage", libelle: "Voir" } } : null;
}

/** D-291 (RG-REC-124) : questionnaire d'intégration ouvert (J+30) et pas encore rempli : une action pour la personne recrutée. */
export function ligneQuestionnaireIntegration(ouvert: boolean): LigneFaire | null {
  return ouvert ? { id: "questionnaire-integration", ordre: 3, texte: "Ton questionnaire d'intégration est prêt : 2 minutes pour nous dire comment se passe ton arrivée.", lien: { href: "/integration", libelle: "Répondre" } } : null;
}

export function ligneRappel(r: RappelCollab): LigneFaire {
  const href = `/absences/demande/${r.idDemande}`;
  if (r.genre === "refusee") return { id: `rappel-${r.idDemande}`, ordre: 2, texte: texteRappel(r), lien: { href, libelle: FAIRE.voirLeMotif } };
  return { id: `rappel-${r.idDemande}`, ordre: r.genre === "attente" ? 4 : 5, information: true, texte: texteRappel(r), lien: { href, libelle: FAIRE.voirMaDemande } };
}

/**
 * Manager (vue manager) : les entretiens annuels qu'il conduit (à traiter, dont en retard) et la relance du RH.
 * D-141 : ses PROPRES entretien et objectifs ne sont plus dans sa vue de gestion (ils restent dans sa vue collaborateur) ;
 * le RH n'a plus de ligne d'entretien annuel (ce n'est pas à lui de les conduire).
 */
export function lignesEntretiensGestion(e: ChiffresEntretiens, ordreATraiter: number): LigneFaire[] {
  const lignes: (LigneFaire | null)[] = [
    e.aTraiter > 0 ? { id: "entretiens-a-traiter", ordre: ordreATraiter, nombre: e.aTraiter, attention: e.enRetard > 0, texte: FAIRE.entretiensATraiter(e.aTraiter, e.enRetard), lien: { href: ongletEntretiens("a_realiser"), libelle: FAIRE.lienEntretiens } } : null,
    e.relance && e.relance > 0 ? { id: "relance-entretiens", ordre: ordreATraiter + 0.5, nombre: e.relance, attention: true, texte: FAIRE.relanceEntretiens(e.relance), lien: { href: ongletEntretiens("a_realiser"), libelle: FAIRE.lienEntretiens } } : null,
  ];
  return lignes.filter((l): l is LigneFaire => l !== null);
}


/** D-672 (RG-ENT-94) : le RH est prévenu dans l'accueil des entretiens à débloquer et des évaluateurs en retard ; des nombres, jamais un nom ni un contenu. */
export function lignesPilotageEntretiensRh(p: { aDebloquer: number; evaluateursEnRetard: number }, ordre: number): LigneFaire[] {
  const lignes: (LigneFaire | null)[] = [
    p.aDebloquer > 0 ? { id: "entretiens-a-debloquer", ordre, nombre: p.aDebloquer, attention: true, texte: FAIRE.entretiensADebloquer(p.aDebloquer), lien: { href: "/entretiens?onglet=pilotage#pilotage-debloquer", libelle: FAIRE.lienADebloquer } } : null,
    p.evaluateursEnRetard > 0 ? { id: "evaluateurs-en-retard", ordre: ordre + 0.5, nombre: p.evaluateursEnRetard, attention: true, texte: FAIRE.evaluateursEnRetard(p.evaluateursEnRetard), lien: { href: "/entretiens?onglet=pilotage#pilotage-managers", libelle: FAIRE.lienRelancerEvaluateurs } } : null,
  ];
  return lignes.filter((l): l is LigneFaire => l !== null);
}

/**
 * D-141, RG-GTA-152 : onboarding à clôturer = jour d'arrivée atteint ET (fiche collaborateur pas encore créée OU checklist incomplète).
 * Pour le RH (tous) et le manager (ses offres) : la liste est déjà filtrée par les droits de `listeOnboardings`.
 */
export function aCloturer(o: { arrivee: string; faites: number; total: number; statut: string }, jour: string): boolean {
  return o.arrivee <= jour && (o.statut !== "collaborateur_cree" || o.faites < o.total);
}
export function ligneOnboardings(n: number, ordre: number): LigneFaire | null {
  return n > 0 ? { id: "onboardings-a-cloturer", ordre, nombre: n, texte: FAIRE.onboardings(n), lien: { href: "/onboarding", libelle: FAIRE.lienOnboarding } } : null;
}

/** D-322 : recommandations de collaborateurs à traiter (RH) : un nombre, jamais un nom. */
export function ligneCooptations(n: number, ordre: number): LigneFaire | null {
  return n > 0 ? { id: "cooptations", ordre, nombre: n, texte: n > 1 ? `${n} recommandations de collaborateurs à contacter.` : "1 recommandation de collaborateur à contacter.", lien: { href: "/recrutement/cooptations", libelle: "Voir les recommandations" } } : null;
}

/** D-341 (Jules J2) : demandes envoyées à la RH depuis Jules, pas encore prises en charge (un nombre, jamais un nom ni un message). */
export function ligneDemandesJules(n: number, ordre: number): LigneFaire | null {
  return n > 0 ? { id: "demandes-jules", ordre, nombre: n, texte: JULES_DEMANDE_RH.tache(n), lien: { href: "/assistant/demandes", libelle: JULES_DEMANDE_RH.tacheLien } } : null;
}

/** D-317 (RG-STA-08) : alertes People analytics > Recrutement remontées à l'accueil du RH (un nombre, jamais un nom). */
export function ligneAlertesPa(n: number, ordre: number): LigneFaire | null {
  return n > 0 ? { id: "alertes-pa", ordre, attention: true, nombre: n, texte: n > 1 ? `${n} points d'attention dans People analytics > Recrutement.` : "1 point d'attention dans People analytics > Recrutement.", lien: { href: "/people-analytics?onglet=recrutement", libelle: "Voir les alertes" } } : null;
}

/** D-332 (RG-ONB-MAT-03) : arrivées des 14 jours dont du matériel ou un accès IT obligatoire est en retard (un nombre, jamais un nom). */
export function ligneMaterielEnRetard(n: number, ordre: number): LigneFaire | null {
  return n > 0 ? { id: "materiel-retard", ordre, attention: true, nombre: n, texte: n > 1 ? `${n} arrivées avec du matériel ou des accès IT en retard.` : "1 arrivée avec du matériel ou des accès IT en retard.", lien: { href: "/onboarding", libelle: "Voir les arrivées" } } : null;
}

/** D-315 (RG-ONB-MGR-02) : une ligne par arrivée à préparer (3 au plus), pour le manager de l'offre. */
export function lignesArrivees(a: { offreId: string; texte: string }[], ordre: number): LigneFaire[] {
  return a.slice(0, 3).map((x) => ({ id: `arrivee-${x.offreId}-${x.texte.length}`, ordre, texte: x.texte, lien: { href: `/recrutement/offres/${x.offreId}`, libelle: "Voir l'offre" } }));
}

/** D-141 : l'ancienne ligne « Où tu en es » du collaborateur (étape de son entretien) passe dans « En cours ». */
export function ligneEtapeEntretien(texte: string | null, entretienId?: string): LigneFaire | null {
  // La notification ramène à l'entretien lui-même (panneau ouvert) ; le droit est relu côté serveur à l'ouverture.
  return texte ? { id: "etape-entretien", ordre: 6, information: true, texte, lien: { href: entretienId ? `${ongletEntretiens("mes")}&ouvrir=${encodeURIComponent(entretienId)}` : ongletEntretiens("mes"), libelle: FAIRE.lienEntretiens } } : null;
}

// ---------------------------------------------------------------------------
// D-141, RG-GTA-150 : tâches cochées « C'est fait », masquées jusqu'à du nouveau
// ---------------------------------------------------------------------------
/** `jusquAu` (D-311) : masque « Reporter à demain » : tâche cachée jusqu'à ce jour (AAAA-MM-JJ, Paris) ; null = masque « C'est fait ». */
export interface MasqueTache { tache: string; nombre: number | null; jusquAu?: string | null }

/**
 * Une ligne est masquée si la personne l'a cochée ET que son nombre n'a pas augmenté depuis (une ligne sans nombre reste masquée tant
 * qu'elle existe). `perimes` : masques dont la tâche n'existe plus, à effacer pour qu'une réapparition soit toujours montrée.
 */
export function appliquerMasques(lignes: LigneFaire[], masques: readonly MasqueTache[], aujourdhui: string = new Date().toISOString().slice(0, 10)): { visibles: LigneFaire[]; masquees: number; perimes: string[] } {
  // D-311 : un report échu est ignoré (la tâche revient) et son masque est périmé
  const echus = masques.filter((m) => m.jusquAu && m.jusquAu <= aujourdhui).map((m) => m.tache);
  const actifs = masques.filter((m) => !(m.jusquAu && m.jusquAu <= aujourdhui));
  const parTache = new Map(actifs.map((m) => [m.tache, m]));
  const visibles: LigneFaire[] = [];
  let masquees = 0;
  for (const l of lignes) {
    const m = parTache.get(l.id);
    if (m && (m.jusquAu || (l.nombre ?? 0) <= (m.nombre ?? 0))) masquees++;
    else visibles.push(l);
  }
  const presentes = new Set(lignes.map((l) => l.id));
  return { visibles, masquees, perimes: [...new Set([...echus, ...actifs.filter((m) => !presentes.has(m.tache)).map((m) => m.tache)])] };
}

/** Candidatures dans « Nouveau » (QMB-04) : un nombre, pour le RH et le manager rattaché ; null ou 0 : pas de ligne. */
export function ligneCandidatures(n: number | null, ordre: number, offres: string[] = []): LigneFaire | null {
  // D-407 : le raccourci ouvre la file « Nouveau » de l'offre concernée (la plus chargée s'il y en a plusieurs), pas la page générique des offres
  const href = offres.length > 0 ? `/recrutement/offres/${offres[0]}?e=nouveau` : "/recrutement";
  const libelle = offres.length > 1 ? `Voir les nouvelles (${offres.length} offres)` : offres.length === 1 ? "Voir les nouvelles candidatures" : FAIRE.lienTableau;
  return n && n > 0 ? { id: "candidatures-nouveau", ordre, texte: FAIRE.candidatures(n), lien: { href, libelle } } : null;
}

/** Manager : demandes à valider, nombre seul (D-153 : plus de date d'envoi), relance après 7 jours, aucun nom. */
export function ligneDemandesManager(nombre: number, plusAncienneLe: string | null, aujourdhui: string = new Date().toISOString().slice(0, 10)): LigneFaire | null {
  if (nombre <= 0) return null;
  const relance = relanceManagerDue(plusAncienneLe, aujourdhui) ? TDB.relanceDemandes : "";
  return {
    id: "demandes-a-valider", ordre: 1, nombre,
    texte: TDB.alerteDemandes(nombre) + relance,
    lien: { href: "/absences/a-valider", libelle: FAIRE.lienDemandes },
  };
}

/** Source « demandes à valider » du manager, tirée des chiffres que le tableau de bord a déjà calculés (aucune lecture de plus). */
export function sourceDemandesManager(d: { vide: boolean; alertes?: { enAttente: { nombre: number; plusAncienneLe: string | null } | null } | null }): SourceFaire {
  if (d.vide) return sourceOk();
  if (!d.alertes) return sourcePanne;
  return sourceOk([d.alertes.enAttente ? ligneDemandesManager(d.alertes.enAttente.nombre, d.alertes.enAttente.plusAncienneLe) : null]);
}

/** RH : demandes à valider (RH désigné, délégataire ou repli), comptées sans nommer personne ni le type (la Maladie y est comptée, pour lui seul). */
export function sourceDemandesRh(r: { aValider: number | null; enRetard?: number | null; arretsAVerifier?: number | null; arretAVerifierId?: string | null; arretsEnAnomalie?: number | null; paternitesNonAccolees?: number | null } | null): SourceFaire {
  if (r === null) return sourcePanne;
  const n = r.aValider;
  const arrets = r.arretsAVerifier;
  const anomalies = r.arretsEnAnomalie;
  const paternites = r.paternitesNonAccolees;
  return sourceOk([
    // RG-GTA-183 : relance du valideur au bout d'une semaine ; un nombre, jamais un nom
    r.enRetard && r.enRetard > 0 ? { id: "demandes-en-retard", ordre: 1, nombre: r.enRetard, texte: FAIRE.demandesEnRetard(r.enRetard), lien: { href: "/absences/a-valider", libelle: FAIRE.lienDemandes } } : null,
    n && n > 0 ? { id: "demandes-a-valider", ordre: 2, nombre: n, texte: FAIRE.demandesATraiter(n), lien: { href: "/absences/a-valider", libelle: FAIRE.lienDemandes } } : null,
    // RG-GTA-166 : sans nom ni type ; le détail s'ouvre depuis la liste. Jamais dans l'accueil du manager.
    arrets && arrets > 0 ? { id: "arrets-a-verifier", ordre: 2, nombre: arrets, texte: FAIRE.arretsAVerifier(arrets), lien: { href: r.arretAVerifierId && arrets === 1 ? `/absences/demande/${r.arretAVerifierId}` : "/absences/a-valider", libelle: FAIRE.lienDemandes } } : null,
    // D-153 : plus de 184 jours continus ; sans nom ni type, jamais chez le manager
    anomalies && anomalies > 0 ? { id: "arrets-anomalie", ordre: 2, nombre: anomalies, texte: FAIRE.arretsAnomalie(anomalies), lien: { href: "/absences/demandes", libelle: FAIRE.lienDemandes } } : null,
    // RG-GTA-175 : paternité non accolée à la naissance ; sans nom ni type, jamais chez le manager
    paternites && paternites > 0 ? { id: "paternite-non-accolee", ordre: 2, nombre: paternites, texte: FAIRE.paternitesNonAccolees(paternites), lien: { href: "/absences/demandes", libelle: FAIRE.lienDemandes } } : null,
  ]);
}

/** Ce que `donneesBannieres` renvoie : lignes d'import en attente (dont celles de la personne) et dernier import. */
export interface DonneesImportFaire {
  enAttente: number;
  propres: number;
  dernierImport: { id: string; statut: string; compteurs?: { rejetees?: number } | null } | null;
}

/**
 * RH : import avant demandes (des données fausses faussent les droits et les soldes des autres). Lignes en attente d'autres personnes,
 * ou seulement les siennes (« intégration d'un profil à corriger »).
 * D-141 : plus de ligne « le dernier import a rejeté N lignes » : une ligne rejetée ne se corrige pas dans l'application, ce n'est pas une tâche.
 */
export function lignesImport(d: DonneesImportFaire): LigneFaire[] {
  const autres = d.enAttente - d.propres;
  const lignes: (LigneFaire | null)[] = [
    d.enAttente > 0 && autres > 0 ? { id: "import-attente", ordre: 1, nombre: autres, texte: FAIRE.importAttente(autres), lien: { href: urlSuivi("incoherences"), libelle: FAIRE.lienTraiterLignes } } : null,
    d.enAttente > 0 && autres === 0 ? { id: "import-propres", ordre: 1, nombre: d.propres, texte: FAIRE.importPropres(d.propres), lien: { href: urlSuivi("incoherences"), libelle: FAIRE.lienConsulter } } : null,
  ];
  return lignes.filter((l): l is LigneFaire => l !== null);
}
