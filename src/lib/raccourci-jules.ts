/**
 * Raccourci d'ouverture du tiroir de Jules : « ? » seulement (D-101), jamais dans un champ de saisie, une zone de texte,
 * un champ modifiable ou une fenêtre de dialogue. Fonction pure : elle ne donne aucun droit, elle ouvre un panneau.
 */
import { cibleEstSaisie, type CibleClavier, type ToucheClavier } from "./raccourci-recherche";

export function estRaccourciJules(t: ToucheClavier, cible: CibleClavier | null | undefined): boolean {
  if (t.defaultPrevented || t.isComposing || t.repeat) return false;
  if (cibleEstSaisie(cible)) return false;
  return t.key === "?" && !t.ctrlKey && !t.metaKey && !t.altKey; // Maj autorisée : « ? » demande Maj sur clavier QWERTY
}
