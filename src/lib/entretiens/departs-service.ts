/**
 * Sous-onglet « Départs et compétences critiques » (RG-ENT-84, RG-ENT-85, D-671, matrice 11.13 TAL-05 à 07) : lecture SERVEUR.
 * Même droit que la grille 9-box (RH en vue RH ; manager en vue manager, sa ligne) ; mêmes filtres validés côté serveur.
 * RH : listes nominatives (consultation tracée). Manager : COMPTEURS seulement (1 à 4 masqués), aucun nom ni identifiant dans la réponse.
 * Jamais le collaborateur, jamais sa propre ligne (la population vient de grille9box, qui l'exclut).
 */
import { admin, nomDe, organisation, refuse, tracerRefus, type CtxRec, type Refus } from "./contexte";
import { grille9box, type FiltresTalents } from "./talents";
import { compteurMasque, competencesCritiques, matriceDeparts, NIVEAUX, type EntreeDepart, type Niveau } from "./departs-competences";
import { competencesDuPoste } from "./succession";
import { normaliser } from "@/lib/recherche";

export interface VueDeparts {
  nominatif: boolean;
  /** compteurs[impact][risque] : nombre, ou « masque » (effectif trop petit) pour le manager. */
  compteurs: Record<Niveau, Record<Niveau, number | "masque">>;
  /** RH seulement : personnes de la case « Risque élevé × Impact élevé ». Absent pour le manager. */
  critiques?: { id: number; nom: string; service: string; poste: string; signal: string }[];
  /** Nombre de départs critiques : RH exact ; manager masqué sous 5. */
  nbCritiques: number | "masque";
  /** RH seulement (D-701) : personnes de chaque case de la matrice, pour la liste qui s'ouvre au clic. Absent pour le manager. */
  personnes?: Record<Niveau, Record<Niveau, { id: number; nom: string; service: string }[]>>;
  competences: { competence: string; porteurs: string; postesCles?: number; postes?: string[]; noms?: string[] }[];
}

const liste = (t: string | null | undefined) => String(t ?? "").split("|").map((c) => c.trim()).filter(Boolean);

export async function vueDeparts(ctx: CtxRec, service: unknown, filtres?: FiltresTalents): Promise<{ statut: "ok"; vue: VueDeparts } | Refus> {
  // Le droit, le périmètre (ligne du manager ∩ filtre) et l'exclusion de sa propre ligne viennent de la 9-box : un seul endroit à contrôler.
  const g = await grille9box(ctx, service, undefined, filtres);
  if (g.statut !== "ok") { await tracerRefus(ctx, "departs_critiques", null); return refuse; }
  const o = await organisation();
  const a = admin();
  const position = new Map<number, { perfForte: boolean; potentielFort: boolean }>();
  g.grille.cases.forEach((parPot, perf) => parPot.forEach((gens, pot) => gens.forEach((p) => position.set(p.id, { perfForte: perf === 2, potentielFort: pot === 2 })))); 
  const ids = [...position.keys(), ...g.grille.nonPositionnes.map((p) => p.id)];
  const [cles, fiches, offres, souh] = await Promise.all([
    a.from("postes_cles").select("intitule").limit(500),
    a.from("collaborateurs").select("id_collaborateur, competences_cles").limit(5000),
    a.from("offres_emploi").select("intitule, competences").limit(1000),
    a.from("entretien_souhaits").select("entretien_id, type_souhait, horizon").limit(5000),
  ]);
  if (cles.error || fiches.error || offres.error || souh.error) throw new Error("departs");
  const sids = (souh.data ?? []).map((s) => s.entretien_id);
  const ents = sids.length ? await a.from("entretiens").select("id, id_evalue, modifie_le, statut").in("id", sids).neq("statut", "brouillon").limit(5000) : { data: [], error: null };
  if (ents.error) throw new Error("departs");
  const parId = new Map((souh.data ?? []).map((s) => [s.entretien_id, s]));
  const dernier = new Map<number, { le: string; type: string | null; horizon: string | null }>();
  for (const e of ents.data ?? []) {
    const s = parId.get(e.id); if (!s) continue;
    const vu = dernier.get(e.id_evalue);
    if (!vu || e.modifie_le > vu.le) dernier.set(e.id_evalue, { le: e.modifie_le, type: s.type_souhait ?? null, horizon: s.horizon ?? null });
  }
  const postesCles = new Set((cles.data ?? []).map((c) => normaliser(c.intitule)));
  const entrees: EntreeDepart[] = ids.map((id) => ({
    id, finContrat: o.personnes.get(id)?.dateFin ?? null, souhaitType: dernier.get(id)?.type ?? null, souhaitHorizon: dernier.get(id)?.horizon ?? null,
    posteCle: postesCles.has(normaliser(o.identites.get(id)?.poste ?? "")), perfForte: position.get(id)?.perfForte ?? false, potentielFort: position.get(id)?.potentielFort ?? false,
  }));
  const m = matriceDeparts(entrees, ctx.dateRef);
  const nominatif = ctx.estRh && ctx.vue === "rh";
  const compteurs = Object.fromEntries(NIVEAUX.map((i) => [i, Object.fromEntries(NIVEAUX.map((r) => {
    const n = m.cases[i][r].length; return [r, nominatif ? n : compteurMasque(n)];
  }))])) as VueDeparts["compteurs"];

  // Compétences critiques : requises par un poste clé (titulaires + offres du même intitulé), portées par 2 personnes actives au plus (toute l'entreprise).
  const actifs = [...o.personnes.values()].filter((p) => p.dateEmbauche <= ctx.dateRef && (p.dateFin === null || p.dateFin >= ctx.dateRef) && p.typeContrat !== "Freelance" && p.typeContrat !== "Stage");
  const comp = new Map((fiches.data ?? []).map((f) => [f.id_collaborateur as number, liste(f.competences_cles)]));
  const ficheActifs = new Map(actifs.map((p) => [p.id, comp.get(p.id) ?? []]));
  const parPoste = [...(cles.data ?? [])].map(({ intitule }) => {
    const tit = actifs.filter((p) => o.identites.get(p.id)?.poste === intitule);
    return competencesDuPoste([...tit.map((t) => comp.get(t.id) ?? []), ...(offres.data ?? []).filter((x) => normaliser(x.intitule) === normaliser(intitule)).map((x) => x.competences ?? [])]);
  });
  let crit = competencesCritiques(parPoste, ficheActifs);
  // Manager : seulement les compétences que portent des personnes de SA ligne, sans noms ni nombre de postes clés (le plan de succession reste réservé à la RH).
  if (!nominatif) { const maLigne = new Set(ids); crit = crit.filter((c) => c.ids.some((id) => maLigne.has(id))); }
  const competences: VueDeparts["competences"] = crit.map((c) => nominatif
    ? { competence: c.competence, porteurs: `${c.porteurs} ${c.porteurs > 1 ? "personnes" : "personne"}`, postesCles: c.postesCles, postes: (cles.data ?? []).filter((_, i) => parPoste[i].some((x) => normaliser(x) === normaliser(c.competence))).map((x) => x.intitule as string), noms: c.ids.map((id) => nomDe(o, id)) }
    : { competence: c.competence, porteurs: "1 ou 2 personnes" });

  const critiques = nominatif ? m.critiques.map((c) => ({ id: c.id, nom: nomDe(o, c.id), service: o.identites.get(c.id)?.service ?? "", poste: o.identites.get(c.id)?.poste ?? "", signal: c.signal })) : undefined;
  if (nominatif) {
    try { await a.rpc("ent_tracer", { p_evenement: "departs_consultes", p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_entretien: null, p_detail: `lignes ${m.critiques.length}` }); } catch { /* la trace ne bloque pas la lecture */ }
  }
  const personnes = nominatif ? Object.fromEntries(NIVEAUX.map((i) => [i, Object.fromEntries(NIVEAUX.map((r) => [r, m.cases[i][r].map((id) => ({ id, nom: nomDe(o, id), service: o.identites.get(id)?.service ?? "" }))]))])) as NonNullable<VueDeparts["personnes"]> : undefined;
  return { statut: "ok", vue: { nominatif, compteurs, critiques, personnes, nbCritiques: nominatif ? m.critiques.length : compteurMasque(m.critiques.length), competences } };
}
