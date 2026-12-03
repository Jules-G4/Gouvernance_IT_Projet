"use client";
/**
 * D-212 : filtres par défaut (favoris). Un petit bouton enregistre les filtres choisis sur l'écran ; ils sont rappliqués à chaque visite, sur cet appareil.
 * Mémoire du NAVIGATEUR seulement (localStorage), jamais côté serveur, jamais le texte d'une recherche libre : uniquement des choix (codes, listes, dates).
 * Le parent décide quand appliquer (`onAppliquer` n'est appelé qu'une fois, après lecture) ; `cle` contient l'identifiant de la personne pour ne jamais mélanger deux comptes.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { Bouton } from "./Bouton";
import s from "./ui.module.css";

const PREFIXE = "jules-filtres-defaut:";

export function lireDefaut<T>(cle: string): T | null {
  try { const v = localStorage.getItem(PREFIXE + cle); return v ? (JSON.parse(v) as T) : null; } catch { return null; }
}

export default function BoutonsFiltresDefaut<T>({ cle, courant, onAppliquer, auChargement = true }: {
  cle: string; courant: T; onAppliquer: (valeurs: T) => void;
  /** Applique tout de suite les filtres enregistrés à l'ouverture de l'écran (défaut : oui). */ auChargement?: boolean;
}) {
  const [defaut, setDefaut] = useState<T | null>(null);
  const [message, setMessage] = useState("");
  const fait = useRef(false);
  useEffect(() => {
    if (fait.current) return;
    fait.current = true;
    const d = lireDefaut<T>(cle);
    setDefaut(d);
    if (d && auChargement) onAppliquer(d);
  }, [cle, auChargement, onAppliquer]);
  const identique = defaut !== null && JSON.stringify(defaut) === JSON.stringify(courant);
  const enregistrer = useCallback(() => {
    try { localStorage.setItem(PREFIXE + cle, JSON.stringify(courant)); setDefaut(courant); setMessage("Filtres enregistrés par défaut : ils seront appliqués à chaque visite sur cet appareil."); }
    catch { setMessage("L'enregistrement n'est pas possible sur cet appareil."); }
  }, [cle, courant]);
  const oublier = useCallback(() => {
    try { localStorage.removeItem(PREFIXE + cle); } catch { /* sans effet */ }
    setDefaut(null); setMessage("Filtres par défaut retirés.");
  }, [cle]);
  return (
    <span className={s.filtresDefaut}>
      <Bouton variante="discret" compact icone="coche" disabled={identique} onClick={enregistrer}>{identique ? "Filtres par défaut enregistrés" : "Enregistrer ces filtres par défaut"}</Bouton>
      {defaut !== null && <Bouton variante="discret" compact onClick={oublier}>Retirer le filtre par défaut</Bouton>}
      <span className="sr-only" role="status" aria-live="polite">{message}</span>
    </span>
  );
}
