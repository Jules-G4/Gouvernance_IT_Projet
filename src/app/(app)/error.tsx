"use client";
import { JulesState } from "@/components/jules/Jules";
import { Bouton } from "@/components/ui/base";
import { ALT_JULES, ERREUR } from "@/lib/libelles";

/** État « erreur » (R-10) : ce qui s'est passé + quoi faire ; ne disparaît pas tout seul. Aucun détail technique affiché. */
export default function Erreur({ reset }: { error: Error; reset: () => void }) {
  return (
    <JulesState
      etat="erreur"
      titre={ERREUR.titre}
      texte={<p>{ERREUR.texte}</p>}
      alt={ALT_JULES.oups}
      niveauTitre={1}
      action={<Bouton onClick={() => reset()}>{ERREUR.bouton}</Bouton>}
    />
  );
}
