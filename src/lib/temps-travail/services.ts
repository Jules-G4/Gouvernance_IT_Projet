/**
 * Services du bloc « Temps de travail » (RG-GTA-203 à 207, D-704). Sans Next.js ni Supabase : le dépôt de données est injecté.
 * Lecture : appelée seulement APRÈS le contrôle du périmètre de la fiche (FichePersonne) ; le RH voit alertes et historique, les autres le régime seulement.
 * Écriture : RH_ADMIN en vue RH, jamais sur sa propre fiche, date d'effet jamais dans le passé (aucun effet rétroactif), contrôles rejoués ici.
 */
import type { DateIso } from "@/lib/absences/calendrier";
import {
  alertesTempsTravail, controlerSaisieTempsTravail, regimeParDefaut, reposTheoriquesForfait, rttACrediter, rttAnnuels,
  type Plages, type Regime, type RegimeEnVigueur, type SaisieTempsTravail,
} from "./regles";

export interface PersonneTT { id: number; niveauClassification: string | null; taux: number; soldeRtt: number | null; actif: boolean }
export interface LigneTT {
  id: string; regime: Regime; dateEffet: DateIso; heuresHebdo: number | null; plages: Plages | null; cycle: string | null; joursForfait: number | null;
  accordCollectif: boolean; conventionIndividuelle: boolean; rttCredites: number; auteurLibelle: string; creeLe: string;
}
export interface DepotTT {
  personne(id: number): Promise<PersonneTT | null>;
  historique(id: number): Promise<LigneTT[]>;
  enregistrer(a: { idCollaborateur: number; saisie: Exclude<ReturnType<typeof controlerSaisieTempsTravail>, { ok: false }>; rttCredit: number; auteur: number; auteurLibelle: string }): Promise<{ ok: boolean; rttCredites: number }>;
}
export interface ContexteTT {
  moi: { id: number; profil: string; prenom: string; nom: string };
  vue: "rh" | "manager" | "collaborateur";
  dateRef: DateIso;
  depot: DepotTT;
}

export interface BlocTempsTravail {
  idCollaborateur: number;
  peutModifier: boolean;
  vigueur: RegimeEnVigueur;
  dateEffetVigueur: DateIso | null;
  aVenir: LigneTT | null;
  /** RH seulement. */
  alertes: string[];
  historique: LigneTT[];
  /** Indicatif : repos théoriques du forfait (RG-GTA-205) ou RTT théoriques au-delà de 35 h (RG-GTA-204). */
  indicatif: { libelle: string; jours: number } | null;
  niveauClassification: string | null;
}

const refuse = { statut: "refuse" } as const;
const estRh = (c: ContexteTT) => c.moi.profil === "RH_ADMIN" && c.vue === "rh";

function enVigueur(h: LigneTT[], jour: DateIso): LigneTT | null {
  const l = h.filter((x) => x.dateEffet <= jour).sort((a, b) => (a.dateEffet === b.dateEffet ? (a.creeLe < b.creeLe ? 1 : -1) : a.dateEffet < b.dateEffet ? 1 : -1));
  return l[0] ?? null;
}

/** Régime en vigueur un jour donné (dernier enregistrement dont la date d'effet est atteinte), sinon régime par défaut (RG-GTA-203). Partagé avec la feuille de temps. */
export function regimeAu(p: PersonneTT, h: LigneTT[], jour: DateIso): RegimeEnVigueur {
  const l = enVigueur(h, jour);
  const defaut = regimeParDefaut(p.niveauClassification, p.taux);
  return l
    ? { regime: l.regime, heuresHebdo: l.heuresHebdo, plages: l.plages, joursForfait: l.joursForfait, accordCollectif: l.accordCollectif, conventionIndividuelle: l.conventionIndividuelle, parDefaut: false }
    : { regime: defaut.regime, heuresHebdo: defaut.heuresHebdo, plages: defaut.plages, joursForfait: null, accordCollectif: false, conventionIndividuelle: false, parDefaut: true };
}

/** Lecture du bloc. Le périmètre de la fiche doit avoir été contrôlé par l'appelant ; sans droit de lecture (non RH, autre personne que soi sans périmètre vérifié) : null. */
export async function lireTempsTravail(c: ContexteTT, idFiche: number, perimetreVerifie: boolean): Promise<BlocTempsTravail | null> {
  if (!perimetreVerifie && !estRh(c) && idFiche !== c.moi.id) return null;
  const p = await c.depot.personne(idFiche);
  if (!p) return null;
  const h = await c.depot.historique(idFiche);
  const l = enVigueur(h, c.dateRef);
  const vigueur = regimeAu(p, h, c.dateRef);
  const rh = estRh(c);
  const annee = Number(c.dateRef.slice(0, 4));
  const indicatif = vigueur.regime === "forfait_jours" && vigueur.joursForfait !== null
    ? { libelle: `Repos théoriques du forfait en ${annee} (indicatif)`, jours: reposTheoriquesForfait(annee, vigueur.joursForfait) }
    : vigueur.regime === "horaire" && (vigueur.heuresHebdo ?? 0) > 35
      ? { libelle: `RTT annuels au-delà de 35 h`, jours: rttAnnuels(vigueur.heuresHebdo ?? 0) }
      : null;
  return {
    idCollaborateur: idFiche,
    peutModifier: rh && p.actif && idFiche !== c.moi.id,
    vigueur,
    dateEffetVigueur: l?.dateEffet ?? null,
    aVenir: h.filter((x) => x.dateEffet > c.dateRef).sort((a, b) => (a.dateEffet < b.dateEffet ? -1 : 1))[0] ?? null,
    alertes: rh ? alertesTempsTravail({ regime: vigueur, niveauClassification: p.niveauClassification, soldeRttFichier: p.soldeRtt, taux: p.taux }) : [],
    historique: rh ? h.slice(0, 10) : [],
    indicatif,
    niveauClassification: p.niveauClassification,
  };
}

export type ReponseEnregistrement =
  | { statut: "ok"; rttCredites: number }
  | { statut: "echec"; message: string }
  | typeof refuse;

/** Écriture : RH_ADMIN en vue RH, personne active, jamais pour soi-même, date d'effet aujourd'hui ou plus tard. */
export async function enregistrerTempsTravail(c: ContexteTT, idCollaborateur: unknown, saisie: SaisieTempsTravail): Promise<ReponseEnregistrement> {
  if (!estRh(c)) return refuse;
  const id = typeof idCollaborateur === "number" ? idCollaborateur : Number(idCollaborateur);
  if (!Number.isInteger(id) || id === c.moi.id) return refuse;
  const p = await c.depot.personne(id);
  if (!p || !p.actif) return refuse;
  const s = controlerSaisieTempsTravail(saisie);
  if (!s.ok) return { statut: "echec", message: s.message };
  if (s.dateEffet < c.dateRef) return { statut: "echec", message: "La date d'effet ne peut pas être dans le passé : un changement de régime n'est jamais rétroactif." };
  const h = await c.depot.historique(id);
  const annee = s.dateEffet.slice(0, 4);
  const deja = h.filter((x) => x.dateEffet.slice(0, 4) === annee).reduce((n, x) => n + x.rttCredites, 0);
  const credit = s.regime === "horaire" ? rttACrediter(s.heuresHebdo ?? 0, s.dateEffet, deja) : 0;
  const r = await c.depot.enregistrer({ idCollaborateur: id, saisie: s, rttCredit: credit, auteur: c.moi.id, auteurLibelle: `${c.moi.prenom} ${c.moi.nom} (${c.moi.id})` });
  if (!r.ok) return { statut: "echec", message: "L'enregistrement n'a pas abouti. Réessaie." };
  return { statut: "ok", rttCredites: r.rttCredites };
}
