/**
 * Parcours d'un entretien (D-672 ; D-698, maquette du 29/12/2026) : une rangée d'étapes numérotées, étape en cours = cadre + pastille « En cours ».
 * Affichage seulement : les cases viennent de plateauEntretien (calcul pur, sans contenu d'entretien). L'état est dit en mots et en icône, jamais par la couleur seule.
 */
import { Icone } from "@/components/ui/Icone";
import type { CasePlateau } from "@/lib/entretiens/plateau";
import c from "./entretiens.module.css";

export default function PlateauEntretien({ titre, sousTitre, cases }: { titre: string; sousTitre?: string; cases: CasePlateau[] }) {
  return (
    <section className={c.plateau} aria-label={titre} data-testid="plateau-entretien">
      <h3 className={c.plateauTitre}>{titre}{sousTitre && <span className="legende"> · {sousTitre}</span>}</h3>
      <ol className={c.cheminPlateau} style={{ ["--cases" as string]: cases.length }}>
        {cases.map((x, i) => (
          <li key={x.id} className={c.casePlateau} data-etat={x.etat} data-testid={`case-${x.id}`} aria-current={x.etat === "ici" ? "step" : undefined}>
            <span className={c.rondCase} aria-hidden="true">{x.etat === "fait" ? <Icone nom="coche" taille={16} /> : i + 1}</span>
            <div className={c.texteCase}>
              <b>{x.titre}</b>
              <small>{x.sous}</small>
              <span className={c.quiCase}>{x.qui}</span>
            </div>
            {x.etat === "ici" && <span className={c.pionCase}>● En cours</span>}
            <span className="sr-only">{x.etat === "fait" ? "Étape faite" : x.etat === "ici" ? "Étape en cours" : "Étape à venir"}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
