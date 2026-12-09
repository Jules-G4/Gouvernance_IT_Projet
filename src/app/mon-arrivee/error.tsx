"use client";
// D-355 : erreur propre à « Mon arrivée » : ce qui s'est passé et quoi faire, sans détail technique.
import { Bouton } from "@/components/ui/base";
import { ERREUR } from "@/lib/libelles";

export default function ErreurMonArrivee({ reset }: { error: Error; reset: () => void }) {
  return (
    <main>
      <h1>{ERREUR.titre}</h1>
      <p>{ERREUR.texte}</p>
      <Bouton onClick={() => reset()}>{ERREUR.bouton}</Bouton>
    </main>
  );
}
