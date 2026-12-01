/**
 * Service du tableau « Effectifs » de l'accueil RH (D-142, RG-TBRH-17 à 21). Sans Next.js ni Supabase : données injectées.
 * Contrôles, dans l'ordre : rôle RH_ADMIN ET vue « rh » (relus par l'appelant) ; débit (D-153 : compteur PROPRE au tableau « Effectifs »,
 * 60 lectures par minute, pour que les clics de filtre ne soient plus bloqués par les 4 cartes d'activité lues à chaque affichage) ;
 * seulement ensuite, lecture. Refus : une seule forme, tracée sans valeur (RG-TBRH-13 inchangée sur ce point).
 * D-142 : ce tableau ACCEPTE des filtres (codes) et un export des agrégats : écart assumé à RG-TBRH-13 (« aucune entrée, aucun export »),
 * compensé par le seuil de 5 personnes appliqué à la population filtrée (RG-TBRH-19).
 */
import { tableauEffectifs, type PersonneEffectif, type TableauEffectifs } from "./effectifs";

/** D-153 : un affichage = 1 lecture ; 60 par minute laissent filtrer librement, le seuil de 5 protégeant les agrégats. */
export const LECTURES_EFFECTIFS_PAR_MINUTE = 60;

export interface ContexteEffectifs {
  moi: { id: number; profil: string };
  vue: string;
  dateRef: string;
  session: string;
  depot: {
    personnesEffectif(): Promise<PersonneEffectif[]>;
    debit(cle: string, max: number): Promise<boolean>;
    tracer(auteur: number, carte: "effectifs", code: "droit" | "debit"): Promise<void>;
  };
}

export async function lireTableauEffectifs(c: ContexteEffectifs, brut: Partial<Record<string, unknown>> = {}): Promise<{ statut: "ok"; tableau: TableauEffectifs } | { statut: "refuse" } | { statut: "limite" }> {
  if (c.moi.profil !== "RH_ADMIN" || c.vue !== "rh") {
    await c.depot.tracer(c.moi.id, "effectifs", "droit").catch(() => undefined);
    return { statut: "refuse" };
  }
  if (!(await c.depot.debit(`tbrheff:${c.session}`, LECTURES_EFFECTIFS_PAR_MINUTE))) return { statut: "limite" };
  return { statut: "ok", tableau: tableauEffectifs(await c.depot.personnesEffectif(), brut, c.dateRef) };
}
