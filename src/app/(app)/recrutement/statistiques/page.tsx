/**
 * RB-16 : statistiques de recrutement (CDC §7.6), RH_ADMIN en vue RH seulement. Calculées par le serveur à la demande.
 * D-140 (retours de recette du 01/12/2026) : présentation en tableau de bord (chiffres clés + graphiques, RG-STA-05), filtres par service,
 * offre (recherche avec suggestions), statut et période (RG-STA-01 à 04), export Excel / CSV des agrégats, global ou par tableau (RG-STA-06).
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import CarteDelai from "@/components/recrutement/CarteDelai";
import FiltresStatistiques from "@/components/recrutement/FiltresStatistiques";
import { BarresSources, Entonnoir, Histogramme } from "@/components/recrutement/GraphiquesStatistiques";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import s from "@/components/recrutement/recrutement.module.css";
import BoutonExport from "@/components/ui/BoutonExport";
import { Banniere, Carte, EtatVide, Tableau } from "@/components/ui/base";
import { dateHeure } from "@/lib/format";
import { COLONNES_STATS, lignesStats, lignesStatsTout, type TableauStats } from "@/lib/recrutement/export-statistiques";
import { dateFr, LIBELLE_STATUT, type StatutOffre } from "@/lib/recrutement/regles";
import { statistiques } from "@/lib/recrutement/statistiques";
import { periodeParDefaut } from "@/lib/recrutement/statistiques-regles";
import { ouvrirRec, pageErreurRec } from "../garde";
import { nbDemandesEnAttente } from "@/lib/recrutement/demandes";

export const metadata: Metadata = { title: "Statistiques de recrutement" };
const fr1 = (n: number) => n.toFixed(1).replace(".", ",");
/** D-239 (R22) : sous ce nombre de candidatures, les pourcentages et délais ne sont pas significatifs. */
const SEUIL_ECHANTILLON = 5;
const AVERT = ["Le fichier reprend les filtres affichés (service, offre, statut, période)."];

export default async function PageStatistiques({ searchParams }: { searchParams: Promise<{ services?: string; offres?: string; statuts?: string; du?: string; au?: string }> }) {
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
  const periode = `du ${dateFr(f.du)} au ${dateFr(f.au)}`;
  const nbDem = await nbDemandesEnAttente(g.ctx).catch(() => 0); // D-253 : compteur de l'onglet « Demandes » (RH)
  return (
    <div className={s.pile}>
      <OngletsRecrutement actif="statistiques" rh demandes={nbDem} />
      <div className={s.entete}>
        <h1>Statistiques de recrutement</h1>
        <div className={s.actions}>{exporter("stats-tout", "Statistiques de recrutement (tous les tableaux)", lignesStatsTout(st).length)}</div>
      </div>
      <FiltresStatistiques filtre={f} offres={st.offres} services={st.services} defaut={periodeParDefaut(g.ctx.dateRef)} cleDefaut={`stats-rh-${g.ctx.moi.id}`} />
      {st.message && <Banniere statut="attention" role="alert"><p>{st.message}</p></Banniere>}
      <p className="legende">Période {periode}. Calculées à l&apos;instant : {dateHeure(st.calculeesLe)}. Les pourcentages sont arrondis : leur total peut valoir 99,9 %.</p>
      {st.parOffre.length > 0 && st.cles.candidatures < SEUIL_ECHANTILLON && <Banniere statut="info"><p>Peu de données ({st.cles.candidatures} candidature{st.cles.candidatures > 1 ? "s" : ""} sur la période) : lis ces chiffres comme des ordres de grandeur, pas comme des tendances.</p></Banniere>}
      {st.parOffre.length === 0 ? <EtatVide titre="Aucune statistique disponible pour ces filtres." /> : (
        <>
          <div className={s.grilleChiffres} aria-label="Chiffres clés">
            <div className={s.kpi} data-ton="bleu"><h2>Offres actives</h2><p className={`chiffre ${s.kpiValeur}`}>{st.offresActives}</p><p className={s.kpiNote}>À ce jour, quelle que soit la période</p></div>
            <div className={s.kpi} data-ton="jaune"><h2>Candidatures reçues</h2><p className={`chiffre ${s.kpiValeur}`}>{st.cles.candidatures}</p><p className={s.kpiNote}>Sur la période choisie</p></div>
            <div className={s.kpi} data-ton="vert"><h2>Recrutements</h2><p className={`chiffre ${s.kpiValeur}`}>{st.cles.recrutements}</p><p className={s.kpiNote}>Personnes intégrées</p></div>
            <div className={s.kpi} data-ton="rose"><h2>Délai moyen</h2><p className={`chiffre ${s.kpiValeur}`}>{st.cles.delaiMoyen === null ? "—" : <>{fr1(st.cles.delaiMoyen)} <span className={s.delaiUnite}>jours</span></>}</p><p className={s.kpiNote}>De la publication à l&apos;intégration</p></div>
            <div className={s.kpi} data-ton="violet"><h2>Taux de conversion</h2><p className={`chiffre ${s.kpiValeur}`}>{st.cles.tauxGlobal === null ? "—" : `${fr1(st.cles.tauxGlobal)} %`}</p><p className={s.kpiNote}>De « Nouveau » à « Intégré ».</p></div>
          </div>

          <div className={s.grilleGraphiques}>
            <Carte as="section" aria-labelledby="t-mois" className={s.carteLarge}>
              <div className={s.enteteCarte}><h2 id="t-mois">Recrutements par mois</h2>{exporter("stats-mois", "Recrutements par mois", st.mois.valeurs.length)}</div>
              <p className="legende">Un recrutement est compté dans le mois de la décision (passage en « Intégré »). Total : {st.mois.total}.</p>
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

          <CarteDelai delais={st.delais} action={exporter("stats-delais", "Délai moyen de recrutement", lignesStats("stats-delais", st).length)} />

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
