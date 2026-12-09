"use client";
/**
 * D-369 : sur écran étroit (moins de 640 px), le calendrier s'ouvre en vue « Jour » quand l'adresse ne précise pas de vue : la grille d'une semaine y est trop serrée.
 * Un choix explicite (?vue=…) n'est jamais écrasé ; ordinateur et tablette inchangés. Présentation seule : aucune donnée ni droit.
 */
import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export const LARGEUR_MOBILE = 640;
/** Règle pure (testée) : faut-il basculer en vue Jour ? */
export function basculerEnJour(largeur: number, vueDansAdresse: string | null): boolean {
  return vueDansAdresse === null && largeur < LARGEUR_MOBILE;
}

export default function VueJourSurMobile({ aujourdhui }: { aujourdhui: string }) {
  const routeur = useRouter();
  const chemin = usePathname();
  const q = useSearchParams();
  useEffect(() => {
    if (!basculerEnJour(window.innerWidth, q.get("vue"))) return;
    const n = new URLSearchParams(q.toString());
    n.set("vue", "jour");
    if (!n.get("date")) n.set("date", aujourdhui);
    routeur.replace(`${chemin}?${n.toString()}`, { scroll: false });
  }, [q, chemin, routeur, aujourdhui]);
  return null;
}
