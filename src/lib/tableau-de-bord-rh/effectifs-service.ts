/**
 * Service du tableau « Effectifs » de l'accueil RH (D-142, RG-TBRH-17 à 21). Sans Next.js ni Supabase : données injectées.
 * Contrôles, dans l'ordre : rôle RH_ADMIN ET vue « rh » (relus par l'appelant) ; débit (même compteur que le tableau de bord RH) ;
 * seulement ensuite, lecture. Refus : une seule forme, tracée sans valeur (RG-TBRH-13 inchangée sur ce point).
 * D-142 : ce tableau ACCEPTE des filtres (codes) et un export des agrégats : écart assumé à RG-TBRH-13 (« aucune entrée, aucun export »),
 * compensé par le seuil de 5 personnes appliqué à la population filtrée (RG-TBRH-19).
 */
import { LECTURES_PAR_MINUTE } from "./services";
import { tableauEffectifs, type PersonneEffectif, type TableauEffectifs } from "./effectifs";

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
  if (!(await c.depot.debit(`tbrh:${c.session}`, LECTURES_PAR_MINUTE))) return { statut: "limite" };
  return { statut: "ok", tableau: tableauEffectifs(await c.depot.personnesEffectif(), brut, c.dateRef) };
}
