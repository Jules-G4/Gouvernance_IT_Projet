/**
 * Statistiques de recrutement (RG-REC-35 à 39 ; D-140, RG-STA-01 à 06) : RH_ADMIN actif en vue RH seulement, calculées par le serveur À LA DEMANDE.
 * Agrégats uniquement : aucun nom, e-mail, note ni motif. Export des AGRÉGATS seulement (D-140, RG-STA-06 : remplace « aucun export » de S-REC-19
 * pour les statistiques ; l'export des candidats reste celui de RG-EXP-05).
 * RG-REC-122 (D-284) : goulots du tunnel (durée moyenne par étape, candidatures en cours, goulot principal).
 * Filtres (RG-STA-01 à 04) : services, offres, statuts, période du … au … ; choix du navigateur relus par `lireFiltreStats`.
 */
import { dateDuJourParis } from "@/lib/import/outils";
import { admin, refuse, tracerRefus, type CtxRec, type Refus } from "./contexte";
import {
  colonnesAtteintes, delaisMoyens, repartitionSources, tauxConversion,
  type Moyenne,
} from "./regles";
import {
  dansPeriode, lireFiltreStats, moisDansPeriode, offreRetenue, recrutementsParMoisPeriode, SERVICES_STATS,
  type FiltreStats, type FiltreStatsBrut,
} from "./statistiques-regles";
import { goulots, passagesCarte } from "./goulots-regles";

export interface StatistiquesVue {
  calculeesLe: string;
  offresActives: number;
  /** RG-STA-05 : chiffres clés du tableau de bord. */
  cles: { candidatures: number; recrutements: number; delaiMoyen: number | null; tauxGlobal: number | null };
  parOffre: { id: string; intitule: string; service: string; statut: string; candidatures: number }[];
  delais: { parPoste: Moyenne[]; parService: Moyenne[]; global: { moyenne: number; offres: number } | null; exclues: { intitule: string; codeService: string }[] };
  taux: ReturnType<typeof tauxConversion>;
  /** RG-REC-122 (D-284) : goulots du tunnel (agrégats). */ goulots: ReturnType<typeof goulots>;
  sources: { total: number; lignes: ReturnType<typeof repartitionSources> };
  mois: { valeurs: { mois: string; libelle: string; valeur: number }[]; total: number };
  filtre: FiltreStats;
  /** Message si une date saisie n'a pas pu être prise (RG-STA-02). */
  message: string | null;
  offres: { id: string; intitule: string; service: string }[];
  services: { code: string; libelle: string }[];
}

function sourcesAvecTraces(sources: string[], traces: { source: string; nombre: number }[]) {
  const toutes = [...sources, ...traces.flatMap((x) => Array.from({ length: Number(x.nombre) }, () => x.source))];
  return { total: toutes.length, lignes: repartitionSources(toutes) };
}

export async function statistiques(ctx: CtxRec, brut: FiltreStatsBrut = {}): Promise<{ statut: "ok"; stats: StatistiquesVue } | Refus> {
  if (!ctx.estRh) { await tracerRefus(ctx, "statistiques_page", null, null); return refuse; }
  const a = admin();
  // D-212 (rapidité) : les quatre lectures indépendantes partent ensemble
  const [o, c, h, t] = await Promise.all([
    a.from("offres_emploi").select("id, intitule, code_service, statut, date_publication").limit(2000),
    a.from("candidatures").select("id, offre_id, source, colonne, integre_le, date_candidature").limit(20000),
    a.from("historique_candidature").select("candidature_id, evenement, colonne_depart, colonne_arrivee, cree_le").order("id", { ascending: true }).limit(100000),
    // RG-CAR-20 point 3 : les candidatures purgées ou effacées restent comptées par leur trace anonyme (source, mois), sans donnée personnelle
    a.from("carriere_traces_anonymes").select("offre_id, source, mois, nombre").limit(20000),
  ]);
  if (o.error) throw new Error("offres");
  const offres = (o.data ?? []) as { id: string; intitule: string; code_service: string | null; statut: string; date_publication: string | null }[];
  if (c.error) throw new Error("cartes");
  if (h.error) throw new Error("historique");
  if (t.error) throw new Error("traces");

  const horsBrouillon = offres.filter((x) => x.statut !== "brouillon");
  const { filtre, message } = lireFiltreStats(brut, new Set(horsBrouillon.map((x) => x.id)), ctx.dateRef);
  // RG-STA-04 : offres retenues par les filtres (jamais les brouillons, RG-REC-37)
  const retenues = horsBrouillon.filter((x) => offreRetenue(x, filtre));
  const idsRetenus = new Set(retenues.map((x) => x.id));
  // RG-STA-02 : une candidature compte si sa DATE DE CANDIDATURE est dans la période
  const cartesBrutes = (c.data ?? []) as { id: string; offre_id: string; source: string; colonne: string; integre_le: string | null; date_candidature: string }[];
  const cartes = cartesBrutes.filter((x) => idsRetenus.has(x.offre_id) && dansPeriode(x.date_candidature, filtre));
  const traces = ((t.data ?? []) as { offre_id: string; source: string; mois: string; nombre: number }[]).filter((x) => idsRetenus.has(x.offre_id) && moisDansPeriode(x.mois, filtre));
  const parCarte = new Map<string, { colonneDepart: string | null; colonneArrivee: string; jour: string }[]>();
  // D-124 : une correction de coordonnées ou un effacement de CV n'est pas un mouvement dans le Kanban : jamais compté dans les taux de conversion
  for (const l of (h.data ?? []).filter((x) => x.evenement !== "coordonnees_corrigees" && x.evenement !== "cv_efface")) parCarte.set(l.candidature_id, [...(parCarte.get(l.candidature_id) ?? []), { colonneDepart: l.colonne_depart, colonneArrivee: l.colonne_arrivee, jour: l.cree_le ? dateDuJourParis(new Date(l.cree_le)) : "" }]);
  const compte = new Map<string, number>();
  for (const x of cartes) compte.set(x.offre_id, (compte.get(x.offre_id) ?? 0) + 1);
  for (const x of traces) compte.set(x.offre_id, (compte.get(x.offre_id) ?? 0) + Number(x.nombre));
  // RG-REC-36, RG-STA-02 : date d'intégration = jour de Paris du passage en « Intégré » ; un recrutement compte si cette date est dans la période
  const integreParCarte = cartesBrutes
    .filter((x) => idsRetenus.has(x.offre_id) && x.colonne === "Intégré" && x.integre_le)
    .map((x) => ({ offre: x.offre_id, jour: dateDuJourParis(new Date(x.integre_le!)) }))
    .filter((x) => dansPeriode(x.jour, filtre));
  const integreParOffre = new Map<string, string>();
  for (const x of integreParCarte) integreParOffre.set(x.offre, x.jour);
  const pourvues = retenues.filter((x) => x.statut === "pourvue" && x.date_publication && integreParOffre.has(x.id))
    .map((x) => ({ intitule: x.intitule, codeService: x.code_service ?? "", datePublication: x.date_publication!, dateIntegre: integreParOffre.get(x.id)! }));
  const mois = recrutementsParMoisPeriode(integreParCarte.map((x) => x.jour), filtre);
  const taux = tauxConversion(cartes.map((x) => colonnesAtteintes(parCarte.get(x.id) ?? [])));
  const delais = delaisMoyens(pourvues);
  // RG-REC-122 (D-284) : goulots du tunnel (mêmes candidatures et mêmes mouvements que les taux de conversion)
  const goulotsVue = goulots(cartes.map((x) => passagesCarte(x.date_candidature, (parCarte.get(x.id) ?? []).filter((l) => l.jour).map((l) => ({ jour: l.jour, vers: l.colonneArrivee })), ctx.dateRef)), taux);
  const sources = sourcesAvecTraces(cartes.map((x) => x.source), traces);
  const nouveaux = taux[0]?.depart ?? 0;
  const integres = taux[taux.length - 1]?.arrivee ?? 0;
  return {
    statut: "ok",
    stats: {
      calculeesLe: new Date().toISOString(),
      offresActives: retenues.filter((x) => x.statut === "publiee").length,
      cles: {
        candidatures: sources.total,
        recrutements: integreParCarte.length,
        delaiMoyen: delais.global?.moyenne ?? null,
        // RG-STA-05 : taux global = candidatures arrivées en « Intégré » ÷ candidatures entrées en « Nouveau », arrondi à 0,1 %
        tauxGlobal: nouveaux === 0 ? null : Math.round((integres / nouveaux) * 1000) / 10,
      },
      parOffre: retenues.map((x) => ({ id: x.id, intitule: x.intitule, service: x.code_service ?? "", statut: x.statut, candidatures: compte.get(x.id) ?? 0 })).sort((p, q) => p.intitule.localeCompare(q.intitule, "fr")),
      delais,
      taux,
      goulots: goulotsVue,
      sources,
      mois: { valeurs: mois, total: mois.reduce((p, q) => p + q.valeur, 0) },
      filtre,
      message,
      offres: horsBrouillon.map((x) => ({ id: x.id, intitule: x.intitule, service: x.code_service ?? "" })).sort((p, q) => p.intitule.localeCompare(q.intitule, "fr")),
      services: SERVICES_STATS.map((x) => ({ code: x.code, libelle: x.libelle })),
    },
  };
}
