/**
 * Bloc (1) de l'accueil copilote (D-094) : « Bonjour {prénom} », la phrase de Jules, l'état du jour, et Jules en grand.
 * Présentation seule : les phrases viennent de src/lib/accueil-phrases.ts (aucun hasard, aucune lecture ici).
 * Un seul grand Jules par écran, dans la colonne de droite du bloc, jamais dans les cartes.
 */
import { JulesHero } from "@/components/jules/Jules";
import { ALT_JULES } from "@/lib/libelles";
import { COPILOTE } from "@/lib/libelles-accueil";
import type { EtatJour } from "@/lib/accueil-phrases";
import EtatDuJour from "./EtatDuJour";
import st from "./accueil.module.css";

export default function BandeauJules({
  prenom, intro, phrase, etat, pose,
}: { prenom: string; intro: string; phrase: string | null; etat: EtatJour | null; pose: "bravo" | "coucou" }) {
  return (
    <JulesHero
      grand
      titre={COPILOTE.bonjour(prenom)}
      pose={pose}
      alt={pose === "bravo" ? ALT_JULES.bravo : ALT_JULES.coucou}
      corps={
        <>
          <p className={st.phraseIntro}>{intro}</p>
          {phrase && <p className={st.phraseJules}>{phrase}</p>}
          <EtatDuJour etat={etat} />
        </>
      }
    />
  );
}
