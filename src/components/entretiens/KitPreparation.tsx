"use client";
/** Kit de préparation (E-08, RG-ENT-44) : lecture seule, repliable. La personne évaluée prépare son bilan ; l'évaluateur relit l'année écoulée. Jamais de potentiel ni de 9-box. */
import { dateFr, HORIZONS_SOUHAIT, TYPES_SOUHAIT } from "@/lib/entretiens/regles";
import type { EntretienVue } from "@/lib/entretiens/entretien";
import s from "./entretiens.module.css";

export default function KitPreparation({ kit, role }: { kit: NonNullable<EntretienVue["kit"]>; role: "evalue" | "evaluateur" | "lecture" }) {
  const p = kit.precedent;
  return (
    <details className={s.kitPrepa}>
      <summary><span>{role === "evalue" ? "Prépare ton entretien" : "Fiche de préparation"}</span><span className={s.kitOuvrir}>{role === "evalue" ? "4 questions pour t'aider" : "Voir"}</span></summary>
      <div className={s.kitCorps}>
        {p ? (
          <p>Dernier entretien signé : <strong>{p.campagne}</strong> le {dateFr(p.signeLe.slice(0, 10))}{p.evaluation ? ` · évaluation globale : ${p.evaluation}` : ""}.</p>
        ) : <p className="legende">Pas encore d&apos;entretien précédent.</p>}
        {kit.objectifs.length > 0 ? (
          <>
            <h4>Objectifs de l&apos;année écoulée</h4>
            <ul className={s.listeAvancement}>
              {kit.objectifs.map((o, i) => (
                <li key={i}>
                  <strong>{o.intitule}</strong>
                  <span className="legende">{o.echeance ? `échéance ${dateFr(o.echeance)}` : ""}</span>
                  <span className={s.barreAvancement} role="progressbar" aria-valuenow={Math.min(o.pct, 100)} aria-valuemin={0} aria-valuemax={100} aria-label={`Avancement de ${o.intitule}`}><span style={{ width: `${Math.min(o.pct, 100)}%` }} /></span>
                  <span>{o.pct} %</span>
                </li>
              ))}
            </ul>
          </>
        ) : p ? <p className="legende">Aucun objectif fixé lors du dernier entretien.</p> : null}
        {p?.souhaits?.type && (
          <p>Souhaits exprimés : {TYPES_SOUHAIT[p.souhaits.type]}{p.souhaits.horizon ? ` (${HORIZONS_SOUHAIT[p.souhaits.horizon]})` : ""}{p.souhaits.poste ? ` · poste visé : ${p.souhaits.poste}` : ""}.</p>
        )}
        {role === "evaluateur" && kit.competencesPoste.length > 0 && <p>Compétences du poste : {kit.competencesPoste.join(", ")}.</p>}
        {role === "evalue" && (
          <>
            <h4 className={s.kitTitreQuestions}>{kit.questions.length} questions pour préparer ton bilan</h4>
            <ol className={s.kitQuestions}>{kit.questions.map((q) => <li key={q}>{q}</li>)}</ol>
          </>
        )}
      </div>
    </details>
  );
}
