/** État « chargement » (R-10, RG-GTA-257/264) : squelette de page (rond + deux traits) affiché tout de suite, jamais un écran vide. */
import SqueletteChargement from "@/components/ui/SqueletteChargement";

export default function Chargement() {
  return <SqueletteChargement avatars lignes={5} />;
}
