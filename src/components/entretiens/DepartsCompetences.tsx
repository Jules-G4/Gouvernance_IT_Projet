/**
 * Sous-onglet « Départs et compétences » (RG-ENT-84, RG-ENT-85, D-671, matrice 11.13 TAL-05 à 07). Affichage seulement : le serveur a déjà décidé
 * de ce qui se voit (RH nominatif ; manager compteurs sans nom, 1 à 4 masqués). Chaque graphique a son tableau équivalent (accessibilité) construit sur la même réponse.
 * L'état n'est jamais porté par la couleur seule : mot + icône.
 * D-701 : départs en grand, compétences dessous en tableau (noms en pastilles), « Comment c'est calculé ? » replié ; rien à saisir (signaux calculés).
 */
import { Badge, EtatVide } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { NIVEAUX, type Niveau } from "@/lib/entretiens/departs-competences";
import type { VueDeparts } from "@/lib/entretiens/departs-service";
import c from "./entretiens.module.css";

const LIB: Record<Niveau, string> = { faible: "Faible", moyen: "Moyen", eleve: "Élevé" };
const valeur = (n: number | "masque") => (n === "masque" ? "Effectif trop petit" : String(n));

export default function DepartsCompetences({ vue }: { vue: VueDeparts }) {
  return (
    <div className={c.pile}>
      <details className={c.groupeSuivi}>
        <summary><span>Comment c&apos;est calculé ?</span></summary>
        <p><strong>Risque de départ élevé</strong> : fin de contrat dans les 12 mois, ou souhait « changer de métier » ou « mobilité géographique » exprimé à l&apos;entretien pour moins d&apos;un an. <strong>Moyen</strong> : même souhait pour 1 à 2 ans.</p>
        <p><strong>Impact élevé</strong> : titulaire d&apos;un poste clé. <strong>Moyen</strong> : performance forte ou potentiel fort.</p>
        <p><strong>Compétence critique</strong> : demandée par un poste clé et portée par 2 personnes au plus.</p>
        <p className="legende">Rien à saisir ici : les souhaits viennent de la section 4 de l&apos;entretien, la fin de contrat de la fiche. Ce sont des signaux, pas une prédiction.</p>
      </details>
      <div className={c.pile}>
        <section aria-labelledby="titre-departs" data-testid="graphique-departs">
          <h3 id="titre-departs">Départs critiques</h3>
          <p className="legende">Risque de départ (colonnes) × impact de la perte (lignes).{vue.nominatif ? "" : " Tu vois des nombres, pas des noms."}</p>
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
          <p className="legende">Demandées par un poste clé et portées par 2 personnes au plus.</p>
          {vue.competences.length === 0 ? <EtatVide icone="coche" titre="Aucune compétence critique avec ces filtres.">Rien à signaler pour le moment.</EtatVide> : (
            <>
              <table className={c.tableauEquivalent}>
                <thead><tr><th>Compétence</th>{vue.nominatif && <th>Postes clés</th>}<th>Personnes qui la portent</th></tr></thead>
                <tbody>
                  {vue.competences.map((x) => (
                    <tr key={x.competence}>
                      <td><strong><Icone nom="attention" taille={14} /> {x.competence}</strong></td>
                      {vue.nominatif && <td>{x.postesCles ?? 0}</td>}
                      <td>{x.noms && x.noms.length > 0 ? x.noms.map((n) => <span key={n} className={c.pastilleNom}>{n}</span>) : x.porteurs}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
