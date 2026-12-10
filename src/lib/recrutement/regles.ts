/**
 * Règles du module Recrutement (RG-REC-01 à 48) : fonctions pures, sans accès aux données, testées dans
 * tests/recrutement-regles.test.ts. Les contrôles décisifs (transitions, droits) sont refaits par le serveur et la base.
 */
import { CODES_SERVICE, TABLE_CATEGORIES, TYPES_CONTRAT, type Categorie } from "@/lib/import/constantes";
import { cleSansAccents } from "@/lib/import/outils";
import { ajouterJours, ecartJours, estDateIso, estFerie, estWeekEnd, jourSemaineIso, JOURS_FERIES } from "@/lib/absences/calendrier";

export { CODES_SERVICE, TYPES_CONTRAT };

export const COLONNES = ["Nouveau", "Présélectionné", "Entretien planifié", "Offre envoyée", "Intégré", "Refusé"] as const;
export type Colonne = (typeof COLONNES)[number];
export const COLONNES_ACTIVES: readonly Colonne[] = ["Nouveau", "Présélectionné", "Entretien planifié", "Offre envoyée"];
export const estColonne = (v: unknown): v is Colonne => typeof v === "string" && (COLONNES as readonly string[]).includes(v);
export const estActive = (c: Colonne) => COLONNES_ACTIVES.includes(c);

/** Sources de saisie manuelle (RG-REC-10). */
export const SOURCES_SAISIE = ["LinkedIn", "Indeed", "Candidature spontanée", "Recommandation", "Autre"] as const;
/** Liste fermée complète (RG-REC-10, Q-VIV-01) : « Vivier » n'est jamais saisi à la main, seule la réactivation d'une fiche vivier le pose (RG-VIV-08) ; « Interne » non plus : seul le collaborateur qui postule lui-même le pose (RG-INT-06, D-114). */
/** D-397 : « Cooptation » n'est plus posée (remplacée par « Recommandation », candidature créée directement) ; la valeur reste lisible pour les anciennes candidatures. */
export const SOURCES = [...SOURCES_SAISIE, "Cooptation", "Vivier", "Interne", "Site carrière"] as const;
/** D-188 : motif provisoire d'un refus enregistré avec « Je préciserai le motif plus tard » ; à préciser ensuite (rec_preciser_motif). Jamais proposé dans la liste des motifs. */
export const MOTIF_A_PRECISER = "Motif à préciser";
export const MOTIFS_REFUS = [
  "Profil ne correspondant pas au poste", "Compétences insuffisantes", "Autre candidat retenu",
  "Désistement du candidat", "Prétentions salariales incompatibles", "Autre",
] as const;
export const MOTIF_CLOTURE = "Poste pourvu ou offre annulée";
export const TYPES_ENTRETIEN = ["Téléphonique", "Visio", "Présentiel"] as const;
export const NIVEAUX = ["Employé N1", "Employé N2", "Employé N3", "TAM N1", "TAM N2", "TAM N3", "Cadre", "Cadre confirmé", "Cadre dirigeant"] as const;
export const STATUTS_OFFRE = ["brouillon", "publiee", "pourvue", "annulee"] as const;
export type StatutOffre = (typeof STATUTS_OFFRE)[number];
export const LIBELLE_STATUT: Record<StatutOffre, string> = { brouillon: "Brouillon", publiee: "Publiée", pourvue: "Pourvue", annulee: "Annulée" };

/** RG-REC-30 : 6 tâches fixes. `rh` : cochée par le RH_ADMIN seulement (la tâche 1). */
export const TACHES = [
  { numero: 1, libelle: "Accueil RH", rh: true },
  { numero: 2, libelle: "Remise du matériel", rh: false },
  { numero: 3, libelle: "Accès informatiques", rh: false },
  { numero: 4, libelle: "Présentation de l'équipe", rh: false },
  { numero: 5, libelle: "Formation d'intégration", rh: false },
  { numero: 6, libelle: "Fin de période d'essai", rh: false },
] as const;

export const FICTIF_BANDEAU = "Document fictif — projet pédagogique";

// ---------------------------------------------------------------------------
// Textes : formules, longueurs (RG-REC-01 points 4 et 5)
// ---------------------------------------------------------------------------
export const commenceParFormule = (v: string) => /^[=+\-@]/.test(v.trim());

export interface SaisieOffre {
  intitule: string;
  codeService: string | null;
  typeContrat: string | null;
  niveau: string | null;
  description: string | null;
  profil: string | null;
  competences: string[];
  posteReference: string | null;
  idManager: number | null;
  dateCloture: string | null;
}
export type ErreursChamps = Record<string, string>;

const milliers = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

function texteOk(champ: string, v: string | null, max: number, erreurs: ErreursChamps) {
  if (v === null || v === "") return;
  if (v.length > max) erreurs[champ] = `Ton texte dépasse ${milliers(max)} caractères (il en compte ${milliers(v.length)}). Raccourcis-le.`;
  else if (commenceParFormule(v)) erreurs[champ] = "Ce texte ne peut pas commencer par =, +, - ou @. Retire ce caractère.";
}

/** Contrôles communs au brouillon et à la publication : forme seulement (RG-REC-01). */
export function validerOffre(s: SaisieOffre): ErreursChamps {
  const e: ErreursChamps = {};
  if (!s.intitule.trim()) e.intitule = "Saisis l'intitulé de l'offre.";
  else if (s.intitule.length > 100) e.intitule = "L'intitulé fait 100 caractères au plus.";
  else if (commenceParFormule(s.intitule)) e.intitule = "Ce texte ne peut pas commencer par =, +, - ou @. Retire ce caractère.";
  if (s.codeService !== null && !(CODES_SERVICE as readonly string[]).includes(s.codeService)) e.codeService = "Choisis un service de la liste.";
  if (s.typeContrat !== null && !(TYPES_CONTRAT as readonly string[]).includes(s.typeContrat)) e.typeContrat = "Choisis un type de contrat de la liste.";
  if (s.niveau !== null && !(NIVEAUX as readonly string[]).includes(s.niveau)) e.niveau = "Choisis un niveau de la liste.";
  texteOk("description", s.description, 2000, e);
  texteOk("profil", s.profil, 2000, e);
  texteOk("posteReference", s.posteReference, 255, e);
  if (s.competences.length > 20) e.competences = "Tu as déjà 20 compétences : c'est le maximum.";
  else if (s.competences.some((c) => c.length > 50)) e.competences = "Une compétence ne peut pas dépasser 50 caractères.";
  else if (s.competences.some(commenceParFormule)) e.competences = "Ce texte ne peut pas commencer par =, +, - ou @. Retire ce caractère.";
  if (s.dateCloture !== null && !estDateIso(s.dateCloture)) e.dateCloture = "La date de clôture n'est pas une date valide.";
  return e;
}

/** RG-REC-01 point 2 : champs obligatoires pour publier (le poste de référence reste facultatif). */
export function champsManquantsPublication(s: SaisieOffre): string[] {
  const m: string[] = [];
  if (!s.intitule.trim()) m.push("Intitulé");
  if (!s.codeService) m.push("Service");
  if (!s.typeContrat) m.push("Type de contrat");
  if (!s.niveau) m.push("Niveau de classification");
  if (!s.dateCloture) m.push("Date de clôture");
  if (!s.description?.trim()) m.push("Description du poste");
  if (!s.profil?.trim()) m.push("Profil recherché");
  if (s.competences.length === 0) m.push("Compétences souhaitées");
  if (s.idManager === null) m.push("Manager rattaché");
  return m;
}

/** RG-REC-03 point 2 : « Clôture dépassée » seulement quand la date du jour est strictement supérieure. */
export const clotureDepassee = (statut: StatutOffre, dateCloture: string | null, aujourdhui: string) =>
  statut === "publiee" && dateCloture !== null && aujourdhui > dateCloture;

/** Nettoie une liste de compétences saisies : espaces, vides ignorés, doublons exacts retirés (RG-REC-19 point 1). */
export function lireCompetences(brut: string): string[] {
  const vues = new Set<string>();
  const res: string[] = [];
  for (const c of brut.split(/[,\n;|]/).map((x) => x.trim()).filter(Boolean)) {
    const k = normaliser(c);
    if (!vues.has(k)) { vues.add(k); res.push(c); }
  }
  return res;
}

// ---------------------------------------------------------------------------
// Droits d'accès par offre (RG-REC-08, rgpd §5.1) : AUCUNE extension par la ligne hiérarchique
// ---------------------------------------------------------------------------
export type Profil = "RH_ADMIN" | "MANAGER" | "COLLABORATEUR";
export type VueActive = "rh" | "manager" | "collaborateur";
export type AccesOffre = "rh" | "manager" | null;

/**
 * RH_ADMIN actif en vue RH, ou MANAGER actif en vue manager dont l'identifiant est celui du manager de l'offre.
 * Le profil, le statut actif et la vue sont relus en base par l'appelant ; le rattachement vient de la ligne de l'offre.
 */
export function accesCandidats(moi: { id: number; profil: Profil }, vue: VueActive, offre: { idManager: number | null; statut: StatutOffre }): AccesOffre {
  if (moi.profil === "RH_ADMIN") return vue === "rh" ? "rh" : null;
  if (moi.profil === "MANAGER" && vue === "manager" && offre.idManager !== null && offre.idManager === moi.id && offre.statut !== "brouillon") return "manager";
  return null;
}

/** RG-REC-07 : qui lit quoi d'une offre (fiche sans candidats). */
export function peutLireOffre(moi: { id: number; profil: Profil }, vue: VueActive, offre: { idManager: number | null; statut: StatutOffre }): boolean {
  if (accesCandidats(moi, vue, offre)) return true;
  return offre.statut === "publiee";
}

// ---------------------------------------------------------------------------
// Kanban (RG-REC-11, 12)
// ---------------------------------------------------------------------------
export interface Mouvement { vers: Colonne; libelle: string; autorise: boolean; raison?: string }

export const RAISON_RESERVE_RH = "Cette étape est réservée au service RH.";

/** Menu « Déplacer » : ce que l'écran propose. Le serveur et la base décident : ceci ne protège rien. */
export function mouvementsPossibles(colonne: Colonne, estRh: boolean, offreOuverte = true): Mouvement[] {
  if (!offreOuverte || !estActive(colonne)) return [];
  const i = COLONNES_ACTIVES.indexOf(colonne);
  const res: Mouvement[] = [];
  const reserve = (vers: Colonne) => vers === "Offre envoyée" || colonne === "Offre envoyée";
  // D-158, RG-REC-55 : toutes les étapes sont proposées (avancer ou reculer de plusieurs étapes d'un coup), plus seulement la voisine
  for (let k = i - 1; k >= 0; k--) {
    const vers = COLONNES_ACTIVES[k];
    res.push({ vers, libelle: `Revenir en « ${vers} »`, autorise: estRh || !reserve(vers), ...(!estRh && reserve(vers) ? { raison: RAISON_RESERVE_RH } : {}) });
  }
  for (let k = i + 1; k < COLONNES_ACTIVES.length; k++) {
    const vers = COLONNES_ACTIVES[k];
    res.push({ vers, libelle: `Passer en « ${vers} »`, autorise: estRh || !reserve(vers), ...(!estRh && reserve(vers) ? { raison: RAISON_RESERVE_RH } : {}) });
  }
  res.push({ vers: "Intégré", libelle: "Créer le collaborateur", autorise: estRh, ...(!estRh ? { raison: RAISON_RESERVE_RH } : {}) });
  res.push({ vers: "Refusé", libelle: "Refuser la candidature", autorise: true });
  return res;
}

/** Tri des cartes d'une colonne : date de candidature croissante, puis nom (RG-REC-09 point 3). */
export function trierCartes<T extends { dateCandidature: string; nom: string; prenom: string }>(cartes: T[]): T[] {
  return [...cartes].sort((a, b) => a.dateCandidature.localeCompare(b.dateCandidature) || a.nom.localeCompare(b.nom, "fr") || a.prenom.localeCompare(b.prenom, "fr"));
}

// ---------------------------------------------------------------------------
// Candidat (RG-REC-16, 17, 18)
// ---------------------------------------------------------------------------
export const EMAIL_FORME = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const estEmail = (v: string) => v.length <= 255 && EMAIL_FORME.test(v);
export const estTelephone = (v: string) => /^[0-9 .+\-]{1,20}$/.test(v);
export const estEmailFictif = (v: string) => v.toLowerCase().endsWith("@example.org");

export interface SaisieCandidat {
  nom: string; prenom: string; email: string; telephone: string; source: string; dateCandidature: string; competences: string[];
}
export function validerCandidat(s: SaisieCandidat, aujourdhui: string): ErreursChamps {
  const e: ErreursChamps = {};
  if (!s.nom.trim()) e.nom = "Saisis le nom."; else if (s.nom.length > 100 || commenceParFormule(s.nom)) e.nom = "Le nom ne peut pas dépasser 100 caractères ni commencer par =, +, - ou @.";
  if (!s.prenom.trim()) e.prenom = "Saisis le prénom."; else if (s.prenom.length > 100 || commenceParFormule(s.prenom)) e.prenom = "Le prénom ne peut pas dépasser 100 caractères ni commencer par =, +, - ou @.";
  if (!s.email.trim()) e.email = "Saisis l'adresse e-mail."; else if (!estEmail(s.email.trim())) e.email = "Cette adresse e-mail n'est pas valide. Vérifie-la (exemple : prenom.nom@example.org).";
  if (s.telephone && !estTelephone(s.telephone)) e.telephone = "Le téléphone ne peut contenir que des chiffres, des espaces, des points, des tirets et « + » (20 caractères au plus).";
  if (!(SOURCES_SAISIE as readonly string[]).includes(s.source)) e.source = "Choisis la source.";
  if (!estDateIso(s.dateCandidature)) e.dateCandidature = "La date de candidature n'est pas une date valide.";
  else if (s.dateCandidature > aujourdhui) e.dateCandidature = "La date de candidature ne peut pas être dans le futur.";
  if (s.competences.length > 20) e.competences = "Tu as déjà 20 compétences : c'est le maximum.";
  else if (s.competences.some((c) => c.length > 50)) e.competences = "Une compétence ne peut pas dépasser 50 caractères.";
  return e;
}

/** RG-REC-18 : lien https, 255 caractères au plus, sans identifiant ni mot de passe, jamais javascript: ou data:. */
export function lienCvValide(v: string): boolean {
  if (v.length > 255 || !v.startsWith("https://")) return false;
  try {
    const u = new URL(v);
    return u.protocol === "https:" && !u.username && !u.password && u.hostname.includes(".");
  } catch {
    return false;
  }
}

/** RG-REC-18 : un PDF commence par « %PDF- » (contenu) et se nomme .pdf (extension), 2 Mo au plus, jamais vide. */
export function controlerFichierCv(nom: string, octets: Uint8Array): "ok" | "extension" | "vide" | "taille" | "contenu" {
  if (!/\.pdf$/i.test(nom)) return "extension";
  if (octets.length === 0) return "vide";
  if (octets.length > 2 * 1024 * 1024) return "taille";
  const debut = String.fromCharCode(...octets.slice(0, 5));
  return debut === "%PDF-" ? "ok" : "contenu";
}

// ---------------------------------------------------------------------------
// Comparatif de compétences (RG-REC-19) : trois listes, jamais de score
// ---------------------------------------------------------------------------
export const normaliser = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export interface Comparatif { communes: string[]; manquantes: string[]; supplementaires: string[] }

/** `poste` : compétences clés des titulaires actifs (chaque entrée peut contenir plusieurs libellés séparés par « | »). */
export function comparatif(candidat: string[], poste: string[]): Comparatif {
  const lire = (l: string[]) => {
    const m = new Map<string, string>();
    for (const x of l.flatMap((e) => e.split("|"))) { const k = normaliser(x); if (k && !m.has(k)) m.set(k, x.trim()); }
    return m;
  };
  const c = lire(candidat);
  const p = lire(poste);
  return {
    communes: [...p].filter(([k]) => c.has(k)).map(([, v]) => v),
    manquantes: [...p].filter(([k]) => !c.has(k)).map(([, v]) => v),
    supplementaires: [...c].filter(([k]) => !p.has(k)).map(([, v]) => v),
  };
}

// ---------------------------------------------------------------------------
// Conservation (RG-REC-21) et période d'essai (RG-REC-32)
// ---------------------------------------------------------------------------
const dernierJour = (a: number, m: number) => new Date(Date.UTC(a, m, 0)).getUTCDate();
const iso = (a: number, m: number, j: number) => `${a}-${String(m).padStart(2, "0")}-${String(j).padStart(2, "0")}`;

/** Même jour et même mois n années plus tard ; si le jour n'existe pas (29/02), le dernier jour du mois. */
export function ajouterAnnees(d: string, n: number): string {
  const [a, m, j] = d.split("-").map(Number);
  return iso(a + n, m, Math.min(j, dernierJour(a + n, m)));
}
export const finConservation = (dateRefus: string) => ajouterAnnees(dateRefus, 2);

export const DUREE_ESSAI_MOIS: Record<"Employé" | "TAM" | "Cadre", number> = { Employé: 2, TAM: 3, Cadre: 4 };

export const categorieDuNiveau = (niveau: string | null): Categorie | null => (niveau ? TABLE_CATEGORIES[cleSansAccents(niveau)] ?? null : null);

export type PeriodeEssai =
  | { genre: "date"; fin: string; mois: number }
  | { genre: "selon_contrat" }
  | { genre: "sans_objet" };

/** CDI : jour précédant le même quantième du mois d'échéance ; quantième absent : dernier jour du mois. */
export function periodeEssai(arrivee: string, categorie: Categorie | null, contrat: string | null): PeriodeEssai {
  if (contrat === "CDD" || contrat === "Alternance") return { genre: "selon_contrat" };
  if (contrat !== "CDI" || categorie === null || categorie === "Non déterminée") return { genre: "sans_objet" };
  const mois = DUREE_ESSAI_MOIS[categorie];
  const [a, m, j] = arrivee.split("-").map(Number);
  const total = m - 1 + mois;
  const aE = a + Math.floor(total / 12);
  const mE = (total % 12) + 1;
  if (j > dernierJour(aE, mE)) return { genre: "date", fin: iso(aE, mE, dernierJour(aE, mE)), mois };
  return { genre: "date", fin: ajouterJours(iso(aE, mE, j), -1), mois };
}

export const tacheSixApplicable = (p: PeriodeEssai) => p.genre === "date";

// ---------------------------------------------------------------------------
// Avancement de l'onboarding (RG-REC-31)
// ---------------------------------------------------------------------------
export function avancement(cochees: boolean[], tacheSixSansObjet: boolean): { faites: number; total: number; pourcent: number } {
  const liste = tacheSixSansObjet ? cochees.slice(0, 5) : cochees;
  const faites = liste.filter(Boolean).length;
  const total = liste.length;
  return { faites, total, pourcent: total === 0 ? 0 : Math.round((faites / total) * 100) };
}

// ---------------------------------------------------------------------------
// Dates : avertissements (RG-REC-23, 28)
// ---------------------------------------------------------------------------
const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const fr = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;
export const dateFr = fr;
export const nomDuJour = (d: string) => JOURS[jourSemaineIso(d) - 1];

/** Avertissement non bloquant : week-end ou jour férié (calendrier de RG-GTA-52). */
export function avertissementJour(d: string): string | null {
  if (estFerie(d)) return `Le ${fr(d)} est un jour férié (${JOURS_FERIES[d]}). Tu peux continuer.`;
  if (estWeekEnd(d)) return `Le ${fr(d)} est un ${nomDuJour(d)}. Tu peux continuer.`;
  return null;
}

/** Rappel des 7 prochains jours : de aujourd'hui à aujourd'hui + 6 inclus (RG-REC-26). */
export const dansLes7Jours = (jour: string, aujourdhui: string) => jour >= aujourdhui && jour <= ajouterJours(aujourdhui, 6);

export const DUREES = Array.from({ length: 16 }, (_, i) => (i + 1) * 15);
export const dureeValide = (m: number) => Number.isInteger(m) && m >= 15 && m <= 240 && m % 15 === 0;

// ---------------------------------------------------------------------------
// Statistiques (RG-REC-35 à 39), calculées par le serveur à la demande
// ---------------------------------------------------------------------------
const arrondi1 = (n: number) => Math.round(n * 10) / 10;

export interface OffrePourvue { intitule: string; codeService: string; datePublication: string; dateIntegre: string }
export interface Moyenne { cle: string; moyenne: number; offres: number }

function regrouper(offres: OffrePourvue[], cle: (o: OffrePourvue) => string): Moyenne[] {
  const g = new Map<string, number[]>();
  for (const o of offres) g.set(cle(o), [...(g.get(cle(o)) ?? []), ecartJours(o.datePublication, o.dateIntegre)]);
  return [...g].map(([k, v]) => ({ cle: k, moyenne: arrondi1(v.reduce((a, b) => a + b, 0) / v.length), offres: v.length })).sort((a, b) => a.cle.localeCompare(b.cle, "fr"));
}
/**
 * Donnée incohérente : le passage en « Intégré » est ANTÉRIEUR à la publication de l'offre (délai négatif, impossible).
 * Cela n'arrive que sur des données de démonstration datées dans le futur ; la valeur est exclue du calcul et signalée (D-099, RG-REC-36 inchangée).
 */
export const delaiIncoherent = (o: { datePublication: string; dateIntegre: string }) => o.dateIntegre < o.datePublication;

/** RG-REC-36 : jours calendaires de la publication au passage en « Intégré », offres Pourvues seulement ; les délais négatifs sont exclus et listés dans `exclues`. */
export function delaisMoyens(offres: OffrePourvue[]) {
  const bonnes = offres.filter((o) => !delaiIncoherent(o));
  const jours = bonnes.map((o) => ecartJours(o.datePublication, o.dateIntegre));
  return {
    parPoste: regrouper(bonnes, (o) => o.intitule),
    parService: regrouper(bonnes, (o) => o.codeService),
    global: jours.length === 0 ? null : { moyenne: arrondi1(jours.reduce((a, b) => a + b, 0) / jours.length), offres: jours.length },
    exclues: offres.filter(delaiIncoherent).map((o) => ({ intitule: o.intitule, codeService: o.codeService })),
  };
}

export const CHAINE: readonly Colonne[] = ["Nouveau", "Présélectionné", "Entretien planifié", "Offre envoyée", "Intégré"];

/** RG-REC-37 : `atteintes` = colonnes occupées au moins une fois par chaque candidature (d'après l'historique). */
export function tauxConversion(atteintes: Set<Colonne>[]): { de: Colonne; vers: Colonne; pourcent: number | null; depart: number; arrivee: number }[] {
  return CHAINE.slice(0, -1).map((de, i) => {
    const vers = CHAINE[i + 1];
    const depart = atteintes.filter((s) => s.has(de)).length;
    const arrivee = atteintes.filter((s) => s.has(vers)).length;
    return { de, vers, depart, arrivee, pourcent: depart === 0 ? null : arrondi1((arrivee / depart) * 100) };
  });
}

/** Colonnes atteintes d'après l'historique : colonnes d'arrivée de chaque ligne + colonne de départ de la première. */
export function colonnesAtteintes(lignes: { colonneDepart: string | null; colonneArrivee: string }[]): Set<Colonne> {
  const s = new Set<Colonne>();
  for (const l of lignes) {
    if (estColonne(l.colonneArrivee)) s.add(l.colonneArrivee);
    if (l.colonneDepart && estColonne(l.colonneDepart)) s.add(l.colonneDepart);
  }
  return s;
}

/** RG-REC-38 */
export function repartitionSources(sources: string[]): { source: string; nombre: number; pourcent: number | null }[] {
  return SOURCES.map((s) => {
    const n = sources.filter((x) => x === s).length;
    return { source: s, nombre: n, pourcent: sources.length === 0 ? null : arrondi1((n / sources.length) * 100) };
  });
}

/** RG-REC-39 : mois de la date du passage en « Intégré » (heure de Paris, fournie en AAAA-MM-JJ). */
export function recrutementsParMois(datesIntegre: string[], annee: number): number[] {
  const t = Array<number>(12).fill(0);
  for (const d of datesIntegre) if (Number(d.slice(0, 4)) === annee) t[Number(d.slice(5, 7)) - 1]++;
  return t;
}

// ---------------------------------------------------------------------------
// Divers
// ---------------------------------------------------------------------------
/** RG-REC-33 point 5 : onboarding_NOM_Prenom_AAAA-MM-JJ.pdf, sans accents ni espaces. */
export function nomFichierOnboarding(nom: string, prenom: string, arrivee: string): string {
  const net = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  return `onboarding_${net(nom)}_${net(prenom)}_${arrivee}.pdf`;
}

/** RG-REC-42 : nom du candidat en majuscules, prénom tel que saisi. */
export const nomMajuscules = (n: string) => n.trim().toLocaleUpperCase("fr-FR");

// ---------------------------------------------------------------------------
// Heure de Paris (RG-REC-23 : « instant de début dans le futur, heure Europe/Paris »)
// ---------------------------------------------------------------------------
function decalageParis(utcMs: number): number {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
      .formatToParts(new Date(utcMs)).map((x) => [x.type, x.value]),
  );
  const local = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute), Number(p.second));
  return Math.round((local - utcMs) / 60000);
}

/** « 2027-01-07 » + « 14:00 » (heure de Paris) → instant UTC en ISO. null si la date ou l'heure est invalide. */
export function parisVersUtc(date: string, heure: string): string | null {
  if (!estDateIso(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(heure)) return null;
  const [h, mi] = heure.split(":").map(Number);
  const [a, m, j] = date.split("-").map(Number);
  const naif = Date.UTC(a, m - 1, j, h, mi);
  let utc = naif - decalageParis(naif) * 60000;
  utc = naif - decalageParis(utc) * 60000; // second passage : changement d'heure
  return new Date(utc).toISOString();
}

/** Date et heure de Paris d'un instant UTC : { date: AAAA-MM-JJ, heure: HH:MM }. */
export function utcVersParis(iso: string): { date: string; heure: string } {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(new Date(iso)).map((x) => [x.type, x.value]),
  );
  return { date: `${p.year}-${p.month}-${p.day}`, heure: `${p.hour}:${p.minute}` };
}

/** Lundi de la semaine d'une date. */
export const lundiDe = (d: string) => ajouterJours(d, -(jourSemaineIso(d) - 1));

/** D-199 : étiquette d'état d'une candidature à côté du nom, style Notion (aide à la lecture, aucun effet sur le circuit). */
export type TonEtiquette = "nouveau" | "presel" | "avenir" | "passe" | "offre" | "refuse" | "integre";
export function etiquetteCandidat(colonne: string, entretiens: { statut: string; debut: string }[], maintenant: Date = new Date()): { texte: string; ton: TonEtiquette } {
  if (colonne === "Refusé") return { texte: "Refusé", ton: "refuse" };
  if (colonne === "Intégré") return { texte: "Intégré", ton: "integre" };
  if (colonne === "Offre envoyée") return { texte: "Offre envoyée", ton: "offre" };
  const actifs = entretiens.filter((e) => e.statut !== "annule");
  if (actifs.some((e) => e.statut === "planifie" && new Date(e.debut) > maintenant)) return { texte: "Entretien à venir", ton: "avenir" };
  if (actifs.length > 0) return { texte: "Entretien passé", ton: "passe" };
  return colonne === "Nouveau" ? { texte: "Nouveau", ton: "nouveau" } : { texte: colonne, ton: "presel" };
}

/** RG-REC-116 : seuils indicatifs (jours calendaires) au-delà desquels « Depuis N j » passe en style attention ; étapes actives seulement. */
export const SEUILS_ETAPE: Partial<Record<Colonne, number>> = { "Nouveau": 7, "Présélectionné": 7, "Entretien planifié": 14, "Offre envoyée": 7 };

/** RG-REC-116 : jours calendaires entre l'entrée dans l'étape (AAAA-MM-JJ ou horodatage ISO) et la date de référence ; 0 si futur ou illisible. */
export function joursDansEtape(entree: string, dateRef: string): number {
  // D-390 : un horodatage ISO (UTC) est ramené au jour de Paris (00 h 13 à Paris = 23 h 13 la veille en UTC : l'étape ne doit pas compter 1 j le jour même)
  const jourEntree = entree.length > 10 && !Number.isNaN(Date.parse(entree)) ? new Date(entree).toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" }) : entree.slice(0, 10);
  const a = Date.parse(`${jourEntree}T00:00:00Z`), b = Date.parse(`${dateRef.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b) || b < a) return 0;
  return Math.round((b - a) / 86_400_000);
}

/** RG-REC-116 : mention de la carte ; null pour une étape finale. */
export function mentionEtape(colonne: Colonne, jours: number): { texte: string; attention: boolean } | null {
  const seuil = SEUILS_ETAPE[colonne];
  if (seuil === undefined) return null;
  return { texte: `${jours} j dans l'étape`, attention: jours > seuil };
}

/** RG-REC-116 point 2 : date d'entrée dans l'étape actuelle = dernier événement arrivé dans cette étape, sinon date de candidature. */
export function entreeDansEtape(colonne: Colonne, dateCandidature: string, evenements: readonly { colonne_arrivee: string; cree_le: string }[]): string {
  let derniere: string | null = null;
  for (const e of evenements) if (e.colonne_arrivee === colonne && (derniere === null || e.cree_le > derniere)) derniere = e.cree_le;
  return derniere ?? dateCandidature;
}
