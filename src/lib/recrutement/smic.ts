/**
 * SMIC : table de paramètres datée, SEULE source de la valeur (RG-REC-49), contrôle du plancher (RG-REC-50), conversion horaire -> mensuel (RG-REC-51).
 * Pour revaloriser : ajouter une ligne à TABLE_SMIC, sans toucher aux calculs. SMIC métropolitain seul (S-REC-26).
 */
export interface LigneSmic { effet: string; horaire: number; source: string }

export const TABLE_SMIC: readonly LigneSmic[] = [
  { effet: "2026-01-01", horaire: 12.02, source: "SMIC horaire brut au 01/01/2026" },
  { effet: "2026-06-01", horaire: 12.31, source: "SMIC revalorisé au 01/06/2026 : 12,31 € brut/h, soit 1 867,02 € brut/mois pour 35 h (info.gouv.fr, « Le SMIC revalorisé le 1er juin 2026 », vérifié le 16/12/2026)" },
];
/** 35 h x 52 semaines / 12 mois. */
export const HEURES_MENSUELLES = 151.6667;
/** Contrats soumis au plancher (RG-REC-50 pt 4) ; Stage, Alternance et Freelance en sont exclus. */
export const CONTRATS_AU_SMIC: readonly string[] = ["CDI", "CDD"];

/** Arrondi à 2 décimales, demi vers le haut, insensible aux erreurs binaires (1493,6187 -> 1493,62). */
export const arrondi2 = (x: number): number => Math.round(Number((x * 100).toFixed(6))) / 100;

/** Ligne applicable : la plus récente dont la date d'effet est <= date d'arrivée ; sinon la plus ancienne connue si l'arrivée est antérieure à toutes (jamais le cas ici). */
export function smicApplicable(arrivee: string): LigneSmic {
  const triee = [...TABLE_SMIC].sort((a, b) => a.effet.localeCompare(b.effet));
  const ok = triee.filter((l) => l.effet <= arrivee);
  return ok.length ? ok[ok.length - 1] : triee[0];
}
/** SMIC mensuel brut à temps plein. */
export const smicMensuelTempsPlein = (arrivee: string): number => arrondi2(smicApplicable(arrivee).horaire * HEURES_MENSUELLES);
/** Plancher = SMIC mensuel temps plein x taux, arrondi à 2 décimales. */
export const plancherSalaire = (arrivee: string, taux: number): number => arrondi2(smicMensuelTempsPlein(arrivee) * taux);
/** Taux horaire -> mensuel : arrondi une seule fois, à la fin. */
export const mensuelDepuisHoraire = (horaire: number, taux: number): number => arrondi2(horaire * HEURES_MENSUELLES * taux);
export const heuresMensuelles = (taux: number): number => arrondi2(HEURES_MENSUELLES * taux);

export const euros = (x: number): string => `${x.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d),)/g, " ")} €`;
const dateFr = (iso: string) => iso.split("-").reverse().join("/");
const tauxFr = (t: number) => String(t).replace(".", ",");

/** Contrôle du plancher ; null = accepté (égalité acceptée, contrat exclu, ou pas concerné). */
export function messageSmic(o: { typeContrat: string; arrivee: string; taux: number; salaireMensuel: number }): string | null {
  if (!CONTRATS_AU_SMIC.includes(o.typeContrat)) return null;
  const plancher = plancherSalaire(o.arrivee, o.taux);
  if (o.salaireMensuel >= plancher) return null;
  const l = smicApplicable(o.arrivee);
  const tp = euros(smicMensuelTempsPlein(o.arrivee));
  const reste = o.taux === 1 ? "" : `, soit ${euros(plancher)} pour un taux de ${tauxFr(o.taux)}`;
  return `Le salaire est inférieur au SMIC : le minimum est de ${tp} brut par mois pour un temps plein (SMIC en vigueur au ${dateFr(l.effet)})${reste}. Augmente le salaire ou vérifie le taux de temps de travail.`;
}

/** Phrase de conversion affichée avant validation (RG-REC-51 pt 4). */
export const phraseConversion = (horaire: number, taux: number): string =>
  `${euros(horaire)}/h × ${String(heuresMensuelles(taux)).replace(".", ",")} h = ${euros(mensuelDepuisHoraire(horaire, taux))} brut par mois`;

/**
 * RG-REC-51 (cas limite « bascule du mode horaire au mode mensuel ») : en passant de « par heure » à « par mois »,
 * la valeur convertie reste proposée dans le champ mensuel (modifiable). Saisie ou taux invalides : la saisie est laissée telle quelle
 * (le contrôle du formulaire la signalera). Le passage de « par mois » à « par heure » ne convertit rien (la règle ne le prévoit pas).
 */
export function saisieApresBascule(saisie: string, ancienMode: string, nouveauMode: string, taux: string): string {
  if (!(ancienMode === "heure" && nouveauMode === "mois")) return saisie;
  const nb = (t: string) => (/^\d+([.,]\d+)?$/.test(t.trim()) ? Number(t.trim().replace(",", ".")) : NaN);
  const h = nb(saisie);
  const t = nb(taux);
  if (!(h > 0 && t > 0 && t <= 1)) return saisie;
  return mensuelDepuisHoraire(h, t).toFixed(2).replace(".", ",");
}
