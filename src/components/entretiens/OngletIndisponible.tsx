/**
 * Onglet inconnu ou interdit dans la vue active (C-08 ; RG-ENT-28) : dit ce qui se passe et quoi faire, sans rien révéler sur les données.
 * Serveur seulement : le droit a déjà été refusé côté serveur avant l'affichage de ce message.
 */
import { EtatVide, LienBouton } from "@/components/ui/base";
import { MESSAGE_PROPRE_ENTRETIEN } from "@/lib/entretiens/entretien";

export const MESSAGE_ONGLET_INCONNU = "Cet onglet n'existe pas dans ta vue actuelle.";

export default function OngletIndisponible({ propre }: { propre: boolean }) {
  return (
    <EtatVide titre="Cet onglet n'est pas disponible." action={<LienBouton href="/entretiens">Retour aux entretiens</LienBouton>}>
      {propre ? MESSAGE_PROPRE_ENTRETIEN : MESSAGE_ONGLET_INCONNU}
    </EtatVide>
  );
}
