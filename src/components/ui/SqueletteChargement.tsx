/**
 * D-363 : squelette de chargement commun (titre, barre de filtres, lignes) pour les routes sans squelette propre.
 * Affiché après 400 ms seulement (pas de clignotement) ; annoncé « chargement en cours » aux lecteurs d'écran ; aucune donnée.
 */
import p from "@/components/pages/pages.module.css";
import s from "./ui.module.css";

export default function SqueletteChargement({ lignes = 6, libelle = "Chargement en cours" }: { lignes?: number; libelle?: string }) {
  return (
    <div className={p.chargementDiffere} role="status" aria-busy="true" aria-label={libelle}>
      <div className={s.squelettePage} aria-hidden="true">
        <span className={s.squeletteTitre} />
        <span className={s.squeletteFiltres} />
        {Array.from({ length: lignes }, (_, i) => <span key={i} className={s.squeletteLigne} />)}
      </div>
      <span className="sr-only">{libelle}…</span>
    </div>
  );
}
