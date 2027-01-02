// D-363, RG-GTA-257 : squelette de chargement de cette rubrique, affiché tout de suite (plus d'écran vide) sous forme de fil rond + deux traits.
import SqueletteChargement from "@/components/ui/SqueletteChargement";

export default function Chargement() {
  return <SqueletteChargement immediat avatars lignes={5} />;
}
