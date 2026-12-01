"use client";
/**
 * Liste de suggestions sous une barre de recherche (D-140, RG-VIV-17, RG-STA-03) : modèle « combobox » accessible.
 * Le champ garde le focus ; flèches haut / bas pour parcourir, Entrée pour choisir, Échap pour fermer. Un clic choisit aussi.
 * Le composant ne décide de rien : il affiche les propositions calculées par `suggerer` (src/lib/recrutement/suggestions.ts).
 */
import type { KeyboardEvent } from "react";
import type { Suggestion } from "@/lib/recrutement/suggestions";
import s from "./filtres.module.css";

export const idOption = (idListe: string, i: number) => `${idListe}-opt-${i}`;

/** Propriétés à poser sur le champ de saisie (rôle combobox). */
export function proprietesCombobox(idListe: string, ouverte: boolean, active: number) {
  return {
    role: "combobox" as const,
    "aria-autocomplete": "list" as const,
    "aria-expanded": ouverte,
    "aria-controls": idListe,
    "aria-activedescendant": ouverte && active >= 0 ? idOption(idListe, active) : undefined,
  };
}

/**
 * Gestion du clavier : renvoie true si la touche a été prise en charge (l'appelant n'a alors rien d'autre à faire).
 */
export function clavierSuggestions(
  e: KeyboardEvent<HTMLInputElement>, n: number, active: number, setActive: (i: number) => void, choisir: (i: number) => void, fermer: () => void,
): boolean {
  if (n === 0) return false;
  if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1 >= n ? 0 : active + 1); return true; }
  if (e.key === "ArrowUp") { e.preventDefault(); setActive(active <= 0 ? n - 1 : active - 1); return true; }
  if (e.key === "Enter" && active >= 0) { e.preventDefault(); choisir(active); return true; }
  if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fermer(); return true; }
  return false;
}

export default function ListeSuggestions({ id, suggestions, active, onChoisir, titre = "Suggestions" }: {
  id: string; suggestions: Suggestion[]; active: number; onChoisir: (s: Suggestion) => void; titre?: string;
}) {
  if (suggestions.length === 0) return null;
  return (
    <ul id={id} role="listbox" aria-label={titre} className={s.suggestions}>
      {suggestions.map((x, i) => (
        <li
          key={`${x.groupe}:${x.valeur}`} id={idOption(id, i)} role="option" aria-selected={i === active}
          className={s.suggestion} data-active={i === active ? "oui" : undefined}
          // onMouseDown : le choix est pris avant que le champ ne perde le focus
          onMouseDown={(e) => { e.preventDefault(); onChoisir(x); }}
        >
          <span>{x.libelle}</span>
          <span className={s.suggestionGroupe}>{x.groupe}</span>
        </li>
      ))}
    </ul>
  );
}
