/**
 * People Insights (« Aide à la lecture ») : calculs en FONCTIONS PURES, testés dans tests/people-insights-calculs.test.ts.
 *
 * Règles : RG-PIN-04 (ancienneté en mois révolus), RG-PIN-05 (4 tranches, seuil de 5), RG-PIN-07 (absentéisme par service, seuil de 10),
 * RG-PIN-08 et 09 (rotation sur 12 mois glissants, masquage sous 5), RG-PIN-10 (arrondis à l'écart de zéro, sur des entiers).
 * Population de lecture (RG-PIN-01) : actifs à J hors freelances, la même que la carte « Absences » (estDansPopulationAbsences).
 */
import { ajouterJours, type DateIso } from "@/lib/absences/calendrier";
import { decouper, diviserArrondi, estActif, type Decoupage, type Modalite, type PersonneTbrh } from "@/lib/tableau-de-bord-rh/calculs";

export { estDansPopulationAbsences as estDansPopulationLecture } from "@/lib/tableau-de-bord-rh/calculs";

/** D-108 : seuil de 10 pour l'absentéisme par service (le seuil de 5 reste celui de l'ancienneté, via decouper). */
export const SEUIL_ABSENTEISME = 10;
/** D-108 : sous 5 entrées ou sorties (1 à 4), ni nombre, ni taux. */
export const SEUIL_MOUVEMENTS = 5;
export const LIBELLE_AUTRES_PIN = "Autres (effectifs réduits)";

// ---------------------------------------------------------------------------
// Ancienneté (RG-PIN-04, 05)
// ---------------------------------------------------------------------------

/** Mois révolus entre l'embauche et J : (années × 12 + mois), moins 1 si le quantième de J est plus petit que celui de l'embauche. */
export function moisRevolus(dateEmbauche: DateIso, jour: DateIso): number {
  const [a1, m1, j1] = dateEmbauche.split("-").map(Number);
  const [a2, m2, j2] = jour.split("-").map(Number);
  return Math.max(0, (a2 - a1) * 12 + (m2 - m1) - (j2 < j1 ? 1 : 0));
}

/** Moyenne en années au dixième (10 470 → 10,5) : somme des mois ÷ effectif ÷ 12, sur des entiers. Effectif nul : null. */
export function ancienneteMoyenneAns(sommeMois: number, effectif: number): number | null {
  if (effectif <= 0) return null;
  return diviserArrondi(10 * sommeMois, 12 * effectif) / 10;
}

export const TRANCHES = ["Moins de 5 ans", "5 à moins de 10 ans", "10 à moins de 15 ans", "15 ans et plus"] as const;

export function trancheDe(mois: number): (typeof TRANCHES)[number] {
  return mois < 60 ? TRANCHES[0] : mois < 120 ? TRANCHES[1] : mois < 180 ? TRANCHES[2] : TRANCHES[3];
}

/** Tranches avec le seuil d'anonymat de 5 (decouper) : ordre figé des tranches, tranche à 0 non affichée, petites tranches regroupées. */
export function tranchesAnciennete(mois: readonly number[]): Decoupage {
  const n = new Map<string, number>(TRANCHES.map((t) => [t, 0]));
  for (const m of mois) n.set(trancheDe(m), (n.get(trancheDe(m)) ?? 0) + 1);
  const modalites: Modalite[] = TRANCHES.map((t) => ({ libelle: t, nombre: n.get(t) ?? 0 }));
  return decouper(modalites);
}

// ---------------------------------------------------------------------------
// Absentéisme par service (RG-PIN-06, 07)
// ---------------------------------------------------------------------------

/** Un groupe affichable : un service seul (≥ 10) ou « Autres » (codes absents de la réponse). */
export interface GroupeAbsenteisme { code: string | null; services: string[]; effectif: number }

/**
 * Regroupement au seuil de 10 : un service de 1 à 9 personnes rejoint « Autres » ; si « Autres » reste sous 10, il absorbe le plus
 * petit service d'au moins 10 (à égalité, le dernier par ordre alphabétique) ; aucun service d'au moins 10 et total sous 10 : null.
 */
export function grouperAbsenteisme(effectifParService: ReadonlyMap<string, number>): GroupeAbsenteisme[] | null {
  const liste = [...effectifParService].filter(([, n]) => n > 0).sort((a, b) => a[0].localeCompare(b[0], "fr"));
  const grands = liste.filter(([, n]) => n >= SEUIL_ABSENTEISME);
  const petits = liste.filter(([, n]) => n < SEUIL_ABSENTEISME);
  let autres = petits.reduce((s, [, n]) => s + n, 0);
  const servicesAutres = petits.map(([c]) => c);
  let gardes = grands;
  if (autres > 0 && autres < SEUIL_ABSENTEISME) {
    if (grands.length === 0) return null;
    const plusPetit = [...grands].sort((a, b) => a[1] - b[1] || grands.indexOf(b) - grands.indexOf(a))[0];
    gardes = grands.filter((g) => g !== plusPetit);
    autres += plusPetit[1];
    servicesAutres.push(plusPetit[0]);
  }
  if (gardes.length === 0 && autres < SEUIL_ABSENTEISME) return null;
  const groupes: GroupeAbsenteisme[] = gardes.map(([code, n]) => ({ code, services: [code], effectif: n }));
  if (autres > 0) groupes.push({ code: null, services: servicesAutres, effectif: autres });
  return groupes;
}

/** Jours d'absence pour 100 jours ouvrés, au dixième : (demi-journées ÷ 2) ÷ (jours ouvrés × effectif) × 100. Dénominateur nul : null. */
export function absenteismePour100(demiJours: number, joursOuvres: number, effectif: number): number | null {
  if (joursOuvres <= 0 || effectif <= 0) return null;
  return diviserArrondi(1000 * demiJours, 2 * joursOuvres * effectif) / 10;
}

// ---------------------------------------------------------------------------
// Rotation sur 12 mois glissants (RG-PIN-08, 09)
// ---------------------------------------------------------------------------

/** D0 = J moins 12 mois, même quantième ; si ce jour n'existe pas (29/02), dernier jour du mois. */
export function jourMoinsDouzeMois(jour: DateIso): DateIso {
  const [a, m, j] = jour.split("-").map(Number);
  const dernier = new Date(Date.UTC(a - 1, m, 0)).getUTCDate();
  return `${String(a - 1).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(Math.min(j, dernier)).padStart(2, "0")}`;
}

export interface MouvementsRotation { d0: DateIso; debutFenetre: DateIso; e0: number; e1: number; entrees: number; sorties: number }

/** Entrées, sorties, E0 et E1 de la population (freelances déjà exclus par l'appelant). Usage INTERNE : jamais envoyé tel quel. */
export function mouvements12Mois(population: readonly Pick<PersonneTbrh, "dateEmbauche" | "dateFin">[], jour: DateIso): MouvementsRotation {
  const d0 = jourMoinsDouzeMois(jour);
  const debutFenetre = ajouterJours(d0, 1);
  const veille = ajouterJours(jour, -1);
  return {
    d0, debutFenetre,
    e0: population.filter((p) => estActif(p, d0)).length,
    e1: population.filter((p) => estActif(p, jour)).length,
    entrees: population.filter((p) => p.dateEmbauche >= debutFenetre && p.dateEmbauche <= jour).length,
    sorties: population.filter((p) => p.dateFin !== null && p.dateFin >= d0 && p.dateFin <= veille).length,
  };
}

/** Contrôle de cohérence interne (RG-PIN-09 point 2) : E1 = E0 + entrées − sorties. Jamais envoyé à l'écran. */
export const coherent = (m: Pick<MouvementsRotation, "e0" | "e1" | "entrees" | "sorties">) => m.e1 === m.e0 + m.entrees - m.sorties;

/** Rotation en % au dixième : sorties ÷ ((E0 + E1) ÷ 2) × 100. Effectif moyen inférieur à 5 ou nul : null. */
export function tauxRotation(sorties: number, e0: number, e1: number): number | null {
  if (e0 + e1 < 2 * SEUIL_MOUVEMENTS) return null;
  return diviserArrondi(2000 * sorties, e0 + e1) / 10;
}

export type Mouvement = { statut: "zero" } | { statut: "moins_de_5" } | { statut: "nombre"; nombre: number };
/** 0 affiché ; 1 à 4 masqué (« moins de 5 ») ; 5 et plus affiché (D-108, NC-PIN-01). */
export const masquerMouvement = (n: number): Mouvement => (n === 0 ? { statut: "zero" } : n < SEUIL_MOUVEMENTS ? { statut: "moins_de_5" } : { statut: "nombre", nombre: n });
