/** Aides de test des absences : personnes et soldes tirés du CSV fictif conforme (aucune donnée réelle). */
import { baseDepuisCsv } from "./aides-collaborateurs";
import type { PersonneAbs } from "@/lib/absences/valideur";
import type { ContexteControle, TypeContrat } from "@/lib/absences/regles";
import type { Collaborateur } from "@/lib/import/types";

export const base: Collaborateur[] = baseDepuisCsv();
export const fiche = (id: number): Collaborateur => {
  const c = base.find((x) => x.id_collaborateur === id);
  if (!c) throw new Error(`fiche ${id} absente du fichier`);
  return c;
};

export const personnes = (modifs: Record<number, Partial<PersonneAbs>> = {}): Map<number, PersonneAbs> =>
  new Map(
    base.map((c): [number, PersonneAbs] => [
      c.id_collaborateur,
      {
        id: c.id_collaborateur, idManager: c.id_manager, profil: c.profil_acces, dateEmbauche: c.date_embauche, dateFin: c.date_fin_contrat,
        codeService: c.code_service, typeContrat: c.type_contrat, ...modifs[c.id_collaborateur],
      },
    ]),
  );

/** Contexte de contrôle d'envoi pour une personne du fichier, à une date donnée. */
export function contexteControle(id: number, aujourdhui: string, partiel: Partial<ContexteControle> = {}): ContexteControle {
  const c = fiche(id);
  return {
    typeContrat: c.type_contrat as TypeContrat, dateEmbauche: c.date_embauche, dateFinContrat: c.date_fin_contrat, aujourdhui,
    existantes: [], soldes: { cp: c.solde_cp, rtt: c.solde_rtt }, ...partiel,
  };
}
