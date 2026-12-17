/**
 * Export du tableau de bord des effectifs (D-142, RG-TBRH-21). SERVEUR UNIQUEMENT. Les chiffres sont recalculés par lireTableauEffectifs
 * (rôle et vue relus, filtres relus, seuil de 5) : jamais à partir de chiffres envoyés par le navigateur. Agrégats seulement.
 */
import type { ColonneExport, Preparation } from "@/lib/export/moteur";
import { CLES_FILTRE, LIBELLE_FILTRE, lignesExportEffectifs, valeurFiltreLisible } from "./effectifs";
import { lireTableauEffectifs, type ContexteEffectifs } from "./effectifs-service";

export const COLONNES_EFFECTIFS: ColonneExport[] = [{ cle: "tuile", titre: "Rubrique" }, { cle: "libelle", titre: "Intitulé" }, { cle: "valeur", titre: "Valeur" }];

export async function preparerExportEffectifs(ctx: ContexteEffectifs, filtres: Record<string, unknown>): Promise<Preparation> {
  const profil = ctx.moi.profil as "RH_ADMIN" | "MANAGER" | "COLLABORATEUR";
  const id = { auteurId: ctx.moi.id, profil, vue: ctx.vue };
  const r = await lireTableauEffectifs(ctx, filtres);
  if (r.statut !== "ok") return { ok: false, motif: "droits", ...id };
  if (r.tableau.effectif === null) return { ok: true, ...id, vue: "rh", colonnes: COLONNES_EFFECTIFS, lignes: [] }; // trop réduit : « Aucune ligne à exporter »
  // D-630 : aucun filtre dans les données exportées (ils sont dans « Informations ») ; une feuille par rubrique, camemberts pour les répartitions à peu de modalités
  const toutes = lignesExportEffectifs(r.tableau);
  const dateRef = toutes.find((l) => l.tuile === "Filtres" && l.libelle === "Date de référence")?.valeur;
  const lignes = toutes.filter((l) => l.tuile !== "Filtres").map((l) => ({ valeurs: { ...l }, textes: { tuile: l.tuile, libelle: l.libelle, valeur: String(l.valeur) } }));
  const f = r.tableau.filtre;
  return { ok: true, ...id, vue: "rh", colonnes: COLONNES_EFFECTIFS, lignes, trace: Object.fromEntries(Object.entries(f).filter(([, v]) => v.length).map(([k, v]) => [k, v.join(",")])),
    rubriques: { colonne: "tuile", categorie: "libelle", valeur: "valeur", formes: { "Répartition par type de contrat": "secteurs", "Répartition par statut": "secteurs", "Répartition par temps de travail": "secteurs" } },
    perimetre: "Effectifs de toute l'entreprise (groupes de moins de 5 personnes masqués)", infos: [...(dateRef !== undefined ? ([["Date de référence", String(dateRef)]] as [string, string][]) : []), ...CLES_FILTRE.filter((k) => f[k].length).map((k) => [`Filtre : ${LIBELLE_FILTRE[k]}`, valeurFiltreLisible(k, f[k])] as [string, string])] };
}
