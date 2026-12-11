/**
 * D-314 (idée 20) : synthèse « CODIR » des statistiques de recrutement en PDF, une page A4, noir et blanc.
 * Agrégats uniquement (RG-STA-06) : aucun nom, e-mail, note ni intitulé de recrue. Générée par le serveur, jamais conservée.
 * Pur : reçoit la vue statistiques déjà calculée (droits RH relus en amont).
 */
import { dateFr, FICTIF_BANDEAU, LIBELLE_STATUT } from "./regles";
import { dateHeure } from "@/lib/format";
import { assembler, couper, Page } from "./pdf";
import type { StatistiquesVue } from "./statistiques";

export const NOM_PDF_CODIR = "synthese-recrutement-codir.pdf";
const fr1 = (n: number) => String(Math.round(n * 10) / 10).replace(".", ",");
const jours = (n: number | null) => (n === null ? "—" : `${fr1(n)} j`);
const pct = (n: number | null) => (n === null ? "—" : `${fr1(n)} %`);
const var_ = (v: number | null | undefined) => (v === null || v === undefined ? "" : ` (${v > 0 ? "+" : ""}${fr1(v)} % vs période préc.)`);

export function genererPdfCodir(st: StatistiquesVue, edite: Date, entreprise = "Entreprise fictive (projet SIRH M2)"): Uint8Array {
  const p = new Page();
  const f = st.filtre;
  let y = 800;
  p.texte(40, y, entreprise, 11, true);
  p.texte(40, (y -= 22), "Synthèse du recrutement (CODIR)", 18, true);
  p.texte(40, (y -= 18), FICTIF_BANDEAU, 10, true);
  p.texte(40, (y -= 14), `Période du ${dateFr(f.du)} au ${dateFr(f.au)} · éditée le ${dateHeure(edite.toISOString())}`, 9);
  // D-400 : le périmètre filtré est dit dans le document (service, statuts, offres), « tous » quand rien n'est filtré
  const services = f.services.length ? f.services.map((c) => st.services.find((x) => x.code === c)?.libelle ?? c).join(", ") : "Tous les services";
  const statuts = f.statuts.length ? f.statuts.map((x) => LIBELLE_STATUT[x] ?? x).join(", ") : "Tous les statuts (hors brouillons)";
  const offres = f.offres.length ? `${f.offres.length} offre(s) choisie(s) : ${f.offres.map((id) => st.offres.find((o) => o.id === id)?.intitule ?? "offre").join(", ")}` : "Toutes les offres";
  for (const l of couper(`Périmètre : ${services} · ${statuts} · ${offres}`, 100)) p.texte(40, (y -= 12), l, 9, true);
  p.ligne(40, (y -= 10), 555, y, 1);

  const titre = (t: string) => { p.texte(40, (y -= 26), t, 12, true); };
  const lignes = (l: [string, string][]) => { for (const [k, v] of l) { p.texte(48, (y -= 15), k, 10, true); p.texte(340, y, v, 10); } }; // D-406 : colonne des valeurs décalée, les libellés longs ne chevauchent plus la valeur

  titre("Chiffres clés");
  lignes([
    ["Candidatures reçues", `${st.cles.candidatures}${var_(st.precedent?.variations.candidatures)}`],
    ["Recrutements", `${st.cles.recrutements}${var_(st.precedent?.variations.recrutements)}`],
    ["Délai moyen (de la publication à l'intégration)", `${jours(st.cles.delaiMoyen)}${var_(st.precedent?.variations.delaiMoyen)}`],
    ["Taux de conversion global", `${pct(st.cles.tauxGlobal)}${var_(st.precedent?.variations.tauxGlobal)}`],
    ["Offres actives", String(st.offresActives)],
  ]);

  titre("Point d'attention : étape la plus lente");
  const g = st.goulots.principal;
  const phrase = g
    ? `${g.etape} : ${jours(g.dureeMoyenne)} en moyenne (${g.sorties} sorties, ${g.enCours} en cours).`
    : "Pas assez de données pour désigner une étape lente.";
  for (const l of couper(phrase, 90)) p.texte(48, (y -= 15), l, 10);

  titre("Conversion par étape");
  const conv = st.taux.slice(0, 6);
  if (conv.length === 0) p.texte(48, (y -= 15), "Aucune donnée sur la période.", 10);
  for (const t of conv) p.texte(48, (y -= 14), `De « ${t.de} » à « ${t.vers} » : ${pct(t.pourcent)} (${t.arrivee} / ${t.depart})`, 10);

  titre("Qualité du recrutement");
  lignes([
    ["Recrues encore en poste à 90 jours", st.qualite.eligibles90 === 0 ? "Pas encore de recrue éligible" : `${pct(st.qualite.taux90)} (${st.qualite.restes90} / ${st.qualite.eligibles90})`],
    ["Satisfaction d'intégration", st.qualite.satisfaction === null ? "—" : `${fr1(st.qualite.satisfaction)} / 5 (${st.qualite.questionnaires} réponse(s))`],
    ["Coût moyen par recrutement", st.cout.moyen === null ? "—" : `${Math.round(st.cout.moyen)} € (${st.cout.offresComptees} offre(s))`],
  ]);

  titre("Sources de candidatures et délai");
  // D-406 : toutes les sources sont comptées ; au-delà de 6 lignes, le reste est regroupé en « Autres sources » pour que le total corresponde
  const toutes = st.sources.lignes;
  const src = toutes.length > 6 ? toutes.slice(0, 5) : toutes;
  const reste = toutes.length > 6 ? toutes.slice(5) : [];
  if (toutes.length === 0) p.texte(48, (y -= 15), "Aucune source sur la période.", 10);
  for (const s of src) {
    const d = st.delaiSources.lignes.find((x) => x.source === s.source);
    p.texte(48, (y -= 14), `${s.source} : ${s.nombre} candidature(s)${s.pourcent === null ? "" : ` (${fr1(s.pourcent)} %)`}${d ? ` · délai ${jours(d.moyenne)}` : ""}`, 10);
  }
  if (reste.length > 0) {
    const n = reste.reduce((t, x) => t + x.nombre, 0);
    const pc = reste.every((x) => x.pourcent !== null) ? reste.reduce((t, x) => t + (x.pourcent as number), 0) : null;
    p.texte(48, (y -= 14), `Autres sources (${reste.length}) : ${n} candidature(s)${pc === null ? "" : ` (${fr1(pc)} %)`}`, 10);
  }
  if (toutes.length > 0) p.texte(48, (y -= 14), `Total : ${st.sources.total} candidature(s)`, 10, true);

  p.ligne(40, 60, 555, 60, 0.5);
  for (const [i, l] of couper("Agrégats uniquement : aucune donnée nominative. Les pourcentages sont arrondis. Les sources de moins de 5 recrues n'ont pas de délai.", 100).entries()) p.texte(40, 48 - i * 10, l, 8);
  p.texte(270, 20, "Page 1 / 1", 9);
  return assembler(p.flux());
}
