/**
 * Plateau « jeu de l'oie » d'un entretien (D-672, maquette validée le 28/12/2026) : cases reliées, pion « Tu es ici ».
 * Affichage seulement : les cases viennent de plateauEntretien (calcul pur, sans contenu d'entretien). L'état est dit en mots et en icône, jamais par la couleur seule.
 */
import { Icone } from "@/components/ui/Icone";
import type { CasePlateau } from "@/lib/entretiens/plateau";
import c from "./entretiens.module.css";

const ICONE: Record<CasePlateau["id"], "calendrier" | "info" | "question" | "fichier" | "coche" | "historique"> = {
  programmation: "calendrier", preparation: "info", entretien: "question", redaction: "fichier", relecture: "coche", signature: "historique",
};

export default function PlateauEntretien({ titre, sousTitre, cases }: { titre: string; sousTitre?: string; cases: CasePlateau[] }) {
  return (
    <section className={c.plateau} aria-label={titre} data-testid="plateau-entretien">
      <h3 className={c.plateauTitre}>{titre}{sousTitre && <span className="legende"> · {sousTitre}</span>}</h3>
      <ol className={c.cheminPlateau}>
        {cases.map((x) => (
          <li key={x.id} className={c.casePlateau} data-etat={x.etat} data-testid={`case-${x.id}`} aria-current={x.etat === "ici" ? "step" : undefined}>
            <span className={c.rondCase} aria-hidden="true"><Icone nom={x.etat === "fait" ? "coche" : ICONE[x.id]} taille={24} /></span>
            <div className={c.texteCase}>
              <b>{x.titre}</b>
              <small>{x.sous}</small>
              <span className={c.quiCase}>{x.qui}</span>
            </div>
            {x.etat === "ici" && <span className={c.pionCase}>Tu es ici</span>}
            <span className="sr-only">{x.etat === "fait" ? "Étape faite" : x.etat === "ici" ? "Étape en cours" : "Étape à venir"}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
