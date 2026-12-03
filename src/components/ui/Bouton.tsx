"use client";
/**
 * C-01 Bouton, avec retour visuel d'attente (D-207, D-209) : pendant qu'une action charge, le bouton affiche une roue qui tourne, devient inactif et annonce
 * « en cours » aux lecteurs d'écran, pour qu'on ne clique plus plusieurs fois. Trois sources d'attente, toutes automatiques :
 *  - une action asynchrone (le clic renvoie une promesse) : on attend sa fin ;
 *  - une navigation lancée par le clic (router.push…) : on attend que la page suivante soit affichée (transition React) ;
 *  - `enCours` : un état « occupé » partagé par plusieurs boutons.
 * La roue n'apparaît qu'après 150 ms (pas de clignotement sur les clics instantanés) ; un second clic pendant l'attente est ignoré immédiatement.
 */
import { useEffect, useRef, useState, useTransition } from "react";
import { Icone } from "./Icone";
import { classeBouton, cx, type PropsCommunesBouton } from "./bouton-classes";
import s from "./ui.module.css";

const DELAI_ROUE_MS = 150;

export function Bouton({
  variante, compact, pleineLargeur, pleineLargeurMobile, icone, enCours, children, onClick, disabled, ...reste
}: PropsCommunesBouton & { enCours?: boolean; ref?: React.Ref<HTMLButtonElement> } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children">) {
  const [enTransition, demarrer] = useTransition();
  const [roue, setRoue] = useState(false);
  const verrou = useRef(false);
  useEffect(() => {
    if (!enTransition) { setRoue(false); return; }
    const t = setTimeout(() => setRoue(true), DELAI_ROUE_MS);
    return () => clearTimeout(t);
  }, [enTransition]);
  const occupe = roue || enCours === true;
  return (
    <button
      type="button" {...reste}
      disabled={disabled || occupe} aria-busy={occupe || undefined}
      className={cx(classeBouton({ variante, compact, pleineLargeur, pleineLargeurMobile }), occupe && s.boutonAttente, reste.className)}
      onClick={(e) => {
        if (verrou.current || enTransition) { e.preventDefault(); return; }
        if (!onClick) return;
        verrou.current = true;
        demarrer(async () => {
          try { await onClick(e); } catch { /* l'erreur reste celle de l'action : le bouton se libère */ } finally { verrou.current = false; }
        });
      }}
    >
      {occupe ? <span className={s.rouet} aria-hidden="true" /> : icone && <Icone nom={icone} />}
      {children}
      {occupe && <span className="sr-only"> (en cours)</span>}
    </button>
  );
}
