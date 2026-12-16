"use client";
/**
 * D-298 : « Retour » qui ramène là où l'on était (onglet, filtres d'URL, position de défilement) : si la page précédente est un écran
 * de l'application visité dans cet onglet, on revient en arrière dans l'historique ; sinon (lien direct, nouvel onglet), on suit le lien parent.
 * L'historique interne est tenu dans sessionStorage par SuiviNavigation (monté une fois dans la coquille).
 */
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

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

/**
 * Pure : le clic doit-il faire `history.back()` ? Oui seulement si l'écran précédent est le parent (`href`) ou un écran dont le libellé est annoncé
 * (D-348). Sinon (ex. fiche candidat ouverte depuis l'offre), le libellé reste celui de la page : on suit le lien, jamais un retour vers un écran inattendu.
 */
export function doitRevenirEnArriere(precedent: string | undefined, href: string, ici?: string): boolean {
  if (!precedent) return false;
  const chemin = (u: string) => u.split("?")[0].replace(/\/$/, "") || "/";
  if (ici && chemin(precedent) === chemin(ici) && chemin(ici) !== chemin(href)) return false; // même page (autre état d'URL) : le retour ne doit pas rester sur place
  return chemin(precedent) === chemin(href) || libelleRetourVers(precedent) !== null;
}

/**
 * D-298, D-346, D-564 : adresse de l'écran précédent débarrassée de `fiche=` (fiche candidat ouverte en superposition). Cause du bug « Retour aux offres rouvre une fiche » :
 * `history.back()` suit l'historique réel du navigateur, qui s'écarte de la pile tenue ici dès qu'une fiche est ouverte, changée (Précédent/Suivant) puis fermée ;
 * on naviguait alors vers une entrée `?fiche=…`. On navigue maintenant vers l'adresse mémorisée (filtres compris), jamais vers une entrée d'historique.
 */
export function adresseSansFiche(url: string): string {
  const [chemin, requete = ""] = url.split("?");
  const p = new URLSearchParams(requete);
  p.delete("fiche");
  const q = p.toString();
  return q ? `${chemin}?${q}` : chemin;
}

/** D-348 : libellé du retour d'après l'écran précédent (pur) ; null si l'écran n'est pas connu (on garde le libellé de la page). */
export function libelleRetourVers(url: string | undefined): string | null {
  if (!url) return null;
  const chemin = url.split("?")[0].replace(/\/$/, "") || "/";
  const table: [RegExp, string][] = [
    [/^\/$/, "Retour à l'accueil"],
    [/^\/recrutement$/, "Retour aux offres"],
    [/^\/recrutement\/demandes$/, "Retour aux demandes"],
    [/^\/recrutement\/vivier$/, "Retour au vivier"],
    [/^\/recrutement\/calendrier$/, "Retour au calendrier"],
    [/^\/recrutement\/offres\/[^/]+$/, "Retour à l'offre"],
    [/^\/onboarding$/, "Retour aux onboardings"],
    [/^\/onboarding\/departs$/, "Retour aux départs"],
    [/^\/onboarding\/[^/]+$/, "Retour à l'onboarding"],
    [/^\/collaborateurs$/, "Retour à l'annuaire"],
    [/^\/collaborateurs\/[^/]+$/, "Retour à la fiche"],
  ];
  return table.find(([re]) => re.test(chemin))?.[1] ?? null;
}

export default function RetourIntelligent({ href, className, children, avant }: { href: string; className?: string; children: ReactNode; avant?: ReactNode }) {
  // D-348 : après le montage seulement (pas d'écart serveur/navigateur), le libellé annonce l'écran où le clic ramène vraiment
  const routeur = useRouter();
  const [libelle, setLibelle] = useState<string | null>(null);
  useEffect(() => { const pile = lire(); const prec = pile[pile.length - 2]; setLibelle(prec && doitRevenirEnArriere(prec, href, window.location.pathname) ? libelleRetourVers(prec) : null); }, [href]);
  return (
    <Link href={href} className={className} onClick={(e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // ouverture dans un nouvel onglet : lien normal
      const pile = lire();
      if (pile.length >= 2 && doitRevenirEnArriere(pile[pile.length - 2], href, window.location.pathname)) { e.preventDefault(); routeur.push(adresseSansFiche(pile[pile.length - 2])); }
    }}>{avant}{libelle ?? children}</Link>
  );
}
