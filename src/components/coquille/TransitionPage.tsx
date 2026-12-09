"use client";
/**
* D-363 : transition de page de la coquille (vitesse perçue et accessibilité).
 *  - barre de progression fine dès le clic sur un lien interne, jusqu'à l'affichage de la page suivante (pas d'attente muette) ;
 *  - au changement de page : le focus passe au contenu (un lecteur d'écran ou le clavier repart du haut de la page, pas du menu) et le titre est annoncé ;
 *  - lien d'évitement « Aller au contenu ».
 * Aucune donnée : seulement l'adresse affichée. Le défilement au retour (Précédent) reste géré par Next.
 */
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAVIGATION } from "@/lib/libelles";
import s from "./coquille.module.css";

/** Lien interne, simple clic, qui change d'adresse : seul cas où une navigation démarre. */
export function estNavigationInterne(e: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean; defaultPrevented?: boolean }, a: { href: string; target: string; hasAttribute: (n: string) => boolean } | null, origine: string, courant: string): boolean {
  if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  if (a.target && a.target !== "_self") return false;
  if (a.hasAttribute("download")) return false;
  let u: URL;
  try { u = new URL(a.href); } catch { return false; }
  if (u.origin !== origine) return false;
  if (u.pathname + u.search === courant) return false; // même page (ancre ou lien vers soi) : rien ne charge
  return true;
}

export default function TransitionPage() {
  const chemin = usePathname() ?? "/";
  const [enCours, setEnCours] = useState(false);
  const [annonce, setAnnonce] = useState("");
  const premier = useRef(true);

  useEffect(() => {
    let minuteur: ReturnType<typeof setTimeout> | undefined;
    const clic = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!estNavigationInterne(e, a, window.location.origin, window.location.pathname + window.location.search)) return;
      setEnCours(true);
      clearTimeout(minuteur);
      minuteur = setTimeout(() => setEnCours(false), 10000); // filet : jamais de barre bloquée
    };
    document.addEventListener("click", clic);
    return () => { document.removeEventListener("click", clic); clearTimeout(minuteur); };
  }, []);

  useEffect(() => {
    setEnCours(false);
    if (premier.current) { premier.current = false; return; }
    const actif = document.activeElement;
    // le focus ne bouge que s'il est sur la page (rien) ou dans le menu : un champ où l'on tape n'est jamais déplacé
    if (!actif || actif === document.body || actif.closest("nav")) {
      document.getElementById("contenu")?.focus({ preventScroll: true });
    }
    const t = setTimeout(() => setAnnonce(document.title), 120);
    return () => clearTimeout(t);
  }, [chemin]);

  return (
    <>
      <a href="#contenu" className={s.evitement}>{NAVIGATION.allerAuContenu}</a>
      <div className={`${s.progression} ${enCours ? s.progressionActive : ""}`} aria-hidden="true" />
      <p className="sr-only" role="status" aria-live="polite">{annonce}</p>
    </>
  );
}
