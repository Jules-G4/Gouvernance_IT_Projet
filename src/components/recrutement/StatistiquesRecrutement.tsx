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
import Info from "@/components/ui/Info";
import OngletsContenu from "@/components/ui/OngletsContenu";
import { alertesPeopleAnalytics } from "@/lib/recrutement/alertes-pa-regles";
import { classeBouton } from "@/components/ui/bouton-classes";
import { dateHeure } from "@/lib/format";
import { COLONNES_STATS, lignesStats, lignesStatsTout, type TableauStats } from "@/lib/recrutement/export-statistiques";
import { dateFr } from "@/lib/recrutement/regles";
import { statistiques } from "@/lib/recrutement/statistiques";
import { periodeParDefaut } from "@/lib/recrutement/statistiques-regles";
import { SEUIL_PREMIERE_ACTION } from "@/lib/recrutement/premiere-action-regles";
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
        {/* D-401 : une seule entrée « Exporter » au premier niveau ; la synthèse CODIR et l'export de tous les tableaux sont dedans */}
        <details className={s.menuExport}>
          <summary className={classeBouton({ variante: "secondaire", children: "x" })}>Exporter</summary>
          <div className={s.menuExportContenu}>
            <a href={`/people-analytics/codir?${new URLSearchParams({ services: f.services.join(","), offres: f.offres.join(","), statuts: f.statuts.join(","), du: f.du, au: f.au }).toString()}`} className={classeBouton({ variante: "secondaire", compact: true, children: "x" })} download>Synthèse CODIR (PDF)</a>
            {exporter("stats-tout", "Statistiques de recrutement (tous les tableaux)", lignesStatsTout(st).length)}
          </div>
        </details>
      </div>
      <FiltresStatistiques filtre={f} offres={st.offres} services={st.services} defaut={periodeParDefaut(g.ctx.dateRef)} cleDefaut={`stats-rh-${g.ctx.moi.id}`} />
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
            <div className={s.kpi}><h3>Offres actives<Info nom="Offres actives">Offres publiées à ce jour, quelle que soit la période choisie.</Info></h3><p className={`chiffre ${s.kpiValeur}`}>{st.offresActives}</p><p className={s.kpiNote}>À ce jour</p></div>
            <div className={s.kpi}><h3>Candidatures reçues<Info nom="Candidatures reçues">Candidatures reçues sur la période, toutes offres confondues, y compris refusées. Un groupe de moins de 5 n&apos;est jamais détaillé.</Info></h3><p className={`chiffre ${s.kpiValeur}`}>{st.cles.candidatures}</p><p className={s.kpiNote}>Sur la période</p><Tendance v={st.precedent?.variations.candidatures} p={st.precedent} /></div>
            <div className={s.kpi}><h3>Recrutements<Info nom="Recrutements">Personnes passées en « Intégré » sur la période, comptées dans le mois de la décision.</Info></h3><p className={`chiffre ${s.kpiValeur}`}>{st.cles.recrutements}</p><p className={s.kpiNote}>Personnes intégrées</p><Tendance v={st.precedent?.variations.recrutements} p={st.precedent} /></div>
            <div className={s.kpi}><h3>Délai de recrutement<Info nom="Délai de recrutement">Nombre de jours entre la publication de l&apos;offre et le passage en « Intégré ». Offres pourvues seulement ; détail par poste et par service plus bas.</Info></h3><p className={`chiffre ${s.kpiValeur}`}>{st.cles.delaiMoyen === null ? "—" : <>{fr1(st.cles.delaiMoyen)} <span className={s.delaiUnite}>jours</span></>}</p><p className={s.kpiNote}>Publication → intégration</p><Tendance v={st.precedent?.variations.delaiMoyen} p={st.precedent} /></div>
            <div className={s.kpi}><h3>Taux de conversion<Info nom="Taux de conversion">Part des candidatures reçues qui arrivent à « Intégré ». Le détail étape par étape est dans l&apos;entonnoir.</Info></h3><p className={`chiffre ${s.kpiValeur}`}>{st.cles.tauxGlobal === null ? "—" : `${fr1(st.cles.tauxGlobal)} %`}</p><p className={s.kpiNote}>« Nouveau » → « Intégré »</p><Tendance v={st.precedent?.variations.tauxGlobal} p={st.precedent} /></div>
            {st.premiereAction && (
              <div className={s.kpi}><h3>Délai de première action<Info nom="Délai de première action">Temps entre la réception d&apos;une candidature et le premier mouvement fait par une personne du service RH. Médiane : la moitié des candidatures est traitée plus vite.</Info></h3><p className={`chiffre ${s.kpiValeur}`}>{st.premiereAction.medianeJours === null ? "—" : <>{fr1(st.premiereAction.medianeJours)} <span className={s.delaiUnite}>jour{st.premiereAction.medianeJours >= 2 ? "s" : ""}</span></>}</p><p className={s.kpiNote}>{st.premiereAction.medianeJours === null ? `Pas assez de candidatures traitées (${SEUIL_PREMIERE_ACTION} au moins)` : `Médiane · ${st.premiereAction.echantillon} candidatures`}</p></div>
            )}
          </div>

          {/* D-387 : une section à la fois, en onglets (plus de liens d'ancre) */}
          <OngletsContenu etiquette="Sections des statistiques de recrutement" prefixe="stat-" onglets={[
            { id: "mois", libelle: "Par mois", contenu: (
<>
            <Carte as="section" aria-labelledby="t-mois" className={s.carteLarge}>
              <div className={s.enteteCarte}><h2 id="t-mois">Recrutements par mois<Info nom="Recrutements par mois">Un recrutement est compté dans le mois de la décision (passage en « Intégré »).</Info></h2>{exporter("stats-mois", "Recrutements par mois", st.mois.valeurs.length)}</div>
              <p className={`legende ${s.noteBasCarte}`}>Total : {st.mois.total}.</p>
              <Histogramme valeurs={st.mois.valeurs} />
            </Carte>
</>
            ) },
            { id: "entonnoir", libelle: "Entonnoir", contenu: (
<>
            <Carte as="section" aria-labelledby="t-taux" className={s.carteLarge}>
              <div className={s.enteteCarte}><h2 id="t-taux">Entonnoir et durée par étape<Info nom="Entonnoir et durée par étape">Part des candidatures qui atteignent chaque étape, et temps moyen passé dans chaque étape. L&apos;étape la plus longue est désignée à partir de {SEUIL_GOULOT} candidatures sorties.</Info></h2>{exporter("stats-conversion", "Taux de conversion par étape", st.taux.length)}</div>
              <Entonnoir taux={st.taux} />
              {st.goulots.principal ? (
                <p><strong>Étape la plus longue : {st.goulots.principal.etape}</strong>, {fr1(st.goulots.principal.dureeMoyenne!)} jours en moyenne avant une décision
                  {st.goulots.principal.enCours > 0 ? <> ; {st.goulots.principal.enCours} candidature{st.goulots.principal.enCours > 1 ? "s y attendent" : " y attend"} encore.</> : "."}</p>
              ) : <p className={`legende ${s.noteBasCarte}`}>Pas assez de candidatures sorties d&apos;une étape ({SEUIL_GOULOT} au moins) pour désigner l&apos;étape la plus longue.</p>}
              {st.premiereAction && (
                <p className={s.noteBasCarte}>
                  <strong>Délai de première action</strong> : {st.premiereAction.medianeJours === null ? `pas assez de candidatures traitées (${SEUIL_PREMIERE_ACTION} au moins, ${st.premiereAction.echantillon} ici)` : `${fr1(st.premiereAction.medianeJours)} jour${st.premiereAction.medianeJours >= 2 ? "s" : ""} en médiane (${st.premiereAction.echantillon} candidatures)`}.
                  C&apos;est le temps entre la réception et le premier mouvement fait par une personne du service RH.
                </p>
              )}
              <Tableau
                legende="Temps passé dans chaque étape du recrutement"
                colonnes={[
                  { cle: "etape", titre: "Étape" }, { cle: "duree", titre: "Durée moyenne (jours)", nombre: true }, { cle: "sorties", titre: "Candidatures sorties", nombre: true },
                  { cle: "encours", titre: "Encore dans l'étape", nombre: true }, { cle: "anciennete", titre: "Attente actuelle (jours)", nombre: true }, { cle: "taux", titre: "Passage à l'étape suivante", nombre: true },
                ]}
                lignes={st.goulots.lignes.map((l) => ({ cle: l.etape, cellules: {
                  etape: l.etape, duree: l.dureeMoyenne === null ? "—" : fr1(l.dureeMoyenne), sorties: l.sorties, encours: l.enCours,
                  anciennete: l.ancienneteMoyenne === null ? "—" : fr1(l.ancienneteMoyenne), taux: l.tauxSuivante === null ? "—" : `${fr1(l.tauxSuivante)} %`,
                } }))}
              />
            </Carte>
</>
            ) },
            { id: "sources", libelle: "Sources", contenu: (
<>
          <Carte as="section" aria-labelledby="t-sources">
            <div className={s.enteteCarte}><h2 id="t-sources">Sources de candidatures<Info nom="Sources de candidatures">Pour chaque source : volume, part des candidatures qui atteignent chaque étape, recrutements, rétention à 90 jours et délai moyen. Une source de moins de {SEUIL_ECHANTILLON} candidatures n&apos;est pas détaillée (aucun nom, agrégats seulement).</Info></h2>{exporter("stats-sources", "Répartition des sources", st.sources.total === 0 ? 0 : st.sources.lignes.length)}</div>
            <BarresSources sources={st.sources} />
            {eq.lignes.length > 0 ? (
              <Tableau
                legende="Détail par source : étapes atteintes, recrutements, rétention et délai"
                colonnes={[
                  { cle: "source", titre: "Source" }, { cle: "nb", titre: "Candidatures", nombre: true }, { cle: "presel", titre: "Présélection (%)", nombre: true }, { cle: "entretien", titre: "Entretien (%)", nombre: true },
                  { cle: "integre", titre: "Intégration (%)", nombre: true }, { cle: "recrues", titre: "Recrutements", nombre: true }, { cle: "restes", titre: "En poste à 90 jours", nombre: true }, { cle: "delai", titre: "Délai moyen (jours)", nombre: true },
                ]}
                lignes={eq.lignes.map((l) => {
                  const q = st.qualite.parSource.find((x) => x.source === l.source);
                  const d = st.delaiSources.lignes.find((x) => x.source === l.source);
                  return { cle: l.source, cellules: {
                    source: l.source, nb: l.candidatures, presel: l.presel ?? "—", entretien: l.entretien ?? "—", integre: l.integre ?? "—",
                    recrues: q ? q.recrues : "—", restes: q && q.eligibles90 > 0 ? `${q.restes90} sur ${q.eligibles90}` : "—", delai: d ? d.moyenne : "—",
                  } };
                })}
              />
            ) : <p className="vide">Pas encore assez de candidatures par source ({SEUIL_ECHANTILLON} au moins) pour comparer.</p>}
            {eq.ecartPresel !== null && eq.ecartPresel >= 20 && <p className={`legende ${s.noteBasCarte}`}>Écart de présélection de {fr1(eq.ecartPresel)} points entre sources : à relire avec les critères de tri, sans conclure seul (le canal ou le poste peuvent l&apos;expliquer).</p>}
            {eq.masquees > 0 && <p className={`legende ${s.noteBasCarte}`}>{eq.masquees} source{eq.masquees > 1 ? "s" : ""} non affichée{eq.masquees > 1 ? "s" : ""} : moins de {SEUIL_ECHANTILLON} candidatures.</p>}
          </Carte>

</>
            ) },
            { id: "delai", libelle: "Délai", contenu: (
<>
          {/* D-383 : trois blocs de délai fusionnés en un seul bloc « Délai de recrutement » */}
          <CarteDelai delais={st.delais} action={exporter("stats-delais", "Délai de recrutement", lignesStats("stats-delais", st).length)}>
            <div className={s.grilleChiffres}>
              <div className={s.kpi}>
                <h3>Coût moyen par recrutement<Info nom="Coût moyen par recrutement">Coût de diffusion saisi sur les offres pourvues, divisé par le nombre de recrutements. Les offres sans coût saisi ne sont pas comptées.</Info></h3>
                <p className={s.kpiValeur}>{st.cout.moyen === null ? "—" : `${st.cout.moyen.toLocaleString("fr-FR")} €`}</p>
                <p className={s.kpiNote}>{st.cout.moyen === null ? "Saisis le coût de diffusion sur la page d'une offre pourvue." : `Sur ${st.cout.offresComptees} offre${st.cout.offresComptees > 1 ? "s" : ""}${st.cout.offresSansCout ? `, ${st.cout.offresSansCout} sans coût saisi` : ""}.`}</p>
              </div>
            </div>
          </CarteDelai>

</>
            ) },
            { id: "qualite", libelle: "Qualité", contenu: (
<>
          <Carte as="section" aria-labelledby="t-qualite">
            <div className={s.enteteCarte}><h2 id="t-qualite">Qualité du recrutement<Info nom="Qualité du recrutement">Rétention : recrues encore sous contrat 90 jours après leur arrivée. Satisfaction : réponses « d&apos;accord » au questionnaire à 30 jours, affichée à partir de {SEUIL_QUESTIONNAIRES} questionnaires. Agrégats seulement ; le détail par source est dans « Sources de candidatures ».</Info></h2></div>
            <div className={s.grilleChiffres}>
              <div className={s.kpi}>
                <h3>Encore en poste à 90 jours</h3>
                <p className={s.kpiValeur}>{st.qualite.taux90 === null ? "—" : `${fr1(st.qualite.taux90)} %`}</p>
                <p className={s.kpiNote}>{st.qualite.eligibles90 === 0 ? "Aucune recrue arrivée depuis 90 jours." : `${st.qualite.restes90} sur ${st.qualite.eligibles90} recrue${st.qualite.eligibles90 > 1 ? "s" : ""} arrivée${st.qualite.eligibles90 > 1 ? "s" : ""} depuis 90 jours.`}</p>
              </div>
              <div className={s.kpi}>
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
          </Carte>
</>
            ) },
          ]} />
        </>
      )}
    </div>
  );
}

/** D-313 (idée 18) : tendance par rapport à la période précédente de même durée (flèche + mot + pourcentage, jamais la couleur seule). */
function Tendance({ v, p }: { v: number | null | undefined; p: { du: string; au: string } | undefined }) {
  if (!p) return null;
  const periode = `du ${p.du.split("-").reverse().join("/")} au ${p.au.split("-").reverse().join("/")}`;
  if (v === null || v === undefined) return null; // D-408 : une comparaison n'est affichée que si elle existe
  const sens = v === 0 ? "stable" : v > 0 ? "hausse" : "baisse";
  return (
    <p className={s.tendance} title={`Période précédente : ${periode}`}>
      <span aria-hidden="true">{v > 0 ? "▲" : v < 0 ? "▼" : "▬"}</span> <span className="sr-only">En {sens} : </span>{v > 0 ? "+" : ""}{String(v).replace(".", ",")} % <span className={s.tendanceLibelle}>vs période précédente</span>
    </p>
  );
}
