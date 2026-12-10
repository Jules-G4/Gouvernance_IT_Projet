/**
 * Calculs du tableau de bord RH : FONCTIONS PURES (aucun accès réseau ni base), testées dans tests/tableau-de-bord-rh-calculs.test.ts.
 *
 * Règles : RG-TBRH-04 (effectifs), RG-TBRH-05 et 06 (répartition et seuil d'anonymat de 5), RG-TBRH-07 et 08 (taux d'absence, absents),
 * RG-TBRH-09 (délai moyen), RG-TBRH-10 (entretiens), RG-TBRH-11 (onboarding), RG-TBRH-12 (arrondis : tout se fait sur des entiers,
 * la moitié est arrondie à l'écart de zéro, jamais d'erreur de virgule flottante).
 */
import { ecartJours, estJourOuvre, ajouterJours, type DateIso } from "@/lib/absences/calendrier";

/** RG-TBRH-06 : seuil d'anonymat unique et fixe (S-TBRH-03). */
export const SEUIL = 5;
/** Ligne qui reçoit les modalités de moins de 5 personnes (M-TBRH-21). */
export const LIBELLE_AUTRES = "Autres (effectifs réduits)";

/** Division entière arrondie à l'écart de zéro (nombres positifs) : 7 ÷ 2 → 4 ; 1 ÷ 3 → 0. */
export const diviserArrondi = (numerateur: number, denominateur: number): number =>
  denominateur <= 0 ? 0 : Math.floor((2 * numerateur + denominateur) / (2 * denominateur));

/** Pourcentage au dixième de point : 7 sur 73 → 9,6. Dénominateur nul : null (RG-TBRH-12 point 2). */
export function pourcentDixieme(partie: number, total: number): number | null {
  if (total <= 0) return null;
  return diviserArrondi(1000 * partie, total) / 10;
}

// ---------------------------------------------------------------------------
// Effectifs (RG-TBRH-04)
// ---------------------------------------------------------------------------

/** `id` ne sert qu'à relier les absences : il n'est jamais envoyé au navigateur. */
export interface PersonneTbrh { id: number; dateEmbauche: DateIso; dateFin: DateIso | null; typeContrat: string; codeService: string }

/** Actif à J : embauché au plus tard à J et contrat non échu avant J (RG-GTA-26) : le jour de la fin de contrat, la personne est encore active. */
export const estActif = (p: Pick<PersonneTbrh, "dateEmbauche" | "dateFin">, jour: DateIso) => p.dateEmbauche <= jour && (p.dateFin === null || p.dateFin >= jour);

export const premierDuMois = (d: DateIso): DateIso => `${d.slice(0, 7)}-01`;

export function effectifs(personnes: readonly PersonneTbrh[], jour: DateIso): { actifs: number; entrees: number; sorties: number } {
  const debut = premierDuMois(jour);
  const veille = ajouterJours(jour, -1);
  return {
    actifs: personnes.filter((p) => estActif(p, jour)).length,
    // une embauche à venir n'est pas comptée avant son jour d'arrivée
    entrees: personnes.filter((p) => p.dateEmbauche >= debut && p.dateEmbauche <= jour).length,
    // le jour J la personne est encore active : la sortie compte à partir du lendemain de sa dernière date
    sorties: personnes.filter((p) => p.dateFin !== null && p.dateFin >= debut && p.dateFin <= veille).length,
  };
}

// ---------------------------------------------------------------------------
// Répartition et seuil d'anonymat (RG-TBRH-05, 06)
// ---------------------------------------------------------------------------

export interface Modalite { libelle: string; nombre: number }
export interface LigneDecoupage { libelle: string; nombre: number; pourcent: number; regroupe: boolean }
/** D-399 : quand la protection (seuil de 5) viderait la répartition, la part du groupe principal est dite en tranche de 5 points, jamais en nombre. */
export interface TrancheDecoupage { libelle: string; texte: string }
export type Decoupage = { statut: "ok"; lignes: LigneDecoupage[]; tranches?: TrancheDecoupage[] } | { statut: "trop_reduit" } | { statut: "vide" };

/**
 * Découpage de personnes avec seuil de 5 (RG-TBRH-06). Le résultat est construit À PARTIR du regroupement : les petites
 * modalités n'existent plus dans la réponse (ni nom, ni nombre, ni compte de modalités masquées).
 *  1. total à 0 : rien à découper ; total de 1 à 4 : « Effectif trop réduit » ;
 *  2. une modalité de 1 à 4 personnes rejoint la ligne « Autres (effectifs réduits) » ;
 *  3. si cette ligne reste sous 5, elle absorbe la plus petite modalité restante (≥ 5), sinon la différence avec le total la révélerait.
 */
export function decouper(modalites: readonly Modalite[]): Decoupage {
  const presentes = modalites.filter((m) => m.nombre > 0); // 0 n'est pas une modalité
  const total = presentes.reduce((s, m) => s + m.nombre, 0);
  if (total === 0) return { statut: "vide" };
  if (total < SEUIL) return { statut: "trop_reduit" };
  const grandes = presentes.filter((m) => m.nombre >= SEUIL);
  let autres = presentes.filter((m) => m.nombre < SEUIL).reduce((s, m) => s + m.nombre, 0);
  let gardees = grandes;
  if (autres > 0 && autres < SEUIL) {
    // la plus petite modalité ≥ 5 (à égalité, la dernière dans l'ordre reçu) est fusionnée
    const plusPetite = [...grandes].sort((a, b) => a.nombre - b.nombre || grandes.indexOf(b) - grandes.indexOf(a))[0];
    gardees = grandes.filter((m) => m !== plusPetite);
    autres += plusPetite.nombre;
  }
  // D-399 : une seule modalité ≥ 5 absorbée par la protection : l'écran resterait vide ; on donne sa part en tranche de 5 points (au moins X %), le reste en « au plus Y % »
  let tranches: TrancheDecoupage[] | undefined;
  if (gardees.length === 0 && grandes.length === 1 && autres > grandes[0].nombre && grandes[0].nombre < total) {
    const g = grandes[0];
    const x = Math.floor((g.nombre * 100) / total / 5) * 5;
    if (x > 0 && x < 100) tranches = [{ libelle: g.libelle, texte: `au moins ${x} %` }, { libelle: LIBELLE_AUTRES, texte: `au plus ${100 - x} %` }];
  }
  const lignes: LigneDecoupage[] = gardees.map((m) => ({ libelle: m.libelle, nombre: m.nombre, pourcent: pourcentDixieme(m.nombre, total) ?? 0, regroupe: false }));
  if (autres > 0) lignes.push({ libelle: LIBELLE_AUTRES, nombre: autres, pourcent: pourcentDixieme(autres, total) ?? 0, regroupe: true });
  return tranches ? { statut: "ok", lignes, tranches } : { statut: "ok", lignes };
}

export function compter(valeurs: readonly string[]): Modalite[] {
  const m = new Map<string, number>();
  for (const v of valeurs) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m].map(([libelle, nombre]) => ({ libelle, nombre }));
}

export const CONTRATS = ["CDI", "CDD", "Alternance", "Stage", "Freelance"] as const;

/** Services : du plus nombreux au moins nombreux, puis ordre alphabétique (ordre figé, pas de hasard). */
export const trierServices = (m: readonly Modalite[]): Modalite[] => [...m].sort((a, b) => b.nombre - a.nombre || a.libelle.localeCompare(b.libelle, "fr"));
/** Contrats : ordre de la liste autorisée (D-005), puis les valeurs inattendues à la fin. */
export const trierContrats = (m: readonly Modalite[]): Modalite[] => {
  const rang = (l: string) => { const i = (CONTRATS as readonly string[]).indexOf(l); return i < 0 ? CONTRATS.length : i; };
  return [...m].sort((a, b) => rang(a.libelle) - rang(b.libelle) || a.libelle.localeCompare(b.libelle, "fr"));
};

// ---------------------------------------------------------------------------
// Taux d'absence et absents aujourd'hui (RG-TBRH-07, 08)
// ---------------------------------------------------------------------------

/** Jours ouvrés du 1er du mois à J inclus (RG-GTA-55 : week-ends et fériés exclus). */
export function joursOuvresEcoules(jour: DateIso): number {
  let n = 0;
  for (let d = premierDuMois(jour); d <= jour; d = ajouterJours(d, 1)) if (estJourOuvre(d)) n += 1;
  return n;
}

/** Population de l'absence : actifs à J hors freelances (pas de CP ni de RTT, D-008). */
export const estDansPopulationAbsences = (p: PersonneTbrh, jour: DateIso) => estActif(p, jour) && p.typeContrat !== "Freelance";

/**
 * Taux d'absence du mois en dixièmes de pourcent entiers, puis en pourcentage.
 * `demiJoursAbsence` = jours ouvrés d'absence validée × 2 (demi-journées entières) ; population ≥ 5 et ≥ 1 jour ouvré écoulé, sinon null.
 * 4 jours sur (17 × 66) = 8 demi-journées sur 2 244 → 0,4 % (RG-TBRH-07, exemple).
 */
export function tauxAbsence(demiJoursAbsence: number, joursOuvres: number, population: number): number | null {
  if (population < SEUIL || joursOuvres <= 0) return null;
  return diviserArrondi(1000 * demiJoursAbsence, 2 * joursOuvres * population) / 10;
}

// ---------------------------------------------------------------------------
// Recrutement, entretiens, onboarding (RG-TBRH-09 à 11)
// ---------------------------------------------------------------------------

/** Délai moyen en jours calendaires (publication → « Intégré »), au dixième de jour ; null si aucune offre Pourvue (RG-REC-36). */
export function delaiMoyen(offres: readonly { datePublication: DateIso; dateIntegre: DateIso }[]): { jours: number; offres: number } | null {
  // D-099 : un délai négatif (intégration antérieure à la publication) est une donnée incohérente : exclu du calcul
  const bonnes = offres.filter((o) => o.dateIntegre >= o.datePublication);
  if (bonnes.length === 0) return null;
  const somme = bonnes.reduce((s, o) => s + ecartJours(o.datePublication, o.dateIntegre), 0);
  return { jours: Math.round((somme * 10) / bonnes.length) / 10, offres: bonnes.length };
}

export interface EntretienTbrh { statut: string; dateCloture: DateIso; campagneId: string; campagneAnnulee: boolean }

/**
 * RG-TBRH-10 : campagnes suivies = non annulées avec au moins un entretien non signé (hors « non réalisé — départ » et « annulé »).
 * % signés = signés ÷ entretiens de ces campagnes (même base), entier ; en retard = non signés après la date de clôture (RG-ENT-12).
 */
export function suiviEntretiens(entretiens: readonly EntretienTbrh[], jour: DateIso): { campagnes: number; pourcentSignes: number; enRetard: number } | null {
  const base = entretiens.filter((e) => !e.campagneAnnulee && e.statut !== "non_realise_depart" && e.statut !== "annule");
  const suivies = new Set(base.filter((e) => e.statut !== "signe").map((e) => e.campagneId));
  if (suivies.size === 0) return null;
  const retenus = base.filter((e) => suivies.has(e.campagneId));
  const signes = retenus.filter((e) => e.statut === "signe").length;
  return {
    campagnes: suivies.size,
    pourcentSignes: diviserArrondi(100 * signes, retenus.length),
    enRetard: retenus.filter((e) => e.statut !== "signe" && jour > e.dateCloture).length,
  };
}

export interface FicheOnboardingTbrh { faites: number; total: number }

/** RG-TBRH-11 : fiche en cours = tâches applicables non toutes cochées ; avancement moyen = moyenne simple des avancements, entier. */
export function suiviOnboarding(fiches: readonly FicheOnboardingTbrh[]): { enCours: number; avancementMoyen: number } | null {
  const enCours = fiches.filter((f) => f.total > 0 && f.faites < f.total);
  if (enCours.length === 0) return null;
  // moyenne de pourcentages arrondis à l'unité : somme des (faites/total) × 100 calculée sans flottant (dénominateurs 5 ou 6)
  const ppcm = 30;
  const somme = enCours.reduce((s, f) => s + (f.faites * ppcm) / f.total, 0); // en trentièmes
  return { enCours: enCours.length, avancementMoyen: diviserArrondi(100 * somme, ppcm * enCours.length) };
}
