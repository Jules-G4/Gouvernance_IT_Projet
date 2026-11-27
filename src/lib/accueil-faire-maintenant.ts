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
 */
import { FAIRE, TDB } from "@/lib/libelles";
import { dateComplete } from "@/lib/tableau-de-bord/calculs";
import { urlSuivi } from "@/lib/liens";
import { adresseAvecRepere } from "@/lib/assistant/accompagnement";
import { texteRappel } from "@/lib/absences/rappels";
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
  /** Retard : accent « attention » (icône et mot, jamais la couleur seule). */
  attention?: boolean;
  texte: string;
  lien: { href: string; libelle: string };
  /** Nombre déjà calculé que la ligne annonce (demandes, entretiens, lignes d'import) : sert à la phrase de Jules, rien d'autre. */
  nombre?: number;
  /** Identifiant d'import : ouvrir le lien ferme la ligne (cookie « fermée », ANO-CF-01). */
  fermeImport?: string;
}

export type SourceFaire = { statut: "ok"; lignes: LigneFaire[] } | { statut: "panne" };
export type CarteFaire = { etat: "lignes"; lignes: LigneFaire[]; /** Actions (« À faire ») au-delà du plafond, annoncées avec un lien (ANO-CF-03). */ autres?: number; /** Informations (« En cours ») au-delà du plafond. */ autresEnCours?: number; /** Une source n'a pas pu être lue (ANO-QA-01) : jamais « Tout est à jour », même s'il ne reste que des informations. */ panne?: true } | { etat: "a_jour" } | { etat: "panne" };

export const sourceOk = (lignes: (LigneFaire | null)[] = []): SourceFaire => ({ statut: "ok", lignes: lignes.filter((l): l is LigneFaire => l !== null) });
export const sourcePanne: SourceFaire = { statut: "panne" };

/** Ordre figé : actions, puis informations ; dans un groupe, ordre du tableau (RG-GTA-141 inchangé) ; tri stable (l'ordre de réception départage). */
export function ordonner(lignes: LigneFaire[]): LigneFaire[] {
  return lignes
    .map((l, i) => ({ l, i }))
    .sort((a, b) => Number(!!a.l.information) - Number(!!b.l.information) || a.l.ordre - b.l.ordre || a.i - b.i)
    .map((x) => x.l);
}

export function composerCarte(sources: SourceFaire[]): CarteFaire {
  const lignes = ordonner(sources.flatMap((s) => (s.statut === "ok" ? s.lignes : [])));
  const actions = lignes.filter((l) => !l.information);
  const infos = lignes.filter((l) => l.information);
  if (lignes.length > 0) {
    const autres = Math.max(0, actions.length - MAX_LIGNES_FAIRE);
    const autresEnCours = Math.max(0, infos.length - MAX_LIGNES_FAIRE);
    return { etat: "lignes", lignes: [...actions.slice(0, MAX_LIGNES_FAIRE), ...infos.slice(0, MAX_LIGNES_FAIRE)], ...(autres ? { autres } : {}), ...(autresEnCours ? { autresEnCours } : {}), ...(sources.some((s) => s.statut === "panne") ? { panne: true as const } : {}) };
  }
  return sources.some((s) => s.statut === "panne") ? { etat: "panne" } : { etat: "a_jour" };
}

/** Thème d'une ligne, d'après la page qu'elle ouvre (aucune donnée de plus) : Absences, Entretiens, Recrutement, Données. */
export type ThemeTache = "Absences" | "Entretiens" | "Recrutement" | "Données";
export const THEMES: readonly ThemeTache[] = ["Absences", "Entretiens", "Recrutement", "Données"];
export function themeDe(href: string): ThemeTache {
  if (href.startsWith("/absences")) return "Absences";
  if (href.startsWith("/entretiens")) return "Entretiens";
  if (href.startsWith("/recrutement")) return "Recrutement";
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
    e.objectifsEnRetard > 0 ? { id: "objectifs-en-retard", ordre: 3, attention: true, texte: FAIRE.objectifsEnRetard(e.objectifsEnRetard), lien: { href: ENTRETIENS, libelle: FAIRE.lienObjectifs } } : null,
  ].filter((l): l is LigneFaire => l !== null);
}

/** Un rappel de demande d'absence (RG-GTA-133, 134) : texte inchangé, refus d'abord, informations ensuite. */
export function ligneRappel(r: RappelCollab): LigneFaire {
  const href = `/absences/demande/${r.idDemande}`;
  if (r.genre === "refusee") return { id: `rappel-${r.idDemande}`, ordre: 2, texte: texteRappel(r), lien: { href, libelle: FAIRE.voirLeMotif } };
  return { id: `rappel-${r.idDemande}`, ordre: r.genre === "attente" ? 4 : 5, information: true, texte: texteRappel(r), lien: { href, libelle: FAIRE.voirMaDemande } };
}

/** Ordre des lignes d'entretien « mon entretien à lire » et « mes objectifs » pour un manager ou le RH : après les lignes de gestion. */
const ORDRE_MES_ENTRETIENS = 20;

/**
 * Manager et RH (vue de gestion) : les entretiens qu'ils conduisent (à traiter, dont en retard) puis, après les lignes de gestion,
 * leur propre entretien à lire et leurs propres objectifs en retard (anciennes bannières de l'accueil).
 */
export function lignesEntretiensGestion(e: ChiffresEntretiens, ordreATraiter: number): LigneFaire[] {
  const lignes: (LigneFaire | null)[] = [
    e.aTraiter > 0 ? { id: "entretiens-a-traiter", ordre: ordreATraiter, nombre: e.aTraiter, attention: e.enRetard > 0, texte: FAIRE.entretiensATraiter(e.aTraiter, e.enRetard), lien: { href: ongletEntretiens("a_realiser"), libelle: FAIRE.lienEntretiens } } : null,
    e.relance && e.relance > 0 ? { id: "relance-entretiens", ordre: ordreATraiter + 0.5, attention: true, texte: FAIRE.relanceEntretiens(e.relance), lien: { href: ongletEntretiens("a_realiser"), libelle: FAIRE.lienEntretiens } } : null,
    e.aLire > 0 ? { id: "entretien-a-lire", ordre: ORDRE_MES_ENTRETIENS, texte: FAIRE.lireEntretien, lien: { href: ongletEntretiens("mes"), libelle: FAIRE.lienLireEntretien } } : null,
    e.objectifsEnRetard > 0 ? { id: "objectifs-en-retard", ordre: ORDRE_MES_ENTRETIENS + 1, attention: true, texte: FAIRE.objectifsEnRetard(e.objectifsEnRetard), lien: { href: ongletEntretiens("mes"), libelle: FAIRE.lienObjectifs } } : null,
  ];
  return lignes.filter((l): l is LigneFaire => l !== null);
}

/** Candidatures dans « Nouveau » (QMB-04) : un nombre, pour le RH et le manager rattaché ; null ou 0 : pas de ligne. */
export function ligneCandidatures(n: number | null, ordre: number, offreId?: string | null): LigneFaire | null {
  if (!n || n <= 0) return null;
  // R6 : lien précis vers l'offre quand elle est unique ; sinon le tableau général
  return offreId
    ? { id: "candidatures-nouveau", ordre, texte: FAIRE.candidatures(n), lien: { href: `/recrutement/offres/${offreId}`, libelle: FAIRE.lienCandidatures } }
    : { id: "candidatures-nouveau", ordre, texte: FAIRE.candidatures(n), lien: { href: "/recrutement", libelle: FAIRE.lienTableau } };
}

/** Entretiens de recrutement prévus dans les 7 jours : un nombre, jamais un nom. Thème « Recrutement », pas de catégorie nouvelle (D-124 / R5). */
export function ligneEntretiensRecrutement(n: number | null, ordre: number): LigneFaire | null {
  return n && n > 0 ? { id: "entretiens-recrutement", ordre, nombre: n, texte: FAIRE.entretiensRecrutement(n), lien: { href: "/recrutement/calendrier", libelle: FAIRE.lienCalendrier } } : null;
}

/** Arrivées à préparer dans les 14 jours (RH seulement) : un nombre. Le lien ouvre la liste des onboardings. */
export function ligneArriveesOnboarding(n: number | null, ordre: number): LigneFaire | null {
  return n && n > 0 ? { id: "arrivees-onboarding", ordre, nombre: n, attention: true, texte: FAIRE.arriveesAPreparer(n), lien: { href: "/recrutement/onboarding", libelle: FAIRE.lienOnboarding } } : null;
}

/** Manager : demandes à valider, texte RG-GTA-118 inchangé (nombre et date d'envoi de la plus ancienne, aucun nom). */
export function ligneDemandesManager(nombre: number, plusAncienneLe: string | null): LigneFaire | null {
  if (nombre <= 0) return null;
  return {
    id: "demandes-a-valider", ordre: 1, nombre,
    texte: TDB.alerteDemandes(nombre, plusAncienneLe ? dateComplete(plusAncienneLe) : "—"),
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
export function sourceDemandesRh(r: { aValider: number | null } | null): SourceFaire {
  if (r === null) return sourcePanne;
  const n = r.aValider;
  return sourceOk([n && n > 0 ? { id: "demandes-a-valider", ordre: 2, nombre: n, texte: FAIRE.demandesATraiter(n), lien: { href: "/absences/a-valider", libelle: FAIRE.lienDemandes } } : null]);
}

/** Ce que `donneesBannieres` renvoie : lignes d'import en attente (dont celles de la personne) et dernier import. */
export interface DonneesImportFaire {
  enAttente: number;
  propres: number;
  dernierImport: { id: string; statut: string; compteurs?: { rejetees?: number } | null } | null;
}

/**
 * RH : import avant demandes (des données fausses faussent les droits et les soldes des autres). Lignes en attente d'autres personnes,
 * ou seulement les siennes ; puis, en information, le dernier import avec rejets s'il n'a pas été fermé (cookie existant conservé).
 */
export function lignesImport(d: DonneesImportFaire, fermee: string | undefined): LigneFaire[] {
  const autres = d.enAttente - d.propres;
  const dernier = d.dernierImport;
  const rejets = dernier?.statut === "termine" ? dernier.compteurs?.rejetees ?? 0 : 0;
  const lignes: (LigneFaire | null)[] = [
    d.enAttente > 0 && autres > 0 ? { id: "import-attente", ordre: 1, nombre: autres, texte: FAIRE.importAttente(autres), lien: { href: urlSuivi("incoherences"), libelle: FAIRE.lienTraiterLignes } } : null,
    d.enAttente > 0 && autres === 0 ? { id: "import-propres", ordre: 1, nombre: d.propres, texte: FAIRE.importPropres(d.propres), lien: { href: urlSuivi("incoherences"), libelle: FAIRE.lienConsulter } } : null,
    dernier && rejets > 0 && fermee !== dernier.id ? { id: "import-rejets", ordre: 5, information: true, texte: FAIRE.importRejets(rejets), lien: { href: `/administration/import/rapports/${dernier.id}`, libelle: FAIRE.lienRapport }, fermeImport: dernier.id } : null,
  ];
  return lignes.filter((l): l is LigneFaire => l !== null);
}
