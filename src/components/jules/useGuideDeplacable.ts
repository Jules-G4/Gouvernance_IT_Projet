"use client";
/**
 * Panneau guide de Jules déplaçable (retour d'Elsa du 19/12/2026) : ancré par défaut en bas à droite (CSS), glissable par la poignée,
 * position mémorisée dans le navigateur (localStorage, aucune donnée métier), toujours ramenée dans la fenêtre visible (mobile inclus).
 * Aucun droit : purement visuel.
 */
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

const CLE = "jules.guide.position";
const MARGE = 8;
type Pos = { x: number; y: number };

function lire(): Pos | null {
  try {
    const v = JSON.parse(window.localStorage.getItem(CLE) ?? "null") as Pos | null;
    return v && Number.isFinite(v.x) && Number.isFinite(v.y) ? v : null;
  } catch { return null; }
}

export function useGuideDeplacable() {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<Pos | null>(null);
  const depart = useRef<{ dx: number; dy: number } | null>(null);

  /** Ramène le panneau entièrement dans la fenêtre visible. */
  const borner = useCallback((p: Pos): Pos => {
    const r = ref.current?.getBoundingClientRect();
    const l = r?.width ?? 0, h = r?.height ?? 0;
    return {
      x: Math.min(Math.max(MARGE, p.x), Math.max(MARGE, window.innerWidth - l - MARGE)),
      y: Math.min(Math.max(MARGE, p.y), Math.max(MARGE, window.innerHeight - h - MARGE)),
    };
  }, []);

  useEffect(() => {
    const p = lire();
    if (p) setPos(borner(p));
    const redim = () => setPos((c) => (c ? borner(c) : c));
    window.addEventListener("resize", redim);
    return () => window.removeEventListener("resize", redim);
  }, [borner]);

  const enregistrer = (p: Pos) => { try { window.localStorage.setItem(CLE, JSON.stringify(p)); } catch { /* stockage indisponible : position non mémorisée */ } };

  const poignee = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      depart.current = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (depart.current) setPos(borner({ x: e.clientX - depart.current.dx, y: e.clientY - depart.current.dy }));
    },
    onPointerUp: () => { depart.current = null; setPos((c) => { if (c) enregistrer(c); return c; }); },
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      const pas = e.shiftKey ? 48 : 16;
      const d: Record<string, Pos> = { ArrowLeft: { x: -pas, y: 0 }, ArrowRight: { x: pas, y: 0 }, ArrowUp: { x: 0, y: -pas }, ArrowDown: { x: 0, y: pas } };
      const m = d[e.key];
      const r = ref.current?.getBoundingClientRect();
      if (!m || !r) return;
      e.preventDefault();
      const p = borner({ x: r.left + m.x, y: r.top + m.y });
      setPos(p);
      enregistrer(p);
    },
  };
  /** Tant que le panneau n'a pas été déplacé, l'ancrage CSS (bas à droite) s'applique. */
  const style = pos ? { left: pos.x, top: pos.y, right: "auto", bottom: "auto", margin: 0 } : undefined;
  return { ref, style, poignee };
}
