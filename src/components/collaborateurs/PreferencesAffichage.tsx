"use client";
/**
 * Paramètres du site (D-166, RG-PAR-01 à 04) : langue, taille du texte, animations. Un choix s'applique tout de suite et se mémorise dans ce navigateur.
 */
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Choix, Selecteur } from "@/components/ui/base";
import type { Preferences, TailleTexte } from "@/lib/preferences";
import { actionEnregistrerPreferences } from "./actions-preferences";
import s from "@/components/pages/pages.module.css";

export default function PreferencesAffichage({ initiales }: { initiales: Preferences }) {
  const routeur = useRouter();
  const [p, setP] = useState(initiales);
  const [enCours, demarrer] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const changer = (suite: Preferences) => {
    setP(suite);
    setMessage(null);
    demarrer(async () => {
      try {
        const r = await actionEnregistrerPreferences(suite);
        // application immédiate sans recharger : la page lit le cookie au prochain affichage
        document.documentElement.dataset.taille = r.preferences.taille;
        document.documentElement.dataset.animations = r.preferences.animations;
        setMessage("C'est enregistré pour ce navigateur.");
        routeur.refresh();
      } catch {
        setMessage("Le réglage n'a pas pu être enregistré. Réessaie.");
      }
    });
  };
  return (
    <div className={s.pile} aria-busy={enCours}>
      <Selecteur id="p-langue" libelle="Langue" value={p.langue} onChange={() => changer({ ...p, langue: "fr" })} aide="Le français est la seule langue disponible pour l'instant. D'autres langues arriveront.">
        <option value="fr">Français</option>
        <option value="en" disabled>English (bientôt)</option>
      </Selecteur>
      <Selecteur id="p-taille" libelle="Taille du texte" value={p.taille} onChange={(e) => changer({ ...p, taille: e.target.value as TailleTexte })}>
        <option value="normale">Normale</option>
        <option value="grande">Grande</option>
        <option value="tres-grande">Très grande</option>
      </Selecteur>
      <Choix checked={p.animations === "reduites"} onChange={(e) => changer({ ...p, animations: e.target.checked ? "reduites" : "normales" })}>
        Réduire les animations
      </Choix>
      <p className="legende" role="status" aria-live="polite">{message ?? "Ces réglages sont mémorisés dans ce navigateur, sans donnée personnelle."}</p>
    </div>
  );
}
