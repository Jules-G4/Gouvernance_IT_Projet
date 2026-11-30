/**
 * Statistiques de recrutement (RG-REC-35 à 39) : RH_ADMIN actif en vue RH seulement, calculées par le serveur À LA DEMANDE.
 * Agrégats uniquement : aucun nom, e-mail, note ni motif. Aucun export (S-REC-19).
 */
import { dateDuJourParis } from "@/lib/import/outils";
import { admin, idOpaque, refuse, tracerRefus, type CtxRec, type Refus } from "./contexte";
import {
  colonnesAtteintes, delaisMoyens, recrutementsParMois, repartitionSources, tauxConversion,
  type Moyenne,
} from "./regles";

export interface StatistiquesVue {
  calculeesLe: string;
  offresActives: number;
  parOffre: { id: string; intitule: string; statut: string; candidatures: number }[];
  delais: { parPoste: Moyenne[]; parService: Moyenne[]; global: { moyenne: number; offres: number } | null; exclues: { intitule: string; codeService: string }[] };
  taux: ReturnType<typeof tauxConversion>;
  sources: { total: number; lignes: ReturnType<typeof repartitionSources> };
  mois: { annee: number; valeurs: number[]; total: number };
  filtre: { offre: string | null; annee: number };
  offres: { id: string; intitule: string }[];
}

function sourcesAvecTraces(sources: string[], traces: { source: string; nombre: number }[]) {
  const toutes = [...sources, ...traces.flatMap((x) => Array.from({ length: Number(x.nombre) }, () => x.source))];
  return { total: toutes.length, lignes: repartitionSources(toutes) };
}

export async function statistiques(ctx: CtxRec, offreBrute: unknown, anneeBrute: unknown): Promise<{ statut: "ok"; stats: StatistiquesVue } | Refus> {
  if (!ctx.estRh) { await tracerRefus(ctx, "statistiques_page", null, null); return refuse; }
  const a = admin();
  const o = await a.from("offres_emploi").select("id, intitule, code_service, statut, date_publication").limit(2000);
  if (o.error) throw new Error("offres");
  const offres = o.data ?? [];
  const c = await a.from("candidatures").select("id, offre_id, source, colonne, integre_le").limit(20000);
  if (c.error) throw new Error("cartes");
  const h = await a.from("historique_candidature").select("candidature_id, evenement, colonne_depart, colonne_arrivee").limit(100000);
  if (h.error) throw new Error("historique");
  // RG-CAR-20 point 3 : les candidatures purgées ou effacées restent comptées par leur trace anonyme (source, mois), sans donnée personnelle
  const t = await a.from("carriere_traces_anonymes").select("offre_id, source, nombre").limit(20000);
  if (t.error) throw new Error("traces");
  const offre = idOpaque(offreBrute) && offres.some((x) => x.id === offreBrute) ? (offreBrute as string) : null;
  const anneeDef = Number(ctx.dateRef.slice(0, 4));
  const annee = anneeBrute === "2026" || anneeBrute === 2026 ? 2026 : anneeBrute === "2027" || anneeBrute === 2027 ? 2027 : anneeDef === 2026 || anneeDef === 2027 ? anneeDef : 2027;
  // RG-REC-37, 38 : toutes les candidatures des offres hors brouillon, avec filtre par offre
  const horsBrouillon = new Set(offres.filter((x) => x.statut !== "brouillon").map((x) => x.id as string));
  const cartes = (c.data ?? []).filter((x) => horsBrouillon.has(x.offre_id) && (offre === null || x.offre_id === offre));
  const parCarte = new Map<string, { colonneDepart: string | null; colonneArrivee: string }[]>();
  // D-124 : une correction de coordonnées ou un effacement de CV n'est pas un mouvement dans le Kanban : jamais compté dans les taux de conversion
  for (const l of (h.data ?? []).filter((x) => x.evenement !== "coordonnees_corrigees" && x.evenement !== "cv_efface")) parCarte.set(l.candidature_id, [...(parCarte.get(l.candidature_id) ?? []), { colonneDepart: l.colonne_depart, colonneArrivee: l.colonne_arrivee }]);
  const compte = new Map<string, number>();
  for (const x of c.data ?? []) compte.set(x.offre_id, (compte.get(x.offre_id) ?? 0) + 1);
  // RG-REC-36 : offres Pourvues ; date d'intégration = jour de Paris du passage en « Intégré »
  const integreParOffre = new Map<string, string>();
  for (const x of c.data ?? []) if (x.colonne === "Intégré" && x.integre_le) integreParOffre.set(x.offre_id, dateDuJourParis(new Date(x.integre_le)));
  const pourvues = offres.filter((x) => x.statut === "pourvue" && x.date_publication && integreParOffre.has(x.id))
    .map((x) => ({ intitule: x.intitule as string, codeService: x.code_service as string, datePublication: x.date_publication as string, dateIntegre: integreParOffre.get(x.id)! }));
  const mois = recrutementsParMois([...integreParOffre.values()], annee);
  return {
    statut: "ok",
    stats: {
      calculeesLe: new Date().toISOString(),
      offresActives: offres.filter((x) => x.statut === "publiee").length,
      parOffre: offres.map((x) => ({ id: x.id as string, intitule: x.intitule as string, statut: x.statut as string, candidatures: compte.get(x.id) ?? 0 })).sort((p, q) => p.intitule.localeCompare(q.intitule, "fr")),
      delais: delaisMoyens(pourvues),
      taux: tauxConversion(cartes.map((x) => colonnesAtteintes(parCarte.get(x.id) ?? []))),
      sources: sourcesAvecTraces(cartes.map((x) => x.source as string), (t.data ?? []).filter((x) => horsBrouillon.has(x.offre_id) && (offre === null || x.offre_id === offre))),
      mois: { annee, valeurs: mois, total: mois.reduce((p, q) => p + q, 0) },
      filtre: { offre, annee },
      offres: offres.filter((x) => x.statut !== "brouillon").map((x) => ({ id: x.id as string, intitule: x.intitule as string })),
    },
  };
}
