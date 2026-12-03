"use client";
/**
 * C-01 Bouton, avec retour visuel d'attente (D-207) : pendant qu'une action charge, le bouton affiche une roue qui tourne, devient inactif et annonce
 * « en cours » aux lecteurs d'écran, pour qu'on ne clique plus plusieurs fois. Deux façons de l'obtenir :
 *  - automatique : si `onClick` renvoie une promesse (fonction async), le bouton attend sa fin tout seul ;
 *  - explicite : `enCours` (par exemple un état « occupé » partagé par plusieurs boutons).
 */
import { useRef, useState } from "react";
import { Icone } from "./Icone";
import { classeBouton, cx, type PropsCommunesBouton } from "./bouton-classes";
import s from "./ui.module.css";

export function Bouton({
  variante, compact, pleineLargeur, pleineLargeurMobile, icone, enCours, children, onClick, disabled, ...reste
}: PropsCommunesBouton & { enCours?: boolean; ref?: React.Ref<HTMLButtonElement> } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children">) {
  const [attente, setAttente] = useState(false);
  const verrou = useRef(false); // un second clic pendant l'attente est ignoré, même avant le prochain affichage
  const occupe = attente || enCours === true;
  return (
    <button
      type="button" {...reste}
      disabled={disabled || occupe} aria-busy={occupe || undefined}
      className={cx(classeBouton({ variante, compact, pleineLargeur, pleineLargeurMobile }), occupe && s.boutonAttente, reste.className)}
      onClick={(e) => {
        if (verrou.current) { e.preventDefault(); return; }
        const r: unknown = onClick?.(e);
        if (r && typeof (r as Promise<unknown>).then === "function") {
          verrou.current = true;
          setAttente(true);
          Promise.resolve(r).catch(() => undefined).finally(() => { verrou.current = false; setAttente(false); });
        }
      }}
    >
      {occupe ? <span className={s.rouet} aria-hidden="true" /> : icone && <Icone nom={icone} />}
      {children}
      {occupe && <span className="sr-only"> (en cours)</span>}
    </button>
  );
}
