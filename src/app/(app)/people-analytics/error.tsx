"use client";
// D-356 : erreur propre à People analytics : ce qui s'est passé, quoi faire, et un retour vers l’accueil ; aucun détail technique.
import { JulesState } from "@/components/jules/Jules";
import { Bouton, LienBouton } from "@/components/ui/base";
import { ALT_JULES, ERREUR } from "@/lib/libelles";

export default function ErreurPeopleAnalytics({ reset }: { error: Error; reset: () => void }) {
  return (
    <JulesState
      etat="erreur"
      titre={ERREUR.titre}
      texte={<p>{ERREUR.texte}</p>}
      alt={ALT_JULES.oups}
      niveauTitre={1}
      action={<><Bouton onClick={() => reset()}>{ERREUR.bouton}</Bouton> <LienBouton href="/recrutement" variante="secondaire">Retour aux offres</LienBouton></>}
    />
  );
}
