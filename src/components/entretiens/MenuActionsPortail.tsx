"use client";
/**
 * Menu « ⋯ » des tableaux du module C : la liste s'affiche par-dessus la page (portail, position fixe), jamais coupée par le cadre du tableau
 * ni cachée par les boutons des lignes suivantes. Se ferme au clic ailleurs, à Échap et au défilement. Aucune règle métier (RG-ENT-34 : le serveur recontrôle).
 */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BoutonIcone } from "@/components/ui/base";
import s from "./entretiens.module.css";

export interface EntreeMenuPortail { libelle: string; onSelect: () => void; danger?: boolean; disabled?: boolean }

export default function MenuActionsPortail({ libelle, entrees }: { libelle: string; entrees: EntreeMenuPortail[] }) {
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);
  const racine = useRef<HTMLSpanElement>(null);
  const liste = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!pos) return;
    const ferme = () => setPos(null);
    const dehors = (e: PointerEvent) => { const n = e.target as Node; if (!racine.current?.contains(n) && !liste.current?.contains(n)) ferme(); };
    const echap = (e: KeyboardEvent) => { if (e.key === "Escape") ferme(); };
    document.addEventListener("pointerdown", dehors);
    document.addEventListener("keydown", echap);
    window.addEventListener("scroll", ferme, true);
    window.addEventListener("resize", ferme);
    return () => { document.removeEventListener("pointerdown", dehors); document.removeEventListener("keydown", echap); window.removeEventListener("scroll", ferme, true); window.removeEventListener("resize", ferme); };
  }, [pos]);
  const basculer = () => {
    if (pos) { setPos(null); return; }
    const r = racine.current?.getBoundingClientRect();
    if (r) setPos({ top: r.bottom + 4, right: Math.max(8, window.innerWidth - r.right) });
  };
  return (
    <span ref={racine} className={s.menuPortailRacine}>
      <BoutonIcone icone="pointsHorizontaux" libelle={libelle} aria-haspopup="menu" aria-expanded={!!pos} onClick={basculer} />
      {pos && typeof document !== "undefined" && createPortal(
        <ul ref={liste} className={s.menuPortailListe} role="menu" aria-label={libelle} style={{ top: pos.top, right: pos.right }}>
          {entrees.map((e) => (
            <li key={e.libelle} role="none">
              <button type="button" role="menuitem" className={`${s.menuPortailEntree}${e.danger ? ` ${s.menuPortailDanger}` : ""}`} disabled={e.disabled} onClick={() => { setPos(null); e.onSelect(); }}>{e.libelle}</button>
            </li>
          ))}
        </ul>,
        document.body,
      )}
    </span>
  );
}
