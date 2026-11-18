import type { Metadata } from "next";
import { JulesState } from "@/components/jules/Jules";
import { LienBouton, PiedDePage } from "@/components/ui/base";
import { ALT_JULES, INTROUVABLE } from "@/lib/libelles";

export const metadata: Metadata = { title: INTROUVABLE.titreOnglet };

export default function Introuvable() {
  return (
    <main>
      <JulesState
        etat="erreur"
        titre={INTROUVABLE.titre}
        texte={<p>{INTROUVABLE.texte}</p>}
        alt={ALT_JULES.oups}
        niveauTitre={1}
        pleinePage
        action={<LienBouton href="/">{INTROUVABLE.bouton}</LienBouton>}
      />
      <PiedDePage />
    </main>
  );
}
