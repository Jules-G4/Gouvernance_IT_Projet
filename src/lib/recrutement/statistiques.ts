/**
 * Statistiques de recrutement (RG-REC-35 à 39 ; D-140, RG-STA-01 à 06) : RH_ADMIN actif en vue RH seulement, calculées par le serveur À LA DEMANDE.
 * Agrégats uniquement : aucun nom, e-mail, note ni motif. Export des AGRÉGATS seulement (D-140, RG-STA-06 : remplace « aucun export » de S-REC-19
 * pour les statistiques ; l'export des candidats reste celui de RG-EXP-05).
 * RG-REC-125 (D-292) : qualité du recrutement (rétention à 90 jours, satisfaction d'intégration, par source).
 * RG-REC-122 (D-284) : goulots du tunnel (durée moyenne par étape, candidatures en cours, goulot principal).
 * Filtres (RG-STA-01 à 04) : services, offres, statuts, période du … au … ; choix du navigateur relus par `lireFiltreStats`.
 */
import { coutParRecrutement, delaiParSource, type DelaiSource } from "./delai-cout-regles";
import { dateDuJourParis } from "@/lib/import/outils";
import { admin, refuse, tracerRefus, type CtxRec, type Refus } from "./contexte";
import {
  colonnesAtteintes, delaisMoyens, repartitionSources, tauxConversion,
  type Moyenne,
} from "./regles";
import {
  dansPeriode, lireFiltreStats, moisDansPeriode, offreRetenue, periodePrecedente, recrutementsParMoisPeriode, SERVICES_STATS, variationPourcent,
  type FiltreStats, type FiltreStatsBrut,
} from "./statistiques-regles";
import { goulots, passagesCarte } from "./goulots-regles";
import { delaiPremiereAction, type EvenementPA } from "./premiere-action-regles";
import { equiteParSource } from "./equite-regles";
import { qualiteRecrutement, type QualiteVue } from "./qualite-regles";

export interface StatistiquesVue {
  calculeesLe: string;
  offresActives: number;
  /** RG-STA-05 : chiffres clés du tableau de bord. */
  cles: { candidatures: number; recrutements: number; delaiMoyen: number | null; tauxGlobal: number | null };
  /** D-313 (idée 18) : mêmes chiffres clés sur la période précédente de même durée, et variation en % (null = rien à comparer). */
  precedent?: { du: string; au: string; cles: { candidatures: number; recrutements: number; delaiMoyen: number | null; tauxGlobal: number | null }; variations: { candidatures: number | null; recrutements: number | null; delaiMoyen: number | null; tauxGlobal: number | null } };
  parOffre: { id: string; intitule: string; service: string; statut: string; candidatures: number }[];
  delais: { parPoste: Moyenne[]; parService: Moyenne[]; global: { moyenne: number; offres: number } | null; exclues: { intitule: string; codeService: string }[] };
  taux: ReturnType<typeof tauxConversion>;
  /** RG-REC-122 (D-284) : goulots du tunnel (agrégats). */ goulots: ReturnType<typeof goulots>;
  /** RG-REC-125 (D-292) : qualité du recrutement (agrégats). */ qualite: QualiteVue;
  /** D-318 (RG-STA-09) : taux de passage par source (agrégats, 5 candidatures au moins). */ equite?: ReturnType<typeof equiteParSource>;
  /** D-303 : délai par source (RG-REC-129) et coût par recrutement (RG-REC-130). */ delaiSources: { lignes: DelaiSource[]; insuffisantes: number }; /** D-392 : délai de première action RH (médiane en jours, taille de l'échantillon). */ premiereAction?: { medianeJours: number | null; echantillon: number }; cout: { moyen: number | null; offresComptees: number; offresSansCout: number };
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
  const [o, c, h, t, ob, qs, cl] = await Promise.all([
    a.from("offres_emploi").select("id, intitule, code_service, statut, date_publication").limit(2000),
    a.from("candidatures").select("id, offre_id, source, colonne, integre_le, date_candidature, collaborateur_id").limit(20000),
    a.from("historique_candidature").select("candidature_id, evenement, colonne_depart, colonne_arrivee, cree_le").order("id", { ascending: true }).limit(100000),
    // RG-CAR-20 point 3 : les candidatures purgées ou effacées restent comptées par leur trace anonyme (source, mois), sans donnée personnelle
    a.from("carriere_traces_anonymes").select("offre_id, source, mois, nombre").limit(20000),
    // RG-REC-125 (D-292) : arrivée, fiche créée et questionnaire de chaque recrue ; fin de contrat des collaborateurs (pour la rétention)
    a.from("onboardings").select("id, candidature_id, date_arrivee, id_collaborateur").limit(5000),
    a.from("onboarding_questionnaires").select("onboarding_id, reponses").limit(5000),
    a.from("collaborateurs").select("id_collaborateur, date_fin_contrat").limit(5000),
  ]);
  // D-303 (RG-REC-130) : coût saisi par offre ; lecture tolérante (colonne absente tant que la migration 29 n'est pas appliquée)
  const couts = await a.from("offres_emploi").select("id, cout_diffusion").limit(2000).then((x) => (x.error ? [] : (x.data ?? []) as { id: string; cout_diffusion: number | string | null }[]), () => []);
  if (o.error) throw new Error("offres");
  const offres = (o.data ?? []) as { id: string; intitule: string; code_service: string | null; statut: string; date_publication: string | null }[];
  if (c.error) throw new Error("cartes");
  if (h.error) throw new Error("historique");
  if (t.error) throw new Error("traces");
  if (ob.error || qs.error || cl.error) throw new Error("qualite");

  const horsBrouillon = offres.filter((x) => x.statut !== "brouillon");
  const { filtre, message } = lireFiltreStats(brut, new Set(horsBrouillon.map((x) => x.id)), ctx.dateRef);
  // RG-STA-04 : offres retenues par les filtres (jamais les brouillons, RG-REC-37)
  const retenues = horsBrouillon.filter((x) => offreRetenue(x, filtre));
  const idsRetenus = new Set(retenues.map((x) => x.id));
  // RG-STA-02 : une candidature compte si sa DATE DE CANDIDATURE est dans la période
  const cartesBrutes = (c.data ?? []) as { id: string; offre_id: string; source: string; colonne: string; integre_le: string | null; date_candidature: string; collaborateur_id?: number | null }[];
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
  // RG-REC-125 (D-292) : mêmes recrutements que le chiffre clé (offres retenues, intégration dans la période)
  const obParCarte = new Map(((ob.data ?? []) as { id: string; candidature_id: string; date_arrivee: string; id_collaborateur: number | null }[]).map((x) => [x.candidature_id, x]));
  const repParOb = new Map(((qs.data ?? []) as { onboarding_id: string; reponses: number[] }[]).map((x) => [x.onboarding_id, x.reponses]));
  const finParCollab = new Map(((cl.data ?? []) as { id_collaborateur: number; date_fin_contrat: string | null }[]).map((x) => [x.id_collaborateur, x.date_fin_contrat]));
  const recrues = cartesBrutes
    .filter((x) => idsRetenus.has(x.offre_id) && x.colonne === "Intégré" && x.integre_le && dansPeriode(dateDuJourParis(new Date(x.integre_le)), filtre))
    .flatMap((x) => {
      const o2 = obParCarte.get(x.id);
      if (!o2) return [];
      const idc = o2.id_collaborateur ?? x.collaborateur_id ?? null;
      return [{ source: x.source, arrivee: o2.date_arrivee, finContrat: idc === null ? null : finParCollab.get(idc) ?? null, reponses: repParOb.get(o2.id) ?? null }];
    });
  const qualite = qualiteRecrutement(recrues, ctx.dateRef);
  // D-303 (RG-REC-129) : mêmes recrutements que le chiffre clé ; (RG-REC-130) recrues par offre ÷ coût saisi
  const integresPeriode = cartesBrutes.filter((x) => idsRetenus.has(x.offre_id) && x.colonne === "Intégré" && x.integre_le && dansPeriode(dateDuJourParis(new Date(x.integre_le)), filtre));
  const delaiSources = delaiParSource(integresPeriode.map((x) => ({ source: x.source, dateCandidature: x.date_candidature, dateIntegre: dateDuJourParis(new Date(x.integre_le!)) })));
  const recruesParOffre = new Map<string, number>();
  for (const x of integresPeriode) recruesParOffre.set(x.offre_id, (recruesParOffre.get(x.offre_id) ?? 0) + 1);
  const coutParOffre = new Map(couts.map((x) => [x.id, x.cout_diffusion === null ? null : Number(x.cout_diffusion)]));
  const cout = coutParRecrutement([...recruesParOffre].map(([id, n]) => ({ recrues: n, cout: coutParOffre.get(id) ?? null })));
  // D-313 (idée 18) : mêmes calculs sur la période précédente (même filtre, même durée), pour lire la tendance
  const pp = periodePrecedente(filtre.du, filtre.au);
  const cartesP = cartesBrutes.filter((x) => idsRetenus.has(x.offre_id) && dansPeriode(x.date_candidature, pp));
  const tracesP = ((t.data ?? []) as { offre_id: string; source: string; mois: string; nombre: number }[]).filter((x) => idsRetenus.has(x.offre_id) && moisDansPeriode(x.mois, pp));
  const integreP = cartesBrutes
    .filter((x) => idsRetenus.has(x.offre_id) && x.colonne === "Intégré" && x.integre_le)
    .map((x) => ({ offre: x.offre_id, jour: dateDuJourParis(new Date(x.integre_le!)) }))
    .filter((x) => dansPeriode(x.jour, pp));
  const integreParOffreP = new Map<string, string>();
  for (const x of integreP) integreParOffreP.set(x.offre, x.jour);
  const delaisP = delaisMoyens(retenues.filter((x) => x.statut === "pourvue" && x.date_publication && integreParOffreP.has(x.id))
    .map((x) => ({ intitule: x.intitule, codeService: x.code_service ?? "", datePublication: x.date_publication!, dateIntegre: integreParOffreP.get(x.id)! })));
  const tauxP = tauxConversion(cartesP.map((x) => colonnesAtteintes(parCarte.get(x.id) ?? [])));
  const nouveauxP = tauxP[0]?.depart ?? 0;
  const clesP = {
    candidatures: sourcesAvecTraces(cartesP.map((x) => x.source), tracesP).total,
    recrutements: integreP.length,
    delaiMoyen: delaisP.global?.moyenne ?? null,
    tauxGlobal: nouveauxP === 0 ? null : Math.round(((tauxP[tauxP.length - 1]?.arrivee ?? 0) / nouveauxP) * 1000) / 10,
  };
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
      precedent: {
        ...pp, cles: clesP,
        variations: {
          candidatures: variationPourcent(sources.total, clesP.candidatures), recrutements: variationPourcent(integreParCarte.length, clesP.recrutements),
          delaiMoyen: variationPourcent(delais.global?.moyenne ?? null, clesP.delaiMoyen), tauxGlobal: variationPourcent(nouveaux === 0 ? null : Math.round((integres / nouveaux) * 1000) / 10, clesP.tauxGlobal),
        },
      },
      parOffre: retenues.map((x) => ({ id: x.id, intitule: x.intitule, service: x.code_service ?? "", statut: x.statut, candidatures: compte.get(x.id) ?? 0 })).sort((p, q) => p.intitule.localeCompare(q.intitule, "fr")),
      delais,
      taux,
      goulots: goulotsVue,
      qualite,
      equite: equiteParSource(cartes.map((x) => ({ source: x.source, atteintes: colonnesAtteintes(parCarte.get(x.id) ?? []) }))),
      delaiSources,
      premiereAction: delaiPremiereAction(cartes.map((x) => ({ id: x.id, creeLe: x.date_candidature as string })), (h.data ?? []) as EvenementPA[]),
      cout,
      sources,
      mois: { valeurs: mois, total: mois.reduce((p, q) => p + q.valeur, 0) },
      filtre,
      message,
      offres: horsBrouillon.map((x) => ({ id: x.id, intitule: x.intitule, service: x.code_service ?? "" })).sort((p, q) => p.intitule.localeCompare(q.intitule, "fr")),
      services: SERVICES_STATS.map((x) => ({ code: x.code, libelle: x.libelle })),
    },
  };
}
