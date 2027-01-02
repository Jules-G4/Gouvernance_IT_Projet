/**
 * D-363 : squelette de chargement commun (titre, barre de filtres, lignes) pour les routes sans squelette propre.
 * Affiché après 400 ms seulement (pas de clignotement) ; annoncé « chargement en cours » aux lecteurs d'écran ; aucune donnée.
 */
import p from "@/components/pages/pages.module.css";
import s from "./ui.module.css";

/** RG-GTA-257 : `immediat` affiche le squelette tout de suite (pas d'écran vide) ; `avatars` dessine des lignes « rond + deux traits » comme le fil « À traiter ». */
export default function SqueletteChargement({ lignes = 6, libelle = "Chargement en cours", immediat = false, avatars = false }: { lignes?: number; libelle?: string; immediat?: boolean; avatars?: boolean }) {
  return (
    <div className={immediat ? undefined : p.chargementDiffere} role="status" aria-busy="true" aria-label={libelle}>
      <div className={s.squelettePage} aria-hidden="true">
        <span className={s.squeletteTitre} />
        <span className={s.squeletteFiltres} />
        {Array.from({ length: lignes }, (_, i) => avatars
          ? <span key={i} className={s.squeletteFil}><span className={s.squeletteRond} /><span className={s.squeletteTraits}><span /><span /></span></span>
          : <span key={i} className={s.squeletteLigne} />)}
      </div>
      <span className="sr-only">{libelle}…</span>
    </div>
  );
}
