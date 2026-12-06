"use client";
/**
 * D-298 : « Retour » qui ramène là où l'on était (onglet, filtres d'URL, position de défilement) : si la page précédente est un écran
 * de l'application visité dans cet onglet, on revient en arrière dans l'historique ; sinon (lien direct, nouvel onglet), on suit le lien parent.
 * L'historique interne est tenu dans sessionStorage par SuiviNavigation (monté une fois dans la coquille).
 */
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, type ReactNode } from "react";

const CLE = "jules.navigation";
const MAX = 30;

function lire(): string[] {
  try { const v = JSON.parse(window.sessionStorage.getItem(CLE) ?? "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch { return []; }
}
function ecrire(pile: string[]) { try { window.sessionStorage.setItem(CLE, JSON.stringify(pile.slice(-MAX))); } catch { /* stockage indisponible */ } }

/** Pure : nouvelle pile après la visite de `ici` (retour arrière = on dépile, même écran = inchangé). */
export function majPile(pile: readonly string[], ici: string): string[] {
  if (pile[pile.length - 1] === ici) return [...pile];
  if (pile[pile.length - 2] === ici) return pile.slice(0, -1);
  return [...pile, ici].slice(-MAX);
}

/** Enregistre chaque écran visité ; un retour arrière (écran déjà avant-dernier) dépile au lieu d'empiler. */
export function SuiviNavigation() {
  const chemin = usePathname();
  const params = useSearchParams();
  useEffect(() => {
    const ici = `${chemin}${params.size ? `?${params.toString()}` : ""}`;
    ecrire(majPile(lire(), ici));
  }, [chemin, params]);
  return null;
}

/** Vrai si l'écran précédent de cet onglet est un écran de l'application. */
export const peutRevenir = () => lire().length >= 2;

export default function RetourIntelligent({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={className} onClick={(e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // ouverture dans un nouvel onglet : lien normal
      if (peutRevenir()) { e.preventDefault(); window.history.back(); }
    }}>{children}</Link>
  );
}
