import { JulesAvatar } from "@/components/jules/Jules";
import { Carte } from "@/components/ui/base";
import { ACCUEIL, ALT_JULES } from "@/lib/libelles";
import st from "./accueil.module.css";

/** Carte de Jules « Tout est à jour » (présentation seule, réutilisée par la passe visuelle). */
export function CarteAJour() {
  return (
    <Carte aria-labelledby="titre-tout-a-jour" className={st.aJour}>
      <JulesAvatar alt={ALT_JULES.joie} taille={56} />
      <div>
        <h2 id="titre-tout-a-jour">{ACCUEIL.toutAJourTitre}</h2>
        <p>{ACCUEIL.toutAJourTexte}</p>
      </div>
    </Carte>
  );
}
