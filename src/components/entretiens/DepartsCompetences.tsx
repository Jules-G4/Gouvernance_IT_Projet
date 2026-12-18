/**
 * Sous-onglet « Départs et compétences critiques » (RG-ENT-84, RG-ENT-85, D-671, matrice 11.13 TAL-05 à 07). Affichage seulement : le serveur a déjà décidé
 * de ce qui se voit (RH nominatif ; manager compteurs sans nom, 1 à 4 masqués). Chaque graphique a son tableau équivalent (accessibilité) construit sur la même réponse.
 * L'état n'est jamais porté par la couleur seule : mot + icône.
 */
import { Badge, EtatVide } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { NIVEAUX, type Niveau } from "@/lib/entretiens/departs-competences";
import type { VueDeparts } from "@/lib/entretiens/departs-service";
import c from "./entretiens.module.css";

const LIB: Record<Niveau, string> = { faible: "Faible", moyen: "Moyen", eleve: "Élevé" };
const valeur = (n: number | "masque") => (n === "masque" ? "Effectif trop petit" : String(n));

export default function DepartsCompetences({ vue }: { vue: VueDeparts }) {
  const maxBarre = Math.max(1, ...vue.competences.map((x) => Number.parseInt(x.porteurs, 10) || 2));
  return (
    <div className={c.pile}>
      <p className={c.bandeauSignal} role="note"><Icone nom="info" taille={16} /> Signaux issus des entretiens et des contrats, pas une prédiction.</p>
      <div className={c.deuxBlocs}>
        <section aria-labelledby="titre-departs" data-testid="graphique-departs">
          <h3 id="titre-departs">Départs critiques</h3>
          <p className="legende">Risque de départ (colonnes) et impact de la perte (lignes). {vue.nominatif ? "" : "Tu vois des nombres, pas des noms."}</p>
          <div className={c.matriceDeparts} role="table" aria-label="Départs : impact de la perte en lignes, risque de départ en colonnes">
            {[...NIVEAUX].reverse().map((imp) => (
              <div key={imp} role="row" className={c.rangeeNeuf}>
                <div className={c.axe} role="rowheader">{`Impact ${LIB[imp].toLowerCase()}`}</div>
                {NIVEAUX.map((r) => {
                  const critique = imp === "eleve" && r === "eleve";
                  return (
                    <div key={r} role="cell" className={`${c.case} ${critique ? c.zoneTraiter : c.zoneSolide}`}>
                      <span className={c.zoneNom}>{critique && <Icone nom="attention" taille={14} />}{critique ? "Critique" : ""}</span>
                      <span className={c.nombreCase}>{valeur(vue.compteurs[imp][r])}</span>
                    </div>
                  );
                })}
              </div>
            ))}
            <div className={c.axe} />
            {NIVEAUX.map((r) => <div key={r} className={c.axe} role="columnheader">{`Risque ${LIB[r].toLowerCase()}`}</div>)}
          </div>
          <details className={c.groupeSuivi}>
            <summary><span>Tableau équivalent</span></summary>
            <table className={c.tableauEquivalent}>
              <thead><tr><th>Risque</th><th>Impact</th><th>Nombre</th></tr></thead>
              <tbody>{NIVEAUX.flatMap((r) => NIVEAUX.map((imp) => <tr key={`${r}-${imp}`}><td>{LIB[r]}</td><td>{LIB[imp]}</td><td>{valeur(vue.compteurs[imp][r])}</td></tr>))}</tbody>
            </table>
          </details>
          {vue.nominatif ? (
            vue.critiques && vue.critiques.length > 0 ? (
              <ul className={c.cartesPersonnes} aria-label="Départs critiques">
                {vue.critiques.map((p) => (
                  <li key={p.id} className={c.cartePersonne}>
                    <span className={c.textesPersonne}><strong>{p.nom}</strong><span className={c.meta}>{p.poste} · {p.service}</span></span>
                    <Badge statut="erreur" icone="attention">{p.signal}</Badge>
                  </li>
                ))}
              </ul>
            ) : <EtatVide icone="coche" titre="Aucun départ critique avec ces filtres.">Aucune personne n&apos;est à la fois à risque élevé et à impact élevé.</EtatVide>
          ) : (
            <p className="legende">{vue.nbCritiques === "masque" ? "Départs critiques dans ta ligne : effectif trop petit pour être affiché (moins de 5 personnes)." : `Départs critiques dans ta ligne : ${vue.nbCritiques}. Les noms sont réservés à la RH.`}</p>
          )}
        </section>
        <section aria-labelledby="titre-competences" data-testid="graphique-competences">
          <h3 id="titre-competences">Compétences critiques</h3>
          <p className="legende">Requises par au moins un poste clé et portées par 2 personnes au plus.</p>
          {vue.competences.length === 0 ? <EtatVide icone="coche" titre="Aucune compétence critique avec ces filtres.">Rien à signaler pour le moment.</EtatVide> : (
            <>
              <ul className={c.barresCompetences}>
                {vue.competences.map((x) => {
                  const n = Number.parseInt(x.porteurs, 10);
                  return (
                    <li key={x.competence}>
                      <span className={c.nomCompetence}><Icone nom="attention" taille={14} /> {x.competence}</span>
                      <span className={c.barreCompetence} aria-hidden="true"><span style={{ width: `${Math.max(8, ((Number.isNaN(n) ? 2 : n) / maxBarre) * 100)}%` }} /></span>
                      <span className={c.valeurCompetence}>{x.porteurs}{x.postesCles ? ` · ${x.postesCles} poste${x.postesCles > 1 ? "s" : ""} clé${x.postesCles > 1 ? "s" : ""}` : ""}</span>
                      {x.noms && x.noms.length > 0 && <span className={c.meta}>{x.noms.join(", ")}</span>}
                    </li>
                  );
                })}
              </ul>
              <details className={c.groupeSuivi}>
                <summary><span>Tableau équivalent</span></summary>
                <table className={c.tableauEquivalent}>
                  <thead><tr><th>Compétence</th><th>Porteurs</th>{vue.nominatif && <th>Postes clés</th>}</tr></thead>
                  <tbody>{vue.competences.map((x) => <tr key={x.competence}><td>{x.competence}</td><td>{x.porteurs}</td>{vue.nominatif && <td>{x.postesCles ?? 0}</td>}</tr>)}</tbody>
                </table>
              </details>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
