"use client";
/**
 * Sous-onglet « Départs et compétences » (RG-ENT-84, RG-ENT-85, D-671, D-701, matrice 11.13 TAL-05 à 07). Affichage seulement : le serveur a déjà décidé
 * de ce qui se voit (RH nominatif ; manager compteurs sans nom, 1 à 4 masqués). Chaque graphique a son tableau équivalent (accessibilité) construit sur la même réponse.
 * L'état n'est jamais porté par la couleur seule : mot + icône. D-701 : départs en grand (RH : chaque case s'ouvre sur la liste des personnes, fiche en un clic),
 * compétences critiques en cartes (poste clé nommé, personnes en pastilles) ; rien à saisir (signaux calculés).
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge, EtatVide } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { NIVEAUX, type Niveau } from "@/lib/entretiens/departs-competences";
import type { VueDeparts } from "@/lib/entretiens/departs-service";
import c from "./entretiens.module.css";

const LIB: Record<Niveau, string> = { faible: "Faible", moyen: "Moyen", eleve: "Élevé" };
const valeur = (n: number | "masque") => (n === "masque" ? "Effectif trop petit" : String(n));
const initiales = (nom: string) => nom.split(/\s+/).map((m) => m[0] ?? "").join("").slice(0, 2).toUpperCase();

export default function DepartsCompetences({ vue }: { vue: VueDeparts }) {
  const [ouverte, setOuverte] = useState<[Niveau, Niveau] | null>(null);
  useEffect(() => { if (ouverte) document.getElementById("titre-case-depart")?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [ouverte]);
  const liste = ouverte && vue.personnes ? vue.personnes[ouverte[0]][ouverte[1]] : null;
  const signalDe = new Map((vue.critiques ?? []).map((x) => [x.id, x.signal]));
  return (
    <div className={c.pile}>
      <section aria-labelledby="titre-departs" data-testid="graphique-departs" className={c.pile}>
        <div className={c.ligneTitreSection}><h3 id="titre-departs">Départs critiques</h3><span className="legende">Risque de départ (colonnes) × impact de la perte (lignes).{vue.nominatif ? "" : " Tu vois des nombres, pas des noms."}</span></div>
        <div className={c.matriceDeparts} role="table" aria-label="Départs : impact de la perte en lignes, risque de départ en colonnes">
          {[...NIVEAUX].reverse().map((imp) => (
            <div key={imp} role="row" className={c.rangeeNeuf}>
              <div className={c.axe} role="rowheader">{`Impact ${LIB[imp].toLowerCase()}`}</div>
              {NIVEAUX.map((r) => {
                const critique = imp === "eleve" && r === "eleve";
                const actif = ouverte !== null && ouverte[0] === imp && ouverte[1] === r;
                const contenu = (
                  <>
                    <span className={c.zoneNom}>{critique && <Icone nom="attention" taille={14} />}{critique ? "Critique" : ""}</span>
                    <span className={c.nombreCase}>{valeur(vue.compteurs[imp][r])}</span>
                  </>
                );
                return (
                  <div key={r} role="cell" className={`${c.case} ${critique ? c.zoneTraiter : c.zoneSolide} ${actif ? c.caseActive : ""}`}>
                    {vue.personnes && vue.compteurs[imp][r] !== 0 ? (
                      <button type="button" className={c.caseDepart} aria-pressed={actif} aria-label={`Impact ${LIB[imp].toLowerCase()}, risque ${LIB[r].toLowerCase()} : ${valeur(vue.compteurs[imp][r])} personnes, ${actif ? "fermer la liste" : "voir la liste"}`} onClick={() => setOuverte(actif ? null : [imp, r])}>{contenu}</button>
                    ) : contenu}
                  </div>
                );
              })}
            </div>
          ))}
          <div className={c.axe} />
          {NIVEAUX.map((r) => <div key={r} className={c.axe} role="columnheader">{`Risque ${LIB[r].toLowerCase()}`}</div>)}
        </div>
        {ouverte && liste && (
          <section className={c.personnesCase} aria-labelledby="titre-case-depart" aria-live="polite">
            <div className={c.entetePersonnesCase}>
              <h4 id="titre-case-depart">{`Impact ${LIB[ouverte[0]].toLowerCase()} · risque ${LIB[ouverte[1]].toLowerCase()} · ${liste.length} personne${liste.length > 1 ? "s" : ""}`}</h4>
              <button type="button" className={c.fermerCase} onClick={() => setOuverte(null)}>Fermer</button>
            </div>
            <ul className={c.listeNoms}>
              {liste.map((p) => (
                <li key={p.id}>
                  <Link href={`/collaborateurs/${p.id}`} className={c.nomLienDiscret} aria-label={`Voir la fiche de ${p.nom}`}>{p.nom}</Link>
                  <span className={c.meta}> · {p.service}{signalDe.get(p.id) ? ` · ${signalDe.get(p.id)}` : ""}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        <details className={c.groupeSuivi}>
          <summary><span>Tableau équivalent</span></summary>
          <table className={c.tableauEquivalent}>
            <thead><tr><th>Risque</th><th>Impact</th><th>Nombre</th></tr></thead>
            <tbody>{NIVEAUX.flatMap((r) => NIVEAUX.map((imp) => <tr key={`${r}-${imp}`}><td>{LIB[r]}</td><td>{LIB[imp]}</td><td>{valeur(vue.compteurs[imp][r])}</td></tr>))}</tbody>
          </table>
        </details>
        {!ouverte && (vue.nominatif ? (
          vue.critiques && vue.critiques.length > 0 ? (
            <ul className={c.cartesPersonnes} aria-label="Départs critiques">
              {vue.critiques.map((p) => (
                <li key={p.id} className={c.cartePersonne}>
                  <span className={c.textesPersonne}><Link href={`/collaborateurs/${p.id}`} className={c.nomLienDiscret}><strong>{p.nom}</strong></Link><span className={c.meta}>{p.poste} · {p.service}</span></span>
                  <Badge statut="erreur" icone="attention">{p.signal}</Badge>
                </li>
              ))}
            </ul>
          ) : <EtatVide icone="coche" titre="Aucun départ critique avec ces filtres.">Aucune personne n&apos;est à la fois à risque élevé et à impact élevé.</EtatVide>
        ) : (
          <p className="legende">{vue.nbCritiques === "masque" ? "Départs critiques dans ta ligne : effectif trop petit pour être affiché (moins de 5 personnes)." : `Départs critiques dans ta ligne : ${vue.nbCritiques}. Les noms sont réservés à la RH.`}</p>
        ))}
      </section>
      <section aria-labelledby="titre-competences" data-testid="graphique-competences" className={c.pile}>
        <div className={c.ligneTitreSection}>
          <h3 id="titre-competences">Compétences critiques</h3>
          {vue.competences.length > 0 && <Badge statut="attention" icone="attention">{`${vue.competences.length} compétence${vue.competences.length > 1 ? "s" : ""} à sécuriser`}</Badge>}
        </div>
        {vue.competences.length === 0 ? <EtatVide icone="coche" titre="Aucune compétence critique avec ces filtres.">Rien à signaler pour le moment.</EtatVide> : (
          <ul className={c.cartesCompetences}>
            {vue.competences.map((x) => (
              <li key={x.competence} className={c.carteCompetenceCritique}>
                <div className={c.ligneTitreSection}><h4>{x.competence}</h4><Badge statut="attention" icone="attention">{x.porteurs.replace(/^1 ou 2 personnes$/, "1 ou 2 personnes seulement").replace(/^(\d+ personnes?)$/, "$1 seulement")}</Badge></div>
                {vue.nominatif && x.postes && x.postes.length > 0 && (
                  <p className={c.libelleCarte}><span>{`Demandée par ${x.postes.length > 1 ? "les postes clés" : "le poste clé"}`}</span>{x.postes.join(", ")}</p>
                )}
                {x.noms && x.noms.length > 0 && (
                  <p className={c.libelleCarte}><span>Elles la portent</span>
                    <span className={c.pastillesNoms}>{x.noms.map((n) => <span key={n} className={c.pastilleNom}><i aria-hidden="true">{initiales(n)}</i>{n}</span>)}</span>
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
