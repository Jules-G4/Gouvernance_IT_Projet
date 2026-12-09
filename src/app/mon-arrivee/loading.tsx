// D-355 (audit Onboarding 09/12) : « Mon arrivée » est hors du groupe (app) et n'avait ni chargement ni erreur propres.
export default function ChargementMonArrivee() {
  return <main role="status" aria-busy="true" aria-label="Chargement de mon arrivée"><p>Chargement de ton dossier d&apos;arrivée…</p></main>;
}
