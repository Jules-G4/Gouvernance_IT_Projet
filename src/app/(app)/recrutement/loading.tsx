// D-349 : chargement propre au Recrutement (audit UX 09/12) : squelette de tableau au lieu d'un écran figé ; affiché après 400 ms seulement (pas de clignotement).
import s from "@/components/recrutement/recrutement.module.css";
import p from "@/components/pages/pages.module.css";

export default function ChargementRecrutement() {
  return (
    <div className={p.chargementDiffere} role="status" aria-busy="true" aria-label="Chargement du recrutement">
      <div className={s.squeletteModule} aria-hidden="true">
        <span className={s.squeletteTitre} />
        <div className={s.squeletteColonnes}>{[0, 1, 2, 3, 4].map((i) => <span key={i} />)}</div>
      </div>
      <span className="sr-only">Chargement en cours…</span>
    </div>
  );
}
