/**
 * Onglet « Recrutement » de People analytics (D-267) : statistiques de recrutement (CDC §7.6), RH_ADMIN en vue RH seulement. Calculées par le serveur à la demande.
 * D-140 (retours de recette du 01/12/2026) : présentation en tableau de bord (chiffres clés + graphiques, RG-STA-05), filtres par service,
 * offre (recherche avec suggestions), statut et période (RG-STA-01 à 04), export Excel / CSV des agrégats, global ou par tableau (RG-STA-06).
 * RG-REC-122 (D-284) : carte « Goulots du recrutement ».
 * RG-REC-125 (D-292) : carte « Qualité du recrutement » (rétention à 90 jours, satisfaction d'intégration, par source).
 */
import AccesRefuse from "@/components/pages/AccesRefuse";
import CarteDelai from "@/components/recrutement/CarteDelai";
import FiltresStatistiques from "@/components/recrutement/FiltresStatistiques";
import { BarresSources, Entonnoir, Histogramme } from "@/components/recrutement/GraphiquesStatistiques";
import s from "@/components/recrutement/recrutement.module.css";
import BoutonExport from "@/components/ui/BoutonExport";
import { Banniere, Carte, EtatVide, Tableau } from "@/components/ui/base";
import { alertesPeopleAnalytics } from "@/lib/recrutement/alertes-pa-regles";
import { classeBouton } from "@/components/ui/bouton-classes";
import { dateHeure } from "@/lib/format";
import { COLONNES_STATS, lignesStats, lignesStatsTout, type TableauStats } from "@/lib/recrutement/export-statistiques";
import { dateFr, LIBELLE_STATUT, type StatutOffre } from "@/lib/recrutement/regles";
import { statistiques } from "@/lib/recrutement/statistiques";
import { periodeParDefaut } from "@/lib/recrutement/statistiques-regles";
import { SEUIL_GOULOT } from "@/lib/recrutement/goulots-regles";
import { SEUIL_QUESTIONNAIRES } from "@/lib/recrutement/qualite-regles";
import { QUESTIONS_INTEGRATION } from "@/lib/recrutement/suivi-integration-regles";
import { ouvrirRec, pageErreurRec } from "@/app/(app)/recrutement/garde";

const fr1 = (n: number) => n.toFixed(1).replace(".", ",");
/** D-239 (R22) : sous ce nombre de candidatures, les pourcentages et délais ne sont pas significatifs. */
const SEUIL_ECHANTILLON = 5;
const AVERT = ["Le fichier reprend les filtres affichés (service, offre, statut, période)."];

export default async function StatistiquesRecrutement({ searchParams }: { searchParams: Promise<{ services?: string; offres?: string; statuts?: string; du?: string; au?: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const q = await searchParams;
  let r;
  try {
    r = await statistiques(g.ctx, { services: q.services, offres: q.offres, statuts: q.statuts, du: q.du, au: q.au });
  } catch {
    return pageErreurRec();
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  const st = r.stats;
  const f = st.filtre;
  const filtresExport = { services: f.services, offres: f.offres, statuts: f.statuts, du: f.du, au: f.au };
  /** Bouton « Exporter » d'un tableau : colonnes fixes, filtres de la page (relus par le serveur). */
  const exporter = (t: TableauStats, titre: string, nb: number) => (
    <BoutonExport
      e={{ tableau: t, titre, avertissements: AVERT, stats: filtresExport, phrase: "simple", messagePret: "nombre", libelleAccessible: `Exporter : ${titre}`, texteVide: "Rien à exporter." }}
      colonnes={COLONNES_STATS[t].map((c) => c.cle)} filtres={{}} tri={null} nbLignes={nb}
    />
  );
  const alertes = alertesPeopleAnalytics(st);
  const eq = st.equite ?? { lignes: [], masquees: 0, ecartPresel: null };
  const periode = `du ${dateFr(f.du)} au ${dateFr(f.au)}`;
  return (
    <div className={s.pile}>
      <div className={s.entete}>
        <h2>Statistiques de recrutement</h2>
        <div className={s.actions}>
          <a href={`/people-analytics/codir?${new URLSearchParams({ services: f.services.join(","), offres: f.offres.join(","), statuts: f.statuts.join(","), du: f.du, au: f.au }).toString()}`} className={classeBouton({ variante: "secondaire", compact: true, children: "x" })} download>Synthèse CODIR (PDF)</a>
          {exporter("stats-tout", "Statistiques de recrutement (tous les tableaux)", lignesStatsTout(st).length)}
        </div>
      </div>
      <FiltresStatistiques filtre={f} offres={st.offres} services={st.services} defaut={periodeParDefaut(g.ctx.dateRef)} cleDefaut={`stats-rh-${g.ctx.moi.id}`} />
      {/* D-356 : sommaire d'ancres (audit People analytics 09/12) : 9 blocs en une page */}
      {st.parOffre.length > 0 && (
        <nav aria-label="Sections des statistiques" className={s.sommaireFiche}>
          <a href="#t-mois">Par mois</a><a href="#t-taux">Conversion</a><a href="#t-sources">Sources</a><a href="#t-goulots">Goulots</a><a href="#t-qualite">Qualité</a><a href="#t-delai-cout">Délai et coût</a><a href="#t-equite">Équité</a><a href="#t-recues">Par offre</a>
        </nav>
      )}
      {alertes.length > 0 && (
        <Banniere statut="attention" role="status">
          <div>
            <p><strong>{alertes.length > 1 ? `${alertes.length} points d'attention` : "1 point d'attention"}</strong></p>
            <ul>{alertes.map((x) => <li key={x.id}><strong>{x.titre}.</strong> {x.explication}</li>)}</ul>
          </div>
        </Banniere>
      )}
      {st.message && <Banniere statut="attention" role="alert"><p>{st.message}</p></Banniere>}
      <p className={`legende ${s.noteBasCarte}`}>Période {periode}. Calculées à l&apos;instant : {dateHeure(st.calculeesLe)}. Les pourcentages sont arrondis : leur total peut valoir 99,9 %.</p>
      {st.parOffre.length > 0 && st.cles.candidatures < SEUIL_ECHANTILLON && <Banniere statut="info"><p>Peu de données ({st.cles.candidatures} candidature{st.cles.candidatures > 1 ? "s" : ""} sur la période) : lis ces chiffres comme des ordres de grandeur, pas comme des tendances.</p></Banniere>}
      {st.parOffre.length === 0 ? <EtatVide titre="Aucune statistique disponible pour ces filtres." /> : (
        <>
          <div className={s.grilleChiffres} aria-label="Chiffres clés">
            <div className={s.kpi} data-ton="bleu"><h3>Offres actives</h3><p className={`chiffre ${s.kpiValeur}`}>{st.offresActives}</p><p className={s.kpiNote}>À ce jour, quelle que soit la période</p></div>
            <div className={s.kpi} data-ton="jaune"><h3>Candidatures reçues</h3><p className={`chiffre ${s.kpiValeur}`}>{st.cles.candidatures}</p><p className={s.kpiNote}>Reçues sur la période, toutes offres confondues (y compris refusées)</p><Tendance v={st.precedent?.variations.candidatures} p={st.precedent} /></div>
            <div className={s.kpi} data-ton="vert"><h3>Recrutements</h3><p className={`chiffre ${s.kpiValeur}`}>{st.cles.recrutements}</p><p className={s.kpiNote}>Personnes intégrées</p><Tendance v={st.precedent?.variations.recrutements} p={st.precedent} /></div>
            <div className={s.kpi} data-ton="rose"><h3>Délai moyen</h3><p className={`chiffre ${s.kpiValeur}`}>{st.cles.delaiMoyen === null ? "—" : <>{fr1(st.cles.delaiMoyen)} <span className={s.delaiUnite}>jours</span></>}</p><p className={s.kpiNote}>De la publication à l&apos;intégration</p><Tendance v={st.precedent?.variations.delaiMoyen} p={st.precedent} /></div>
            <div className={s.kpi} data-ton="violet"><h3>Taux de conversion</h3><p className={`chiffre ${s.kpiValeur}`}>{st.cles.tauxGlobal === null ? "—" : `${fr1(st.cles.tauxGlobal)} %`}</p><p className={s.kpiNote}>De « Nouveau » à « Intégré ».</p><Tendance v={st.precedent?.variations.tauxGlobal} p={st.precedent} /></div>
          </div>

          <div className={s.grilleGraphiques}>
            <Carte as="section" aria-labelledby="t-mois" className={s.carteLarge}>
              <div className={s.enteteCarte}><h2 id="t-mois">Recrutements par mois</h2>{exporter("stats-mois", "Recrutements par mois", st.mois.valeurs.length)}</div>
              <p className={`legende ${s.noteBasCarte}`}>Un recrutement est compté dans le mois de la décision (passage en « Intégré »). Total : {st.mois.total}.</p>
              <Histogramme valeurs={st.mois.valeurs} />
            </Carte>
            <Carte as="section" aria-labelledby="t-taux">
              <div className={s.enteteCarte}><h2 id="t-taux">Entonnoir de conversion</h2>{exporter("stats-conversion", "Taux de conversion par étape", st.taux.length)}</div>
              <Entonnoir taux={st.taux} />
            </Carte>
            <Carte as="section" aria-labelledby="t-sources">
              <div className={s.enteteCarte}><h2 id="t-sources">Répartition des sources</h2>{exporter("stats-sources", "Répartition des sources", st.sources.total === 0 ? 0 : st.sources.lignes.length)}</div>
              <BarresSources sources={st.sources} />
            </Carte>
          </div>

          {/* RG-REC-122 (D-284) : où les candidatures attendent le plus longtemps */}
          <Carte as="section" aria-labelledby="t-goulots">
            <div className={s.enteteCarte}><h2 id="t-goulots">Goulots du recrutement</h2></div>
            {st.goulots.principal ? (
              <p><strong>Étape la plus longue : {st.goulots.principal.etape}</strong>, {fr1(st.goulots.principal.dureeMoyenne!)} jours en moyenne avant une décision
                {st.goulots.principal.enCours > 0 ? <> ; {st.goulots.principal.enCours} candidature{st.goulots.principal.enCours > 1 ? "s y attendent" : " y attend"} encore.</> : "."}</p>
            ) : <p className={`legende ${s.noteBasCarte}`}>Pas assez de candidatures sorties d&apos;une étape ({SEUIL_GOULOT} au moins) pour désigner un goulot.</p>}
            <Tableau
              legende="Temps passé dans chaque étape du recrutement"
              colonnes={[
                { cle: "etape", titre: "Étape" }, { cle: "duree", titre: "Durée moyenne (jours)", nombre: true }, { cle: "sorties", titre: "Candidatures sorties", nombre: true },
                { cle: "encours", titre: "Encore dans l'étape", nombre: true }, { cle: "anciennete", titre: "Attente moyenne actuelle (jours)", nombre: true }, { cle: "taux", titre: "Passage à l'étape suivante", nombre: true },
              ]}
              lignes={st.goulots.lignes.map((l) => ({ cle: l.etape, cellules: {
                etape: l.etape, duree: l.dureeMoyenne === null ? "—" : fr1(l.dureeMoyenne), sorties: l.sorties, encours: l.enCours,
                anciennete: l.ancienneteMoyenne === null ? "—" : fr1(l.ancienneteMoyenne), taux: l.tauxSuivante === null ? "—" : `${fr1(l.tauxSuivante)} %`,
              } }))}
            />
            <p className={`legende ${s.noteBasCarte}`}>Durée moyenne passée dans chaque étape sur la période ; attente actuelle : candidatures encore dans l&apos;étape.</p>
          </Carte>

          <Carte as="section" aria-labelledby="t-qualite">
            <div className={s.enteteCarte}><h2 id="t-qualite">Qualité du recrutement</h2></div>
            <div className={s.grilleChiffres}>
              <div className={s.kpi} data-ton="vert">
                <h3>Encore en poste à 90 jours</h3>
                <p className={s.kpiValeur}>{st.qualite.taux90 === null ? "—" : `${fr1(st.qualite.taux90)} %`}</p>
                <p className={s.kpiNote}>{st.qualite.eligibles90 === 0 ? "Aucune recrue arrivée depuis 90 jours." : `${st.qualite.restes90} sur ${st.qualite.eligibles90} recrue${st.qualite.eligibles90 > 1 ? "s" : ""} arrivée${st.qualite.eligibles90 > 1 ? "s" : ""} depuis 90 jours.`}</p>
              </div>
              <div className={s.kpi} data-ton="bleu">
                <h3>Satisfaction d&apos;intégration</h3>
                <p className={s.kpiValeur}>{st.qualite.satisfaction === null ? "—" : `${fr1(st.qualite.satisfaction)} %`}</p>
                <p className={s.kpiNote}>{st.qualite.satisfaction === null ? `${st.qualite.questionnaires} questionnaire${st.qualite.questionnaires > 1 ? "s" : ""} reçu${st.qualite.questionnaires > 1 ? "s" : ""} : résultat affiché à partir de ${SEUIL_QUESTIONNAIRES}.` : `Réponses « d'accord » sur ${st.qualite.questionnaires} questionnaires à 30 jours.`}</p>
              </div>
            </div>
            {st.qualite.satisfaction !== null && (
              <Tableau
                legende="Satisfaction d'intégration par question (part des réponses « d'accord »)"
                colonnes={[{ cle: "q", titre: "Phrase du questionnaire" }, { cle: "p", titre: "D'accord", nombre: true }]}
                lignes={QUESTIONS_INTEGRATION.map((q, i) => ({ cle: `q${i}`, cellules: { q, p: st.qualite.parQuestion[i] === null ? "—" : `${fr1(st.qualite.parQuestion[i]!)} %` } }))}
              />
            )}
            {st.qualite.parSource.length > 0 && (
              <Tableau
                legende="Recrutements et rétention à 90 jours par source"
                colonnes={[{ cle: "source", titre: "Source" }, { cle: "recrues", titre: "Recrutements", nombre: true }, { cle: "restes", titre: "En poste à 90 jours", nombre: true }]}
                lignes={st.qualite.parSource.map((l) => ({ cle: l.source, cellules: { source: l.source, recrues: l.recrues, restes: l.eligibles90 === 0 ? "—" : `${l.restes90} sur ${l.eligibles90}` } }))}
              />
            )}
            <p className={`legende ${s.noteBasCarte}`}>Rétention : recrues encore sous contrat 90 jours après leur arrivée. Agrégats seulement.</p>
          </Carte>

          <CarteDelai delais={st.delais} action={exporter("stats-delais", "Délai moyen de recrutement", lignesStats("stats-delais", st).length)} />

          {/* D-303 : délai par source (RG-REC-129) et coût par recrutement (RG-REC-130), agrégats seulement */}
          <Carte as="section" aria-labelledby="t-delai-cout">
            <div className={s.enteteCarte}><h2 id="t-delai-cout">Délai et coût par recrutement</h2></div>
            <div className={s.grilleChiffres}>
              <div className={s.kpi} data-ton="bleu">
                <h3>Coût moyen par recrutement</h3>
                <p className={s.kpiValeur}>{st.cout.moyen === null ? "—" : `${st.cout.moyen.toLocaleString("fr-FR")} €`}</p>
                <p className={s.kpiNote}>{st.cout.moyen === null ? "Saisis le coût de diffusion sur la page d'une offre pourvue." : `Sur ${st.cout.offresComptees} offre${st.cout.offresComptees > 1 ? "s" : ""}${st.cout.offresSansCout ? `, ${st.cout.offresSansCout} sans coût saisi` : ""}.`}</p>
              </div>
            </div>
            {st.delaiSources.lignes.length > 0 ? (
              <Tableau
                legende="Délai moyen de la candidature à l'intégration, par source"
                colonnes={[{ cle: "source", titre: "Source" }, { cle: "delai", titre: "Délai moyen (jours)", nombre: true }, { cle: "recrues", titre: "Recrutements", nombre: true }]}
                lignes={st.delaiSources.lignes.map((l) => ({ cle: l.source, cellules: { source: l.source, delai: l.moyenne, recrues: l.recrues } }))}
              />
            ) : <p className="vide">Pas encore assez de recrutements par source (3 au moins) pour un délai.</p>}
            {st.delaiSources.insuffisantes > 0 && <p className={`legende ${s.noteBasCarte}`}>{st.delaiSources.insuffisantes} source{st.delaiSources.insuffisantes > 1 ? "s" : ""} non affichée{st.delaiSources.insuffisantes > 1 ? "s" : ""} : moins de 3 recrutements.</p>}
          </Carte>

          {/* D-318 (RG-STA-09) : équité du processus, taux de passage par source (5 candidatures au moins) */}
          <Carte as="section" aria-labelledby="t-equite">
            <div className={s.enteteCarte}><h2 id="t-equite">Équité du processus : passage par source</h2></div>
            {eq.lignes.length > 0 ? (
              <Tableau
                legende="Part des candidatures qui atteignent chaque étape, par source"
                colonnes={[{ cle: "source", titre: "Source" }, { cle: "nb", titre: "Candidatures", nombre: true }, { cle: "presel", titre: "Présélection (%)", nombre: true }, { cle: "entretien", titre: "Entretien (%)", nombre: true }, { cle: "integre", titre: "Intégration (%)", nombre: true }]}
                lignes={eq.lignes.map((l) => ({ cle: l.source, cellules: { source: l.source, nb: l.candidatures, presel: l.presel ?? "—", entretien: l.entretien ?? "—", integre: l.integre ?? "—" } }))}
              />
            ) : <p className="vide">Pas encore assez de candidatures par source (5 au moins) pour comparer.</p>}
            {eq.ecartPresel !== null && eq.ecartPresel >= 20 && <p className={`legende ${s.noteBasCarte}`}>Écart de présélection de {fr1(eq.ecartPresel)} points entre sources : à relire avec les critères de tri, sans conclure seul (le canal ou le poste peuvent l&apos;expliquer).</p>}
            {eq.masquees > 0 && <p className={`legende ${s.noteBasCarte}`}>{eq.masquees} source{eq.masquees > 1 ? "s" : ""} non affichée{eq.masquees > 1 ? "s" : ""} : moins de 5 candidatures. Agrégats seulement, aucun nom.</p>}
          </Carte>

          <Carte as="section" aria-labelledby="t-recues">
            <div className={s.enteteCarte}><h2 id="t-recues">Candidatures reçues par offre</h2>{exporter("stats-offres", "Candidatures reçues par offre", st.parOffre.length)}</div>
            <Tableau
              legende="Candidatures reçues par offre"
              colonnes={[{ cle: "offre", titre: "Offre" }, { cle: "service", titre: "Service" }, { cle: "statut", titre: "Statut" }, { cle: "nb", titre: "Candidatures reçues", nombre: true }]}
              lignes={st.parOffre.map((o) => ({ cle: o.id, cellules: { offre: o.intitule, service: o.service || "—", statut: LIBELLE_STATUT[o.statut as StatutOffre], nb: o.candidatures } }))}
            />
          </Carte>
        </>
      )}
    </div>
  );
}

/** D-313 (idée 18) : tendance par rapport à la période précédente de même durée (flèche + mot + pourcentage, jamais la couleur seule). */
function Tendance({ v, p }: { v: number | null | undefined; p: { du: string; au: string } | undefined }) {
  if (!p) return null;
  const periode = `du ${p.du.split("-").reverse().join("/")} au ${p.au.split("-").reverse().join("/")}`;
  if (v === null || v === undefined) return <p className={s.tendance} title={`Période précédente : ${periode}`}>Pas de comparaison possible</p>;
  const sens = v === 0 ? "stable" : v > 0 ? "hausse" : "baisse";
  return (
    <p className={s.tendance} title={`Période précédente : ${periode}`}>
      <span aria-hidden="true">{v > 0 ? "▲" : v < 0 ? "▼" : "▬"}</span> <span className="sr-only">En {sens} : </span>{v > 0 ? "+" : ""}{String(v).replace(".", ",")} % <span className={s.tendanceLibelle}>vs période précédente</span>
    </p>
  );
}
