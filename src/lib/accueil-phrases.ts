/**
 * Accueil « copilote » (D-094, D-095 ; docs/maquettes/accueil-copilote.md) : fonctions pures qui décident ce que Jules dit.
 * Aucune lecture, aucune écriture, aucun hasard : tout vient de la carte « À faire maintenant » déjà composée par le serveur,
 * de la date du jour et de l'heure à Paris. Mêmes entrées, même sortie (testable, et sans écart entre serveur et navigateur).
 * Aucun droit n'est décidé ici : la vue et le rôle viennent du serveur, chaque page recontrôle ses droits.
 */
import type { CarteFaire, LigneFaire } from "@/lib/accueil-faire-maintenant";
import { ACTIONS_AIDE, PHRASES, PROGRESSION, VARIANTES, VISITE } from "@/lib/libelles-accueil";

export type VueAccueil = "collaborateur" | "manager" | "rh";

// ---------------------------------------------------------------------------
// Moment de la journée et variante du jour
// ---------------------------------------------------------------------------

/** Rang du jour dans l'année (1 à 366) pour une date AAAA-MM-JJ ; 1 si la date est illisible. */
export function jourDeAnnee(dateIso: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateIso);
  if (!m) return 1;
  const jour = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  return Math.round((jour - Date.UTC(+m[1], 0, 1)) / 86_400_000) + 1;
}

/** Heure (0 à 23) à Paris : l'accueil est rendu sur le serveur, le fuseau du serveur ne doit pas décider du « matin ». */
export function heureParis(maintenant: Date): number {
  const h = new Intl.DateTimeFormat("fr-FR", { hour: "numeric", hourCycle: "h23", timeZone: "Europe/Paris" }).format(maintenant);
  const n = parseInt(h, 10);
  return Number.isFinite(n) ? n : 9;
}

/** Variante du jour : l'indice dépend du jour de l'année, jamais d'un tirage au sort. */
export function varianteDuJour<T>(liste: readonly T[], dateIso: string): T {
  return liste[(jourDeAnnee(dateIso) - 1) % liste.length];
}

/** Phrase d'accueil : « tout est fait » (humour permis), sinon matin (avant 12 h) ou après-midi. */
export function introJules(dateIso: string, heure: number, toutFait: boolean): string {
  if (toutFait) return varianteDuJour(VARIANTES.toutFait, dateIso);
  return varianteDuJour(heure < 5 ? VARIANTES.nuit : heure < 12 ? VARIANTES.matin : heure >= 18 ? VARIANTES.soir : VARIANTES.apresMidi, dateIso);
}

// ---------------------------------------------------------------------------
// État du jour (bloc 2)
// ---------------------------------------------------------------------------

export type EtatJour =
  | { genre: "a_jour" }
  /** D-153 : aucune action, mais des suivis « En cours » (demande en attente, étape de l'entretien) : jamais « Tout est à jour ». */
  | { genre: "en_cours"; total: number }
  | { genre: "actions"; total: number; enRetard: number }
  | { genre: "panne" };

/** null : la carte n'existe pas (rappel de recrutement affiché à part, session inactive) : on n'affirme rien, surtout pas « Tout est à jour ». */
export function etatDuJour(carte: CarteFaire | null): EtatJour | null {
  if (carte === null) return null;
  if (carte.etat === "a_jour") return { genre: "a_jour" };
  if (carte.etat === "panne") return { genre: "panne" };
  // ANO-AC-01 : seules les vraies actions comptent, pas les lignes d'information
  const total = carte.lignes.filter((l) => !l.information).length + (carte.autres ?? 0);
  // ANO-QA-01 : une source en panne + seulement des informations = jamais « Tout est à jour »
  if (total === 0) {
    if (carte.panne) return { genre: "panne" };
    const suivis = carte.lignes.length + (carte.autresEnCours ?? 0);
    return suivis > 0 ? { genre: "en_cours", total: suivis } : { genre: "a_jour" };
  }
  return { genre: "actions", total, enRetard: carte.lignes.filter((l) => l.attention).length };
}

/** « Tout fait » pour la phrase d'accueil humoristique : seulement une carte à jour (jamais une panne, un retard ou un refus). */
export const toutEstFait = (carte: CarteFaire | null): boolean => carte !== null && carte.etat === "a_jour";

// ---------------------------------------------------------------------------
// Phrase de Jules (section 2) : la première condition vraie gagne
// ---------------------------------------------------------------------------

const lignesDe = (carte: CarteFaire | null): LigneFaire[] => (carte && carte.etat === "lignes" ? carte.lignes : []);
const trouver = (carte: CarteFaire | null, id: string) => lignesDe(carte).find((l) => l.id === id);

/** Un refus (rappel d'ordre 2, jamais une information) ou un entretien prêt à lire. */
const reponseAttendue = (carte: CarteFaire | null): boolean =>
  lignesDe(carte).some((l) => l.id === "entretien-a-lire" || l.id.startsWith("rappel-creneaux-") || (l.id.startsWith("rappel-") && !l.information && l.ordre === 2));

/**
 * `texteSolde` : texte existant de l'accueil collaborateur (solde, ou texte sans solde pour freelance et stagiaire).
 * Retourne null quand aucune phrase n'est vraie : le bandeau ne montre alors que la phrase d'accueil.
 */
export function phraseJules(vue: VueAccueil, carte: CarteFaire | null, texteSolde: string | null = null): string | null {
  if (carte === null || carte.etat === "panne") return null;
  if (vue === "collaborateur") {
    if (reponseAttendue(carte)) return PHRASES.collabReponse;
    if (carte.etat === "a_jour") return texteSolde;
    return null;
  }
  if (vue === "manager") {
    const demandes = trouver(carte, "demandes-a-valider");
    if (demandes) return demandes.texte; // texte RG-GTA-118 inchangé
    const entretiens = trouver(carte, "entretiens-a-traiter");
    if (entretiens?.nombre) return `${PHRASES.managerAJour} ${PHRASES.managerEntretiens(entretiens.nombre)}`;
    return carte.etat === "a_jour" ? PHRASES.managerRien : null;
  }
  // RH : import d'abord (des données fausses faussent le reste), puis demandes et entretiens
  const imp = trouver(carte, "import-attente") ?? trouver(carte, "import-propres");
  if (imp?.nombre) return PHRASES.rhImport(imp.nombre);
  const d = trouver(carte, "demandes-a-valider")?.nombre ?? 0;
  const e = trouver(carte, "entretiens-a-traiter")?.nombre ?? 0;
  if (d > 0 && e > 0) return PHRASES.rhDemandesEntretiens(d, e);
  if (d > 0) return PHRASES.rhDemandes(d);
  if (e > 0) return PHRASES.rhEntretiens(e);
  return null; // « tout est fait » : la phrase d'accueil humoristique suffit, on ne répète pas « Tout est à jour »
}

/** Pose de Jules : « bravo » quand tout est fait, sinon « coucou ». Jamais de pose gênée sur une donnée de personne. */
export const poseAccueil = (carte: CarteFaire | null): "bravo" | "coucou" => (toutEstFait(carte) ? "bravo" : "coucou");

// ---------------------------------------------------------------------------
// Actions directes, visite guidée, progression
// ---------------------------------------------------------------------------

export interface ActionAide { href: string; libelle: string }
export const actionsAide = (vue: VueAccueil): ActionAide[] => ACTIONS_AIDE[vue].map((a) => ({ ...a }));

export interface CarteVisite { titre: string; texte: string }

/**
 * Les 3 cartes de la visite (section 9). L'exemple de la carte 3 doit être une question que Jules sait traiter : on garde celui de la
 * spécification s'il figure dans les questions du rôle, sinon la première question du rôle.
 */
export function cartesVisite(vue: VueAccueil, questionsDuRole: readonly string[]): CarteVisite[] {
  const voulu = VISITE.exemples[vue];
  const exemple = questionsDuRole.find((q) => q.toLowerCase() === voulu.toLowerCase()) ?? questionsDuRole[0] ?? voulu;
  const [t1, t2] = VISITE.textes[vue];
  return [
    { titre: VISITE.titres[0], texte: t1 },
    { titre: VISITE.titres[1], texte: t2 },
    { titre: VISITE.titres[2], texte: `${VISITE.exemplePrefixe}${exemple.charAt(0).toLowerCase()}${exemple.slice(1)}` },
  ];
}

const ETAPES_ENTRETIEN = ["brouillon", "en_cours", "soumis", "signe"] as const;
export const NB_ETAPES_ENTRETIEN = ETAPES_ENTRETIEN.length;

/** « Ton entretien : étape 2 sur 4 (En cours) » ; null si le statut n'est pas une étape (non réalisé, départ). */
export function phraseEtape(statut: string, libelleStatut: string): string | null {
  const i = (ETAPES_ENTRETIEN as readonly string[]).indexOf(statut);
  return i < 0 ? null : PROGRESSION.etape(i + 1, NB_ETAPES_ENTRETIEN, libelleStatut);
}

/**
 * RG-ENT-102 : « Ton entretien : étape 5 sur 6 (Relecture) », calculé sur le parcours affiché (6 étapes pour un annuel, 5 sinon) ;
 * null si le parcours est terminé ou si l'entretien n'en fait pas partie (non réalisé, départ, annulé).
 */
export function phraseEtapeParcours(cases: readonly { titre: string; etat: string }[], statut: string): string | null {
  if (!(ETAPES_ENTRETIEN as readonly string[]).includes(statut)) return null;
  const i = cases.findIndex((c) => c.etat === "ici");
  return i < 0 ? null : PROGRESSION.etape(i + 1, cases.length, cases[i].titre);
}

/** « 5 entretiens signés sur 9 » ; null s'il n'y a rien à compter. */
export const phraseSignes = (signes: number, total: number): string | null => (total > 0 ? PROGRESSION.signes(signes, total) : null);

/**
 * Manager : la liste « Mon équipe » peut mêler plusieurs campagnes (années passées, toutes signées). On compte la campagne en cours :
 * celle qui a encore des entretiens non signés et le plus de lignes ; à défaut, la plus grande. Même chiffres que l'écran des entretiens.
 */
export function signesDeLaCampagneEnCours(lignes: readonly { campagne: string; statut: string }[]): { signes: number; total: number } {
  const groupes = new Map<string, { signes: number; total: number }>();
  for (const l of lignes) {
    const g = groupes.get(l.campagne) ?? { signes: 0, total: 0 };
    g.total += 1;
    if (l.statut === "signe") g.signes += 1;
    groupes.set(l.campagne, g);
  }
  const tous = [...groupes.entries()].map(([nom, g]) => ({ nom, ...g }));
  const enCours = tous.filter((g) => g.signes < g.total);
  const choix = (enCours.length > 0 ? enCours : tous).sort((a, b) => b.total - a.total || b.nom.localeCompare(a.nom, "fr"))[0];
  return choix ? { signes: choix.signes, total: choix.total } : { signes: 0, total: 0 };
}
