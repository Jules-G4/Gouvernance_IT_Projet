/**
 * RB-16 : statistiques de recrutement (CDC §7.6), RH_ADMIN en vue RH seulement. Calculées par le serveur à la demande, jamais exportées.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import s from "@/components/recrutement/recrutement.module.css";
import { Bouton, Carte, EtatVide, Selecteur, Tableau } from "@/components/ui/base";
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
        <Selecteur id="f-offre" name="offre" libelle="Offre" largeur="auto" defaultValue={st.filtre.offre ?? ""}>
          <option value="">Toutes les offres</option>{st.offres.map((o) => <option key={o.id} value={o.id}>{o.intitule}</option>)}
        </Selecteur>
        <Selecteur id="f-annee" name="annee" libelle="Année" largeur="auto" defaultValue={String(st.filtre.annee)}><option>2026</option><option>2027</option></Selecteur>
        <Bouton type="submit" variante="secondaire">Afficher</Bouton>
      </form>
      <p className="legende">Calculées à l'instant : {dateHeure(st.calculeesLe)}. Les pourcentages sont arrondis : leur total peut valoir 99,9 %. Aucun export.</p>
      {st.parOffre.length === 0 ? <EtatVide titre="Aucune statistique disponible." /> : (
        <>
          <div className={s.grilleChiffres}>
            <Carte><h2>Offres actives</h2><p className={`chiffre ${s.grandChiffre}`}>{st.offresActives}</p></Carte>
            <Carte><h2>Recrutements en {st.mois.annee}</h2><p className={`chiffre ${s.grandChiffre}`}>{st.mois.total}</p></Carte>
          </div>
          <Carte as="section" aria-labelledby="t-recues">
            <h2 id="t-recues">Candidatures reçues par offre</h2>
            <Tableau
              legende="Candidatures reçues par offre"
              colonnes={[{ cle: "offre", titre: "Offre" }, { cle: "statut", titre: "Statut" }, { cle: "nb", titre: "Candidatures reçues" }]}
              lignes={st.parOffre.map((o) => ({ cle: o.id, cellules: { offre: o.intitule, statut: LIBELLE_STATUT[o.statut as StatutOffre], nb: o.candidatures } }))}
            />
          </Carte>
          <Carte as="section" aria-labelledby="t-delai">
            <h2 id="t-delai">Délai moyen de recrutement</h2>
            <p className="legende">En jours, de la publication de l'offre au passage en « Intégré ». Offres pourvues seulement.</p>
            <div className={s.trois}>
              <div><h3>Par poste</h3>{st.delais.parPoste.length === 0 ? <p>—</p> : <ul className={s.liste}>{st.delais.parPoste.map((d) => <li key={d.cle}>{d.cle} : {fr1(d.moyenne)} jours{d.offres === 1 ? " (1 offre)" : ` (${d.offres} offres)`}</li>)}</ul>}</div>
              <div><h3>Par service</h3>{st.delais.parService.length === 0 ? <p>—</p> : <ul className={s.liste}>{st.delais.parService.map((d) => <li key={d.cle}>{d.cle} : {fr1(d.moyenne)} jours{d.offres === 1 ? " (1 offre)" : ` (${d.offres} offres)`}</li>)}</ul>}</div>
            </div>
          </Carte>
          <Carte as="section" aria-labelledby="t-taux">
            <h2 id="t-taux">Taux de conversion par étape</h2>
            <Tableau
              legende="Taux de conversion par étape"
              colonnes={[{ cle: "etape", titre: "Étape" }, { cle: "depart", titre: "Ont atteint l'étape" }, { cle: "arrivee", titre: "Ont atteint la suivante" }, { cle: "taux", titre: "Taux" }]}
              lignes={st.taux.map((t) => ({
                cle: t.de,
                cellules: {
                  etape: `${t.de} → ${t.vers}`, depart: t.depart, arrivee: t.arrivee,
                  taux: <span title={t.pourcent === null ? "Aucune candidature n'a atteint cette étape." : undefined}>{t.pourcent === null ? "—" : `${fr1(t.pourcent)} %`}</span>,
                },
              }))}
            />
          </Carte>
          <Carte as="section" aria-labelledby="t-sources">
            <h2 id="t-sources">Répartition des sources</h2>
            <Tableau
              legende="Répartition des sources de candidature"
              vide={{ titre: "Aucune candidature." }}
              colonnes={[{ cle: "source", titre: "Source" }, { cle: "nb", titre: "Candidatures" }, { cle: "part", titre: "Part" }]}
              lignes={st.sources.total === 0 ? [] : [
                ...st.sources.lignes.map((l) => ({ cle: l.source, cellules: { source: l.source, nb: l.nombre, part: l.pourcent === null ? "—" : `${fr1(l.pourcent)} %` } })),
                { cle: "total", cellules: { source: <strong>Total</strong>, nb: <strong>{st.sources.total}</strong>, part: "" } },
              ]}
            />
          </Carte>
          <Carte as="section" aria-labelledby="t-mois">
            <h2 id="t-mois">Recrutements par mois en {st.mois.annee}</h2>
            <p className="legende">Un recrutement est compté dans le mois de la décision (passage en « Intégré »).</p>
            <ul className={s.barres}>
              {st.mois.valeurs.map((v, i) => (
                <li key={i} className={s.barre}><span>{MOIS[i]}</span><span className={s.barreFond}><span className={s.barreValeur} style={{ width: `${(v / max) * 100}%` }} /></span><strong>{v}</strong></li>
              ))}
            </ul>
          </Carte>
        </>
      )}
    </div>
  );
}
