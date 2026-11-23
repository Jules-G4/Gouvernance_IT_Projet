/** Bulle de Jules du bloc (M-TBRH-80 à 84) : une phrase fixe, lue par les lecteurs d'écran à l'ouverture (role="status"). Aucune animation. */
import BulleJules from "@/components/jules/BulleJules";
import { phraseJulesTableauRh, type CartesLues } from "@/lib/tableau-de-bord-rh/jules";

export default function BulleTbrh({ cartes }: { cartes: CartesLues }) {
  const phrase = phraseJulesTableauRh(cartes);
  if (!phrase) return null;
  return (
    <BulleJules role="status">
      <p>{phrase}</p>
    </BulleJules>
  );
}
