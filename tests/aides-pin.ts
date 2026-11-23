/** Aides de test de People Insights : même monde en mémoire que le tableau de bord RH (fichier fictif conforme, aucune donnée réelle). */
import type { BlocTrace, CodeRefusPin, ContextePin } from "@/lib/people-insights/services";
import { mondeTbrh, type MondeTbrh } from "./aides-tbrh";

export interface MondePin extends MondeTbrh {
  tracesPin: { auteur: number; bloc: BlocTrace; code: CodeRefusPin }[];
  /** Fiches (dates, contrat, service) telles que le dépôt les sert. */
  depot_personnes: () => Promise<import("@/lib/tableau-de-bord-rh/calculs").PersonneTbrh[]>;
  ctxPin: (id: number, date?: string, vue?: ContextePin["vue"], session?: string) => ContextePin;
}

export function mondePin(modifs: Parameters<typeof mondeTbrh>[0] = {}, supprimes: number[] = []): MondePin {
  const m = mondeTbrh(modifs, supprimes) as MondePin;
  m.tracesPin = [];
  m.depot_personnes = () => m.ctx(1091).depot.personnes();
  m.ctxPin = (id, date, vue, session) => {
    const t = m.ctx(id, date, vue, session);
    return {
      moi: t.moi, vue: t.vue, dateRef: t.dateRef, session: t.session, absences: t.absences,
      depot: {
        personnes: () => t.depot.personnes(), debit: (cle, max) => t.depot.debit(cle, max),
        async tracerPin(auteur, bloc, code) { m.tracesPin.push({ auteur, bloc, code }); },
      },
    };
  };
  return m;
}
