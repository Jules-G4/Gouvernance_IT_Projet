/**
 * D-343 : récap « Beaucoup de demandes sur… » pour la RH (7 derniers jours). Comptes agrégés par question, 5 au minimum, jamais de nom ni de texte tapé.
 * Composant serveur : la liste arrive déjà calculée et filtrée par recapJules.
 */
import { Carte, CarteEntete } from "@/components/ui/base";
import type { LigneRecap } from "@/lib/assistant/recap";
import { JULES_RECAP as T } from "@/lib/libelles-jules";

export default function RecapJules({ lignes }: { lignes: LigneRecap[] }) {
  return (
    <Carte>
      <CarteEntete><h2>{T.titre}</h2></CarteEntete>
      {lignes.length === 0 ? <p>{T.vide}</p> : (
        <ul>
          {lignes.map((l) => (
            <li key={l.code}><strong>{T.ligne(l.nb, l.libelle)}</strong> {l.suggestion}</li>
          ))}
        </ul>
      )}
      <p>{T.note}</p>
    </Carte>
  );
}
