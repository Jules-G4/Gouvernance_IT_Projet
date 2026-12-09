// D-356 (audit People analytics 09/12) : squelette affiché après 400 ms seulement ; un changement d'onglet ne laisse plus l'écran figé.
import s from "@/components/recrutement/recrutement.module.css";
import p from "@/components/pages/pages.module.css";

export default function ChargementPeopleAnalytics() {
  return (
    <div className={p.chargementDiffere} role="status" aria-busy="true" aria-label="Chargement de People analytics">
      <div className={s.squeletteModule} aria-hidden="true">
        <span className={s.squeletteTitre} />
        <div className={s.squeletteColonnes}>{[0, 1, 2, 3, 4].map((i) => <span key={i} />)}</div>
      </div>
      <span className="sr-only">Chargement en cours…</span>
    </div>
  );
}
