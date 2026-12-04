"use client";
/**
 * D-253 (Q-REC-UX-01) : menu « ⋯ Plus d'actions » : une action principale visible, les actions rares ou lourdes rangées ici.
 * Se ferme au clic ailleurs et à Échap (retour d'Elsa PAYAN) ; chaque entrée est un vrai bouton ou lien (clavier, lecteur d'écran).
 * Aucune règle métier : le serveur recontrôle chaque action, comme avant.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BoutonIcone } from "./base";
import s from "./ui.module.css";

export interface EntreeMenu {
  libelle: string;
  onSelect?: () => void;
  href?: string;
  /** Ouvre le lien dans un nouvel onglet (site public). */
  externe?: boolean;
  danger?: boolean;
  disabled?: boolean;
}

export default function MenuActions({ libelle = "Plus d'actions", entrees }: { libelle?: string; entrees: EntreeMenu[] }) {
  const [ouvert, setOuvert] = useState(false);
  const racine = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ouvert) return;
    const dehors = (e: PointerEvent) => { if (racine.current && !racine.current.contains(e.target as Node)) setOuvert(false); };
    const echap = (e: KeyboardEvent) => { if (e.key === "Escape") setOuvert(false); };
    document.addEventListener("pointerdown", dehors);
    document.addEventListener("keydown", echap);
    return () => { document.removeEventListener("pointerdown", dehors); document.removeEventListener("keydown", echap); };
  }, [ouvert]);
  if (entrees.length === 0) return null;
  return (
    <div ref={racine} className={s.menuActions}>
      <BoutonIcone icone="pointsHorizontaux" libelle={libelle} aria-haspopup="menu" aria-expanded={ouvert} onClick={() => setOuvert((o) => !o)} />
      {ouvert && (
        <ul className={s.menuActionsListe} role="menu" aria-label={libelle}>
          {entrees.map((e) => (
            <li key={e.libelle} role="none">
              {e.href ? (
                <Link role="menuitem" href={e.href} className={s.menuActionsEntree} {...(e.externe ? { target: "_blank", rel: "noopener" } : {})} onClick={() => setOuvert(false)}>{e.libelle}</Link>
              ) : (
                <button type="button" role="menuitem" className={`${s.menuActionsEntree}${e.danger ? ` ${s.menuActionsDanger}` : ""}`} disabled={e.disabled} onClick={() => { setOuvert(false); e.onSelect?.(); }}>{e.libelle}</button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
