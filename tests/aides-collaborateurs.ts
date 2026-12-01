/**
 * Aides de test pour la recherche et la fiche : une « base » en mémoire construite à partir du
 * CSV fictif conforme, avec un dépôt, un journal et un limiteur factices (aucun accès réseau).
 */
import { importer, texteConforme } from "./aides";
import type { CandidatRecherche, Noeud, Profil, Vue } from "@/lib/collaborateurs/acces";
import { COLONNES_FICHE, type LigneFiche, type NiveauLecture } from "@/lib/collaborateurs/fiche";
import { COLONNES_LISTE, type LigneListeBrute } from "@/lib/collaborateurs/liste";
import type { Collaborateur } from "@/lib/import/types";
import type { Contexte, Depot, EvenementAcces } from "@/lib/collaborateurs/services";

export const DATE_CONSULTATION = "2026-12-15";

export function baseDepuisCsv(texte = texteConforme()): Collaborateur[] {
  return importer(texte).creations.map(({ ligne: _l, ...c }) => c);
}

export function fabriquerDepot(base: Collaborateur[], lectures: string[] = []): Depot {
  return {
    async structure() {
      lectures.push("structure");
      return base.map((c): Noeud => ({
        id: c.id_collaborateur, idManager: c.id_manager, profil: c.profil_acces,
        dateEmbauche: c.date_embauche, dateFin: c.date_fin_contrat,
      }));
    },
    async candidats(ids, actifsAu) {
      lectures.push("candidats");
      return base
        .filter((c) => ids === null || ids.includes(c.id_collaborateur))
        .filter((c) => !actifsAu || (c.date_embauche <= actifsAu && (c.date_fin_contrat === null || c.date_fin_contrat >= actifsAu)))
        .map((c): CandidatRecherche => ({
          id: c.id_collaborateur, nom: c.nom, prenom: c.prenom, email: c.email, intitulePoste: c.intitule_poste,
          codeService: c.code_service, dateEmbauche: c.date_embauche, dateFin: c.date_fin_contrat,
        }));
    },
    async fiche(id, niveau: NiveauLecture) {
      lectures.push("fiche");
      const c = base.find((x) => x.id_collaborateur === id);
      if (!c) return null;
      // comme la base : seules les colonnes du niveau sont lues
      const voulues = COLONNES_FICHE[niveau].split(",").map((s) => s.trim());
      const ligne: Record<string, unknown> = {};
      for (const k of voulues) ligne[k] = (c as unknown as Record<string, unknown>)[k];
      return ligne as unknown as LigneFiche;
    },
    async liste(ids, niveau) {
      lectures.push("liste");
      const voulues = COLONNES_LISTE[niveau].split(",").map((x) => x.trim());
      return base.filter((c) => ids === null || ids.includes(c.id_collaborateur)).map((c) => {
        const l: Record<string, unknown> = {};
        for (const k of voulues) l[k] = (c as unknown as Record<string, unknown>)[k];
        return l as unknown as LigneListeBrute;
      });
    },
    async nomsManagers(ids) {
      lectures.push("noms");
      return base.filter((c) => ids.includes(c.id_collaborateur)).map((c) => ({ id: c.id_collaborateur, nom: c.nom, prenom: c.prenom, dateEmbauche: c.date_embauche, dateFin: c.date_fin_contrat }));
    },
    async modifier(cible, auteur, estRh, champs) {
      lectures.push("modifier:" + cible);
      const c = base.find((x) => x.id_collaborateur === cible);
      if (!c) return { ok: false, code: "FIC_INTROUVABLE" };
      Object.assign(c as unknown as Record<string, unknown>, champs);
      void auteur; void estRh;
      return { ok: true, champs: Object.keys(champs).length };
    },
    async valeurSensible(id, champ) {
      lectures.push("sensible:" + champ);
      const c = base.find((x) => x.id_collaborateur === id);
      return c ? (c as unknown as Record<string, string | number>)[champ] : null;
    },
    async manager(id) {
      lectures.push("manager");
      const c = base.find((x) => x.id_collaborateur === id);
      return c ? { id: c.id_collaborateur, nom: c.nom, prenom: c.prenom, dateEmbauche: c.date_embauche, dateFin: c.date_fin_contrat } : null;
    },
  };
}

export interface Espions {
  journal: { auteur: number; evenement: EvenementAcces; detail?: string }[];
  lectures: string[];
  vues: Vue[];
  debits: string[];
}

export function contexteDe(
  base: Collaborateur[],
  id: number,
  options: { vue?: unknown; profil?: Profil; limiteDepasseeApres?: number } = {},
): { ctx: Contexte; espions: Espions } {
  const c = base.find((x) => x.id_collaborateur === id)!;
  const espions: Espions = { journal: [], lectures: [], vues: [], debits: [] };
  let compteur = 0;
  const ctx: Contexte = {
    moi: { id, profil: options.profil ?? c.profil_acces },
    vueEnregistree: options.vue,
    dateRef: DATE_CONSULTATION,
    depot: fabriquerDepot(base, espions.lectures),
    journal: { noter: async (auteur, evenement, detail) => { espions.journal.push({ auteur, evenement, detail }); } },
    limiteur: {
      consommer: async (cle, max) => {
        espions.debits.push(cle);
        compteur++;
        return compteur <= (options.limiteDepasseeApres ?? max);
      },
    },
    enregistrerVue: async (v) => { espions.vues.push(v); return true; },
  };
  return { ctx, espions };
}
