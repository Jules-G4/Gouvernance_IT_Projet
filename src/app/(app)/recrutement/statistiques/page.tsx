/**
 * RB-16 : statistiques de recrutement (CDC §7.6), RH_ADMIN en vue RH seulement. Calculées par le serveur à la demande, jamais exportées.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import s from "@/components/recrutement/recrutement.module.css";
import { Bouton, Carte } from "@/components/ui/base";
import { dateHeure } from "@/lib/format";
import { statistiques } from "@/lib/recrutement/statistiques";
import { LIBELLE_STATUT, type StatutOffre } from "@/lib/recrutement/regles";
import { ouvrirRec, pageErreurRec } from "../garde";

export const metadata: Metadata = { title: "Statistiques de recrutement" };
const fr1 = (n: number) => n.toFixed(1).replace(".", ",");
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

export default async function PageStatistiques({ searchParams }: { searchParams: Promise<{ offre?: string; annee?: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const q = await searchParams;
  let r;
  try {
    r = await statistiques(g.ctx, q.offre, q.annee);
  } catch {
    return pageErreurRec();
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  const st = r.stats;
  const max = Math.max(1, ...st.mois.valeurs);
  return (
    <div className={s.pile}>
      <OngletsRecrutement actif="statistiques" rh />
      <div className={s.entete}><h1>Statistiques de recrutement</h1></div>
      <form method="get" className={s.actions}>
        <label className={s.libelle} htmlFor="f-offre">Offre</label>
        <select id="f-offre" name="offre" className={s.choix} defaultValue={st.filtre.offre ?? ""}>
          <option value="">Toutes les offres</option>{st.offres.map((o) => <option key={o.id} value={o.id}>{o.intitule}</option>)}
        </select>
        <label className={s.libelle} htmlFor="f-annee">Année</label>
        <select id="f-annee" name="annee" className={s.choix} defaultValue={String(st.filtre.annee)}><option>2026</option><option>2027</option></select>
        <Bouton type="submit" variante="secondaire">Afficher</Bouton>
      </form>
      <p className={s.aide}>Calculées à l'instant : {dateHeure(st.calculeesLe)}. Les pourcentages sont arrondis : leur total peut valoir 99,9 %. Aucun export.</p>
      {st.parOffre.length === 0 ? <p>Aucune statistique disponible.</p> : (
        <>
          <div className={s.grilleChiffres}>
            <Carte><h2>Offres actives</h2><p style={{ fontSize: 32, margin: 0 }}>{st.offresActives}</p></Carte>
            <Carte><h2>Recrutements en {st.mois.annee}</h2><p style={{ fontSize: 32, margin: 0 }}>{st.mois.total}</p></Carte>
          </div>
          <Carte as="section" aria-labelledby="t-recues">
            <h2 id="t-recues">Candidatures reçues par offre</h2>
            <table className={s.tableauSimple}>
              <caption className="sr-only">Candidatures reçues par offre</caption>
              <thead><tr><th scope="col">Offre</th><th scope="col">Statut</th><th scope="col">Candidatures reçues</th></tr></thead>
              <tbody>{st.parOffre.map((o) => <tr key={o.id}><td>{o.intitule}</td><td>{LIBELLE_STATUT[o.statut as StatutOffre]}</td><td>{o.candidatures}</td></tr>)}</tbody>
            </table>
          </Carte>
          <Carte as="section" aria-labelledby="t-delai">
            <h2 id="t-delai">Délai moyen de recrutement</h2>
            <p className={s.aide}>En jours, de la publication de l'offre au passage en « Intégré ». Offres pourvues seulement.</p>
            <div className={s.trois}>
              <div><h3>Par poste</h3>{st.delais.parPoste.length === 0 ? <p>—</p> : <ul className={s.liste}>{st.delais.parPoste.map((d) => <li key={d.cle}>{d.cle} : {fr1(d.moyenne)} jours{d.offres === 1 ? " (1 offre)" : ` (${d.offres} offres)`}</li>)}</ul>}</div>
              <div><h3>Par service</h3>{st.delais.parService.length === 0 ? <p>—</p> : <ul className={s.liste}>{st.delais.parService.map((d) => <li key={d.cle}>{d.cle} : {fr1(d.moyenne)} jours{d.offres === 1 ? " (1 offre)" : ` (${d.offres} offres)`}</li>)}</ul>}</div>
            </div>
          </Carte>
          <Carte as="section" aria-labelledby="t-taux">
            <h2 id="t-taux">Taux de conversion par étape</h2>
            <table className={s.tableauSimple}>
              <caption className="sr-only">Taux de conversion par étape</caption>
              <thead><tr><th scope="col">Étape</th><th scope="col">Ont atteint l'étape</th><th scope="col">Ont atteint la suivante</th><th scope="col">Taux</th></tr></thead>
              <tbody>{st.taux.map((t) => (
                <tr key={t.de}><td>{t.de} → {t.vers}</td><td>{t.depart}</td><td>{t.arrivee}</td><td title={t.pourcent === null ? "Aucune candidature n'a atteint cette étape." : undefined}>{t.pourcent === null ? "—" : `${fr1(t.pourcent)} %`}</td></tr>
              ))}</tbody>
            </table>
          </Carte>
          <Carte as="section" aria-labelledby="t-sources">
            <h2 id="t-sources">Répartition des sources</h2>
            {st.sources.total === 0 ? <p>Aucune candidature.</p> : (
              <table className={s.tableauSimple}>
                <caption className="sr-only">Répartition des sources de candidature</caption>
                <thead><tr><th scope="col">Source</th><th scope="col">Candidatures</th><th scope="col">Part</th></tr></thead>
                <tbody>{st.sources.lignes.map((l) => <tr key={l.source}><td>{l.source}</td><td>{l.nombre}</td><td>{l.pourcent === null ? "—" : `${fr1(l.pourcent)} %`}</td></tr>)}<tr><th scope="row">Total</th><td>{st.sources.total}</td><td /></tr></tbody>
              </table>
            )}
          </Carte>
          <Carte as="section" aria-labelledby="t-mois">
            <h2 id="t-mois">Recrutements par mois en {st.mois.annee}</h2>
            <p className={s.aide}>Un recrutement est compté dans le mois de la décision (passage en « Intégré »).</p>
            <ul className={s.barres}>
              {st.mois.valeurs.map((v, i) => (
                <li key={i} className={s.barre}><span>{MOIS[i]}</span><span className={s.barreFond}><span className={s.barreValeur} style={{ display: "block", width: `${(v / max) * 100}%` }} /></span><strong>{v}</strong></li>
              ))}
            </ul>
          </Carte>
        </>
      )}
    </div>
  );
}
