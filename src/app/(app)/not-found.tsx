/** D-370 : page « Introuvable » dans la coquille (menu latéral conservé) ; l'accès aux données reste contrôlé par chaque page, rien n'est révélé ici. */
import type { Metadata } from "next";
import { JulesState } from "@/components/jules/Jules";
import { LienBouton } from "@/components/ui/base";
import { ALT_JULES, INTROUVABLE } from "@/lib/libelles";

export const metadata: Metadata = { title: INTROUVABLE.titreOnglet };

export default function IntrouvableDansLApp() {
  return (
    <JulesState etat="erreur" titre={INTROUVABLE.titre} texte={<p>{INTROUVABLE.texte}</p>} alt={ALT_JULES.oups} niveauTitre={1} action={<LienBouton href="/">{INTROUVABLE.bouton}</LienBouton>} />
  );
}
