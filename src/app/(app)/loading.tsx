import { JulesState } from "@/components/jules/Jules";
import { ALT_JULES, CHARGEMENT } from "@/lib/libelles";
import s from "@/components/pages/pages.module.css";

/** État « chargement » (R-10) : affiché seulement après 400 ms d'attente, pour éviter le clignotement. */
export default function Chargement() {
  return (
    <div className={s.chargementDiffere}>
      <JulesState etat="chargement" titre={CHARGEMENT.titre} texte={<p>{CHARGEMENT.texte}</p>} alt={ALT_JULES.reflechit} />
    </div>
  );
}
