/**
 * Onglet « L'équipe » de « Temps et absences » (RG-GTA-222, D-712) : une ligne par personne active, réservée au RH_ADMIN en vue RH.
 * Régime en vigueur, soldes CP et RTT du fichier, repos théoriques du forfait (indicatif), prochaine absence (date seulement, jamais le type ni le motif).
 * Sans Next.js ni Supabase : le dépôt est injecté.
 */
import type { DateIso } from "@/lib/absences/calendrier";
import { detailReposForfait } from "./regles";
import { regimeAu, type ContexteTT, type LigneTT, type PersonneTT } from "./services";

export interface PersonneEquipe extends PersonneTT { prenom: string; nom: string; poste: string }
export interface DepotEquipe {
  /** Personnes actives (contrat non échu) avec leurs soldes. */
  personnes(): Promise<(PersonneEquipe & { soldeCp: number | null })[]>;
  /** Toutes les lignes de régime, par personne. */
  historiques(): Promise<Map<number, LigneTT[]>>;
  /** Début de la prochaine absence validée (>= aujourd'hui) par personne ; télétravail exclu. */
  prochainesAbsences(depuis: DateIso): Promise<Map<number, DateIso>>;
}
export type ContexteEquipe = Omit<ContexteTT, "depot"> & { depot: DepotEquipe };

export interface LigneEquipe {
  id: number; prenom: string; nom: string; poste: string; regime: "Horaire" | "Forfait jours"; heures: string;
  cp: number | null; rtt: number | null; reposForfait: number | null; reposDetail: string | null; prochaineAbsence: DateIso | null;
}

export async function equipeRh(c: ContexteEquipe): Promise<{ statut: "ok"; lignes: LigneEquipe[] } | { statut: "refuse" }> {
  if (c.moi.profil !== "RH_ADMIN" || c.vue !== "rh") return { statut: "refuse" };
  const [personnes, historiques, prochaines] = await Promise.all([c.depot.personnes(), c.depot.historiques(), c.depot.prochainesAbsences(c.dateRef)]);
  const annee = Number(c.dateRef.slice(0, 4));
  const lignes = personnes.filter((p) => p.id !== c.moi.id).map((p): LigneEquipe => {
    const v = regimeAu(p, historiques.get(p.id) ?? [], c.dateRef);
    const forfait = v.regime === "forfait_jours";
    return {
      id: p.id, prenom: p.prenom, nom: p.nom, poste: p.poste, regime: forfait ? "Forfait jours" : "Horaire",
      heures: forfait ? (v.joursForfait ? `${v.joursForfait} j` : "—") : `${String(v.heuresHebdo ?? 35).replace(".", ",")} h`,
      cp: p.soldeCp, rtt: p.soldeRtt, reposForfait: forfait && v.joursForfait ? detailReposForfait(annee, v.joursForfait).repos : null,
      reposDetail: forfait && v.joursForfait ? (() => { const d = detailReposForfait(annee, v.joursForfait); return `${d.jours} jours − ${d.weekEnds} week-ends − ${d.conges} CP − ${d.feries} fériés ouvrés − ${d.forfait} j de forfait`; })() : null,
      prochaineAbsence: prochaines.get(p.id) ?? null,
    };
  }).sort((a, b) => a.nom.localeCompare(b.nom, "fr") || a.prenom.localeCompare(b.prenom, "fr"));
  return { statut: "ok", lignes };
}
