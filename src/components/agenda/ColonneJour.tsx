"use client";
/** RG-CAL-19 : glisser sur la grille (ou toucher un vide) ouvre « Nouvelle réunion » à cet horaire, par quarts d'heure. Le serveur contrôle tout à l'enregistrement. */
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import s from "./agenda.module.css";

const hh = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export default function ColonneJour({ jour, debutHeure, finHeure, base, actif, className, libelle, children }: {
  jour: string; debutHeure: number; finHeure: number; base: string; actif: boolean; className: string; libelle: string; children: React.ReactNode;
}) {
  const router = useRouter();
  const depart = useRef<number | null>(null);
  const [sel, setSel] = useState<{ a: number; b: number } | null>(null);
  const total = (finHeure - debutHeure) * 60;
  const minutes = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const m = debutHeure * 60 + ((e.clientY - r.top) / r.height) * total;
    return Math.max(debutHeure * 60, Math.min(finHeure * 60 - 15, Math.round(m / 15) * 15));
  };
  const annuler = () => { depart.current = null; setSel(null); };
  return (
    <section
      className={className} aria-label={libelle} style={{ cursor: actif ? "cell" : undefined }}
      onPointerDown={(e) => {
        if (!actif || e.button !== 0 || (e.target as HTMLElement).closest("a")) return;
        depart.current = minutes(e);
        setSel({ a: depart.current, b: depart.current });
        if (e.pointerType === "mouse") e.currentTarget.setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => { if (depart.current !== null) setSel({ a: depart.current, b: minutes(e) }); }}
      onPointerUp={() => {
        if (depart.current === null || !sel) return;
        const a = Math.min(sel.a, sel.b);
        let b = Math.max(sel.a, sel.b);
        if (b - a < 15) b = Math.min(a + 60, 23 * 60 + 45);
        annuler();
        router.push(`${base}&reunion=nouvelle&jour=${jour}&debut=${hh(a)}&fin=${hh(b)}`, { scroll: false });
      }}
      onPointerCancel={annuler}
    >
      {children}
      {sel && Math.abs(sel.b - sel.a) >= 15 && (
        <div aria-hidden="true" className={s.selection} style={{ top: `${((Math.min(sel.a, sel.b) - debutHeure * 60) / total) * 100}%`, height: `${(Math.abs(sel.b - sel.a) / total) * 100}%` }}>
          {hh(Math.min(sel.a, sel.b))} – {hh(Math.max(sel.a, sel.b))}
        </div>
      )}
    </section>
  );
}
