/**
 * Raccourci de recherche (Palier 1, Q3, D-090) : « / » ou Ctrl+K (Cmd+K sur Mac).
 * Fonction pure : ne fait que décider si la touche appuyée doit mener à la recherche de l'accueil.
 * Elle ne donne aucun droit : la recherche garde ses propres contrôles côté serveur.
 */
export interface ToucheClavier {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  defaultPrevented?: boolean;
  isComposing?: boolean;
  repeat?: boolean;
}

/** Ce que la touche vise (le sélecteur sert à rester inactif dans une fenêtre de dialogue). */
export interface CibleClavier {
  tagName?: string;
  isContentEditable?: boolean;
  role?: string | null;
  /** Vrai si la cible est dans un champ modifiable ou une fenêtre de dialogue ouverte. */
  dansZoneProtegee?: boolean;
}

/** Valeurs d'`aria-keyshortcuts` annoncées aux lecteurs d'écran. */
export const RACCOURCIS_ARIA = "/ Control+K Meta+K";
export const RACCOURCI_ARIA_PAGES = "/";

export function cibleEstSaisie(c: CibleClavier | null | undefined): boolean {
  if (!c) return false;
  if (c.dansZoneProtegee || c.isContentEditable) return true;
  if (c.role === "textbox" || c.role === "combobox" || c.role === "searchbox") return true;
  return /^(INPUT|TEXTAREA|SELECT)$/i.test(c.tagName ?? "");
}

/** Vrai si la touche doit mettre le curseur dans la recherche. `avecCtrlK` est faux pour la recherche de pages seule. */
export function estRaccourciRecherche(t: ToucheClavier, cible: CibleClavier | null | undefined, avecCtrlK = true): boolean {
  if (t.defaultPrevented || t.isComposing || t.repeat) return false;
  if (cibleEstSaisie(cible)) return false;
  const k = t.key;
  if (k === "/") return !t.ctrlKey && !t.metaKey && !t.altKey; // Maj autorisée : « / » demande Maj sur clavier AZERTY
  if (avecCtrlK && (k === "k" || k === "K")) return (t.ctrlKey || t.metaKey) && !t.altKey;
  return false;
}

/** Lit la cible réelle d'un événement clavier du navigateur. */
export function cibleDepuisEvenement(el: EventTarget | null): CibleClavier | null {
  const e = el as (HTMLElement | null);
  if (!e || typeof e.tagName !== "string") return null;
  return {
    tagName: e.tagName,
    isContentEditable: e.isContentEditable,
    role: e.getAttribute?.("role"),
    dansZoneProtegee: !!e.closest?.('[contenteditable=""],[contenteditable="true"],dialog[open],[role="dialog"],[aria-modal="true"]'),
  };
}

export const CLE_FOCUS_RECHERCHE = "jules.focus-recherche";
export const VALIDITE_FOCUS_MS = 10000;

/** Marque, pour l'accueil qui va s'ouvrir, qu'il faut placer le curseur dans la recherche (valable 10 s). */
export function marquerFocusRecherche(maintenant = Date.now()): void {
  try { sessionStorage.setItem(CLE_FOCUS_RECHERCHE, String(maintenant)); } catch { /* mémoire de l'onglet indisponible : on arrive sur l'accueil sans curseur */ }
}

/** Lit puis efface la marque ; vrai si elle est récente. */
export function consommerFocusRecherche(maintenant = Date.now()): boolean {
  try {
    const v = sessionStorage.getItem(CLE_FOCUS_RECHERCHE);
    if (v === null) return false;
    sessionStorage.removeItem(CLE_FOCUS_RECHERCHE);
    const t = Number(v);
    return Number.isFinite(t) && maintenant - t >= 0 && maintenant - t <= VALIDITE_FOCUS_MS;
  } catch {
    return false;
  }
}

/** ANO-FIL-04 : sur une page qui porte une barre de recherche et de filtres (Kanban d'une offre, vivier), « / » met le curseur dans CETTE barre. */
export const SELECTEUR_BARRE_FILTRES = '[data-filtres] input[type="text"]';
