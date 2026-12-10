/**
 * Export des statistiques de recrutement (D-140, RG-STA-06). SERVEUR UNIQUEMENT.
 * Les chiffres sont RECALCULÉS par `statistiques` avec les droits de la personne (RH_ADMIN en vue RH) et ses filtres relus côté serveur :
 * jamais à partir de chiffres envoyés par le navigateur. Agrégats seulement : aucun nom, e-mail, note ni motif (RG-REC-35 point 4 inchangé
 * pour les données nominatives). Colonnes en liste fermée, une liste par tableau ; « stats-tout » rassemble tous les tableaux en une feuille.
 */
import type { ColonneExport, LigneExport, Preparation } from "@/lib/export/moteur";
import type { CtxRec } from "./contexte";
import { LIBELLE_STATUT, type StatutOffre } from "./regles";
import { statistiques, type StatistiquesVue } from "./statistiques";
import type { FiltreStatsBrut } from "./statistiques-regles";

export const TABLEAUX_STATS = ["stats-tout", "stats-offres", "stats-delais", "stats-conversion", "stats-sources", "stats-mois"] as const;
export type TableauStats = (typeof TABLEAUX_STATS)[number];
export const estTableauStats = (t: string): t is TableauStats => (TABLEAUX_STATS as readonly string[]).includes(t);

export const COLONNES_STATS: Record<TableauStats, ColonneExport[]> = {
  "stats-tout": [{ cle: "section", titre: "Tableau" }, { cle: "libelle", titre: "Libellé" }, { cle: "valeur", titre: "Valeur" }, { cle: "detail", titre: "Détail" }],
  "stats-offres": [{ cle: "offre", titre: "Offre" }, { cle: "service", titre: "Service" }, { cle: "statut", titre: "Statut" }, { cle: "nb", titre: "Candidatures reçues" }],
  "stats-delais": [{ cle: "groupe", titre: "Regroupement" }, { cle: "cle", titre: "Poste ou service" }, { cle: "moyenne", titre: "Délai moyen (jours)", format: "decimal" }, { cle: "offres", titre: "Offres pourvues" }],
  "stats-conversion": [{ cle: "etape", titre: "Étape" }, { cle: "depart", titre: "Ont atteint l'étape" }, { cle: "arrivee", titre: "Ont atteint la suivante" }, { cle: "taux", titre: "Taux (%)", format: "decimal" }],
  "stats-sources": [{ cle: "source", titre: "Source" }, { cle: "nb", titre: "Candidatures" }, { cle: "part", titre: "Part (%)", format: "decimal" }],
  "stats-mois": [{ cle: "mois", titre: "Mois" }, { cle: "nb", titre: "Recrutements" }],
};

type Valeurs = Record<string, string | number | null>;
const ligne = (v: Valeurs): LigneExport => ({
  valeurs: v,
  textes: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x === null ? "" : String(x)])),
});

/** Lignes de chaque tableau, dans l'ordre de l'écran. */
export function lignesStats(t: Exclude<TableauStats, "stats-tout">, st: StatistiquesVue): Valeurs[] {
  switch (t) {
    case "stats-offres": return st.parOffre.map((o) => ({ offre: o.intitule, service: o.service, statut: LIBELLE_STATUT[o.statut as StatutOffre] ?? o.statut, nb: o.candidatures }));
    case "stats-delais": return [
      ...st.delais.parPoste.map((d) => ({ groupe: "Par poste", cle: d.cle, moyenne: d.moyenne, offres: d.offres })),
      ...st.delais.parService.map((d) => ({ groupe: "Par service", cle: d.cle, moyenne: d.moyenne, offres: d.offres })),
    ];
    case "stats-conversion": return st.taux.map((x) => ({ etape: `${x.de} → ${x.vers}`, depart: x.depart, arrivee: x.arrivee, taux: x.pourcent }));
    case "stats-sources": return st.sources.lignes.map((l) => ({ source: l.source, nb: l.nombre, part: l.pourcent }));
    case "stats-mois": return st.mois.valeurs.map((m) => ({ mois: m.libelle, nb: m.valeur }));
  }
}

/** « stats-tout » : chiffres clés puis chaque tableau, en format long (une ligne par valeur) : lisible en Excel comme en CSV. */
export function lignesStatsTout(st: StatistiquesVue): Valeurs[] {
  const f = st.filtre;
  const l: Valeurs[] = [
    { section: "Filtres", libelle: "Période", valeur: `du ${f.du.split("-").reverse().join("/")} au ${f.au.split("-").reverse().join("/")}`, detail: "" },
    { section: "Filtres", libelle: "Services", valeur: f.services.join(", ") || "Tous", detail: "" },
    { section: "Filtres", libelle: "Statuts", valeur: f.statuts.map((s) => LIBELLE_STATUT[s]).join(", ") || "Tous (hors brouillon)", detail: "" },
    { section: "Filtres", libelle: "Offres", valeur: f.offres.length ? `${f.offres.length} offre(s) choisie(s)` : "Toutes", detail: "" },
    { section: "Chiffres clés", libelle: "Offres actives", valeur: st.offresActives, detail: "" },
    { section: "Chiffres clés", libelle: "Candidatures reçues", valeur: st.cles.candidatures, detail: "" },
    { section: "Chiffres clés", libelle: "Recrutements", valeur: st.cles.recrutements, detail: "" },
    { section: "Chiffres clés", libelle: "Délai moyen (jours)", valeur: st.cles.delaiMoyen, detail: "" },
    { section: "Chiffres clés", libelle: "Taux de conversion global (%)", valeur: st.cles.tauxGlobal, detail: "Nouveau → Intégré" },
  ];
  for (const o of lignesStats("stats-offres", st)) l.push({ section: "Candidatures reçues par offre", libelle: String(o.offre), valeur: o.nb, detail: `${o.service} · ${o.statut}` });
  for (const d of lignesStats("stats-delais", st)) l.push({ section: `Délai moyen ${String(d.groupe).toLowerCase()}`, libelle: String(d.cle), valeur: d.moyenne, detail: `${d.offres} offre(s)` });
  for (const x of lignesStats("stats-conversion", st)) l.push({ section: "Taux de conversion (%)", libelle: String(x.etape), valeur: x.taux, detail: `${x.arrivee} / ${x.depart}` });
  for (const x of lignesStats("stats-sources", st)) l.push({ section: "Sources", libelle: String(x.source), valeur: x.nb, detail: x.part === null ? "" : `${x.part} %` });
  for (const x of lignesStats("stats-mois", st)) l.push({ section: "Recrutements par mois", libelle: String(x.mois), valeur: x.nb, detail: "" });
  return l;
}

export async function preparerExportStats(ctx: CtxRec, t: TableauStats, filtres: FiltreStatsBrut | undefined): Promise<Preparation> {
  const id = { auteurId: ctx.moi.id, profil: ctx.moi.profil, vue: ctx.vue };
  if (!ctx.estRh) return { ok: false, motif: "droits", ...id };
  const r = await statistiques(ctx, filtres ?? {});
  if (r.statut !== "ok") return { ok: false, motif: "droits", ...id };
  const lignes = (t === "stats-tout" ? lignesStatsTout(r.stats) : lignesStats(t, r.stats)).map(ligne);
  const f = r.stats.filtre;
  // Trace : codes seulement (période, services, statuts, nombre d'offres), jamais un intitulé
  return {
    ok: true, ...id, vue: "rh", colonnes: COLONNES_STATS[t], lignes,
    trace: { du: f.du, au: f.au, services: f.services.join(","), statuts: f.statuts.join(","), offres: String(f.offres.length) },
    // D-212 : filtres exacts en clair, dans la feuille « Informations » seulement
    perimetre: "Offres du recrutement (hors brouillons) selon les filtres ci-dessous",
    infos: [
      ["Période", `du ${f.du.split("-").reverse().join("/")} au ${f.au.split("-").reverse().join("/")}`],
      ["Services", f.services.length ? f.services.join(", ") : "Tous les services"],
      ["Statuts d'offre", f.statuts.length ? f.statuts.join(", ") : "Tous les statuts"],
      ["Offres", f.offres.length ? f.offres.map((id) => r.stats.offres.find((o) => o.id === id)?.intitule ?? id).join(", ") : "Toutes les offres"],
    ],
  };
}
