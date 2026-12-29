"use client";
/**
 * Accompagnement « Y aller » (D-100) : halo + étiquette « Ici » + bulle de Jules sur la cible, bandeau « étape n sur 2 » sur les parcours à 2 pages.
 * Liste fermée de repères (lib/assistant/accompagnement.ts). Cible absente du DOM ou invisible = aucun halo ; si la personne a cliqué « Y aller »,
 * une bulle le dit (M-JUL-33) ; si on arrive par l'adresse (?jules=), RIEN ne s'affiche (on ne devine pas un droit). Le paramètre est retiré après usage.
 * Le halo ne donne aucun droit : il ne fait que désigner un élément que la page affiche déjà.
 */
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { POSES } from "@/components/jules/Jules";
import { adresseAvecRepere, CHEMINS, etapeDe, nombreEtapes, PARAMETRE, repereDepuisParametre, sansParametre } from "@/lib/assistant/accompagnement";
import { JULES_TIROIR as T } from "@/lib/libelles-jules";
import AideOffre from "./AideOffre";
import { useJules } from "./ContexteJules";
import GuideDeplacable from "./GuideDeplacable";
import s from "./accompagnement.module.css";

const visible = (el: Element) => (el as HTMLElement).getClientRects().length > 0;
/** Cherche l'élément par son adresse EXACTE (comparaison de texte, jamais de sélecteur construit avec la valeur).
 *  Zone « page » : un lien (href) OU un bouton portant l'attribut dédié data-jules-cible (bouton qui navigue par le routeur, ex. « Nouvelle offre »). */
function trouver(cible: string, zone: "menu" | "page" | "champ" | "formulaire"): HTMLElement | null {
  if (zone === "champ") { const el = document.getElementById(cible); return el && visible(el) ? el : null; } // identifiant exact, jamais de sélecteur construit
  const racine = zone === "menu" ? document.querySelectorAll("nav a[href]") : document.querySelectorAll("#contenu a[href], #contenu [data-jules-cible]");
  return ([...racine] as HTMLElement[]).find((a) => (a.getAttribute("href") === cible || a.getAttribute("data-jules-cible") === cible) && visible(a)) ?? null;
}
/** Menu replié (barre latérale masquée) : on vise d'abord le bouton du menu. */
function boutonMenuReplie(): HTMLElement | null {
  const b = document.querySelector<HTMLElement>("button[aria-expanded='false'][data-bascule-menu]");
  return b && visible(b) ? b : null;
}

export default function Accompagnement() {
  const { suite, accompagner, arreter } = useJules();
  const chemin = usePathname() ?? "/";
  const routeur = useRouter();
  const [rect, setRect] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [absente, setAbsente] = useState(false);
  const [viseMenu, setViseMenu] = useState(false);
  const [consigneMobile, setConsigneMobile] = useState<string | null>(null);
  const element = useRef<HTMLElement | null>(null);

  // Arrivée par l'adresse : valeur de la liste fermée, retirée aussitôt (usage unique) ; toute autre valeur : rien, mais retirée aussi
  useEffect(() => {
    const brut = new URLSearchParams(window.location.search).get(PARAMETRE);
    if (brut === null) return;
    window.history.replaceState(window.history.state, "", sansParametre(window.location.pathname, window.location.search, window.location.hash));
    const r = repereDepuisParametre(brut);
    if (r) accompagner(r.chemin, r.etape, true);
  }, [chemin, accompagner]);

  // Départ par « Y aller » : on saute l'étape 1 si on y est déjà ; « Demandes à valider » est sur sa page
  useEffect(() => {
    if (!suite || suite.silencieux || suite.etape !== 1) return;
    const e1 = etapeDe(suite.chemin, 1);
    if (!e1) return;
    // Déjà sur la page de l'étape suivante (ex. formulaire « Nouvelle offre ») : on saute les étapes de navigation jusqu'au guide du formulaire
    let n = 1;
    while (n < nombreEtapes(suite.chemin) && !["champ", "formulaire"].includes(etapeDe(suite.chemin, n)?.zone ?? "") && (chemin === etapeDe(suite.chemin, n)!.cible || chemin.startsWith(`${etapeDe(suite.chemin, n)!.cible}/`))) n++;
    if (n > 1) accompagner(suite.chemin, n, false);
    else if (e1.zone === "page" && chemin !== e1.cible) routeur.push(adresseAvecRepere(e1.cible, e1.repere));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suite?.depart]);

  // D-640 : le panneau « Remplis les champs » s'arrête quand on quitte la page de la nouvelle offre
  useEffect(() => {
    const e = suite ? etapeDe(suite.chemin, suite.etape) : null;
    if (e?.zone === "formulaire" && chemin !== e.cible && !chemin.startsWith(`${e.cible}/`)) arreter();
  }, [suite, chemin, arreter]);

  // Recherche de la cible, repositionnement, clic, Échap
  useEffect(() => {
    element.current = null;
    setRect(null); setAbsente(false); setViseMenu(false); setConsigneMobile(null);
    if (!suite) return;
    const e = etapeDe(suite.chemin, suite.etape);
    if (!e || e.zone === "formulaire") return; // D-640 : le panneau AideOffre gère lui-même ses repères
    const debut = Date.now();
    let nettoyer: (() => void) | null = null;
    let signale = false;
    let prealableFait = false;
    const lier = (el: HTMLElement, versSuivant: boolean) => {
      const clic = (ev: MouseEvent) => {
        if (versSuivant && ev.button === 0 && !ev.metaKey && !ev.ctrlKey && !ev.shiftKey && !ev.altKey) {
          const suivante = etapeDe(suite.chemin, suite.etape + 1);
          if (suivante) { ev.preventDefault(); ev.stopPropagation(); routeur.push(adresseAvecRepere(e.cible, suivante.repere)); }
        }
        arreter();
      };
      el.addEventListener("click", clic, true);
      return () => el.removeEventListener("click", clic, true);
    };
    const boucle = () => {
      // Sous 1024 px, la barre du bas n'a pas toutes les entrées : on vise l'entrée du menu réel qui mène à la cible (jamais un faux message d'accès)
      const mob = e.mobile && window.matchMedia("(max-width: 1023px)").matches ? e.mobile : null;
      setConsigneMobile(mob ? mob.consigne : null);
      const cible = trouver(mob ? mob.cible : e.cible, e.zone);
      const enChamp = e.zone === "champ";
      const menu = !cible && e.zone === "menu" ? boutonMenuReplie() : null;
      const el = cible ?? menu;
      if (!el) {
        if (element.current) { element.current = null; nettoyer?.(); nettoyer = null; setRect(null); setViseMenu(false); }
        // D-561 : formulaire en pages : le champ visé est sur une autre page, on actionne une fois le bouton « Suivant » prévu par l'étape
        if (enChamp && e.prealable && !prealableFait) { const b = document.getElementById(e.prealable); if (b && visible(b)) { prealableFait = true; b.click(); return; } }
        // Guide de formulaire : un champ absent (ex. bloc non affiché pour ce cas) est sauté, jamais un blocage
        if (enChamp && Date.now() - debut > 1500) { if (etapeDe(suite.chemin, suite.etape + 1)) accompagner(suite.chemin, suite.etape + 1, false); else arreter(); return; }
        if (!suite.silencieux && Date.now() - debut > 4000) setAbsente(true);
        return;
      }
      setAbsente(false);
      if (element.current !== el) {
        nettoyer?.();
        element.current = el;
        setViseMenu(!!menu && !cible);
        nettoyer = enChamp ? null : lier(el, !!cible && !!etapeDe(suite.chemin, suite.etape + 1)); // guide de formulaire : un clic dans la page ne l'arrête pas
        if (!signale) { signale = true; el.focus({ preventScroll: true }); }
        el.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }
      const r = el.getBoundingClientRect();
      setRect({ x: r.left, y: r.top, w: r.width, h: r.height });
    };
    boucle();
    const iv = setInterval(boucle, 250);
    const touche = (ev: KeyboardEvent) => { if (ev.key === "Escape") arreter(); };
    const dehors = (ev: PointerEvent) => { if (e.zone !== "champ" && element.current && !element.current.contains(ev.target as Node) && !(ev.target as HTMLElement).closest?.("[data-halo-bulle]")) arreter(); };
    const stop = setTimeout(arreter, (e.zone === "champ" ? 30 : 5) * 60_000);
    window.addEventListener("keydown", touche);
    window.addEventListener("pointerdown", dehors, true);
    return () => { clearInterval(iv); clearTimeout(stop); window.removeEventListener("keydown", touche); window.removeEventListener("pointerdown", dehors, true); nettoyer?.(); };
  }, [suite, arreter, accompagner, routeur, chemin]);

  if (!suite) return null;
  const e = etapeDe(suite.chemin, suite.etape);
  if (!e) return null;
  if (e.zone === "formulaire") return chemin === e.cible || chemin.startsWith(`${e.cible}/`) ? <AideOffre fermer={arreter} /> : null; // D-640
  const total = nombreEtapes(suite.chemin);
  const enChamp = e.zone === "champ";
  const premierChamp = CHEMINS[suite.chemin].findIndex((x) => x.zone === "champ") + 1;
  const nbChamps = CHEMINS[suite.chemin].filter((x) => x.zone === "champ").length;
  const numChamp = suite.etape - premierChamp + 1;
  const dernier = suite.etape >= total;
  const consigne = viseMenu ? T.menuReplie(e.nom) : consigneMobile ?? e.consigne;
  const largeur = typeof window === "undefined" ? 320 : Math.min(320, window.innerWidth - 16);
  const bulle = rect && typeof window !== "undefined"
    ? { left: Math.max(8, Math.min(rect.x, window.innerWidth - largeur - 8)), top: rect.y + rect.h + 120 < window.innerHeight ? rect.y + rect.h + 14 : Math.max(8, rect.y - 124) }
    : null;

  return (
    <>
      {(total > 1 || rect) && (!suite.silencieux || rect) ? (
        <div className={s.bandeau} role="status">
          <span>{total > 1 ? T.bandeau(suite.etape, total, consigne) : consigne}</span>
          <button type="button" className={s.quitter} onClick={arreter}>{T.quitter}</button>
        </div>
      ) : null}
      {rect && (
        <>
          <div className={s.halo} aria-hidden="true" style={{ left: rect.x - 4, top: rect.y - 4, width: rect.w + 8, height: rect.h + 8 }}>
            <span className={s.etiquette}>{T.ici} <span aria-hidden="true">↓</span></span>
          </div>
          {enChamp ? (
            <GuideDeplacable>
              <Image src={POSES.officiel.src} width={18} height={48} alt="" />
              <div className={s.guideCorps}>
                <p className={s.guideEtape}>{T.guide.champ(numChamp, nbChamps)}{e.facultatif ? ` · ${T.guide.facultatif}` : ""}</p>
                <p><strong>{e.nom}</strong> : {e.explication}</p>
                {e.idees?.length ? (
                  <>
                    <p className={s.guideEtape}>{T.guide.idees}</p>
                    <ul>{e.idees.map((i) => <li key={i}>{i}</li>)}</ul>
                  </>
                ) : null}
                <div className={s.guideActions}>
                  {suite.etape > premierChamp && <button type="button" className={s.quitter} onClick={() => accompagner(suite.chemin, suite.etape - 1, false)}>{T.guide.precedent}</button>}
                  {dernier
                    ? <button type="button" className={s.quitter} onClick={arreter}>{T.guide.terminer}</button>
                    : <button type="button" className={s.quitter} onClick={() => accompagner(suite.chemin, suite.etape + 1, false)}>{T.guide.suivant}</button>}
                </div>
              </div>
            </GuideDeplacable>
          ) : bulle && (
            <div className={s.bulle} data-halo-bulle role="status" style={{ ...bulle, width: largeur }}>
              <Image src={POSES.officiel.src} width={18} height={48} alt="" />
              <p><span className="sr-only">{T.annonce(e.nom)} </span>{consigne}</p>
            </div>
          )}
        </>
      )}
      {absente && !rect && (
        <div className={s.bulleAbsente} data-halo-bulle role="status">
          <p>{T.absente}</p>
          <button type="button" className={s.quitter} onClick={arreter}>{T.fermerMessage}</button>
        </div>
      )}
    </>
  );
}
