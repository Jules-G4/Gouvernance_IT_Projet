/**
 * Équité des évaluations (E-09, RG-ENT-61) : section RH seule, repliée en bas de Pilotage (D-701 ; avant : sous les trois sous-onglets de Talents). Répartition des évaluations globales par évaluateur (5 entretiens signés au moins).
 * Composant d'affichage : tout le calcul est fait côté serveur (equite.ts).
 */
import { Badge, EtatVide } from "@/components/ui/base";
import { NIVEAUX } from "@/lib/entretiens/regles";
import { SEUIL_EQUITE, type Equite } from "@/lib/entretiens/equite";
import c from "./entretiens.module.css";

const virgule = (n: number) => n.toString().replace(".", ",");

export default function EquiteEvaluations({ equite }: { equite: Equite }) {
  return (
    <details className={`${c.groupeSuivi} ${c.equite}`}>
      <summary id="titre-equite"><span>Équité des évaluations</span></summary>
      <p className="legende">Répartition des évaluations globales des derniers entretiens annuels signés, par évaluateur. Un évaluateur apparaît à partir de {SEUIL_EQUITE} entretiens signés. C&apos;est un repère pour échanger, pas un jugement.</p>
      {equite.lignes.length === 0 ? (
        <EtatVide titre="Pas encore assez d'entretiens signés">{`Il faut ${SEUIL_EQUITE} entretiens signés au moins par évaluateur.`}</EtatVide>
      ) : (
        <>
          <ul className={c.legendeEquite} aria-label="Niveaux d'évaluation">
            {NIVEAUX.map((n, i) => <li key={n}><span className={c.pastilleNiveau} data-niveau={i + 1} aria-hidden="true" />{n}</li>)}
          </ul>
          <ul className={c.listeEquite}>
            {equite.lignes.map((l) => (
              <li key={l.evaluateurId} className={c.ligneEquite}>
                <div className={c.identiteEquite}>
                  <strong>{l.evaluateur}</strong>
                  <span className={c.meta}>{l.service} · {l.total} entretiens</span>
                </div>
                <div className={c.repartitionEquite} role="img" aria-label={`Répartition : ${NIVEAUX.map((n, i) => `${n} ${l.repartition[i]}`).join(", ")}`}>
                  {l.repartition.map((n, i) => n > 0 && <span key={i} className={c.segmentEquite} data-niveau={i + 1} style={{ flexGrow: n }} title={`${NIVEAUX[i]} : ${n}`}>{n}</span>)}
                </div>
                <div className={c.moyenneEquite}>
                  <strong>{virgule(l.moyenne)} / 5</strong>
                  {l.note ? <Badge statut="attention">{l.note}</Badge> : <span className={c.meta}>Dans la moyenne</span>}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      {equite.moyenneGenerale !== null && <p className="legende">Moyenne de l&apos;ensemble : {virgule(equite.moyenneGenerale)} / 5 ({equite.total} entretiens).{equite.masques > 0 ? ` ${equite.masques} évaluateur${equite.masques > 1 ? "s" : ""} sous le seuil, non affiché${equite.masques > 1 ? "s" : ""}.` : ""}</p>}
    </details>
  );
}
