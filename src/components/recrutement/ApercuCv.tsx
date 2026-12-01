"use client";
/**
 * D-174 : aperçu d'un CV en sur-couche, dans l'outil, sans téléchargement (le bouton « Télécharger » le déclenche). Le PDF est servi par
 * /recrutement/cv/<id> (droits relus, type %PDF vérifié, jamais mis en mémoire). Échap ou clic hors de la fenêtre pour fermer.
 */
import { useEffect, useRef } from "react";
import s from "./recrutement.module.css";

export default function ApercuCv({ carteId, nom, onFermer }: { carteId: string; nom: string; onFermer: () => void }) {
  const fermer = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    fermer.current?.focus();
    const touche = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); onFermer(); } };
    document.addEventListener("keydown", touche, true);
    return () => document.removeEventListener("keydown", touche, true);
  }, [onFermer]);
  return (
    <div className={s.apercuVoile} onClick={(e) => { if (e.target === e.currentTarget) onFermer(); }}>
      <div className={s.apercu} role="dialog" aria-modal="true" aria-label={`CV : ${nom}`}>
        <div className={s.apercuBarre}>
          <strong>{nom}</strong>
          <div className={s.actions}>
            <a className="lien-autonome" href={`/recrutement/cv/${carteId}?telecharger=1`}>Télécharger</a>
            <button ref={fermer} type="button" className={s.apercuFermer} onClick={onFermer}>Fermer</button>
          </div>
        </div>
        {/* Fichier non PDF : le serveur répond « télécharge-le » dans le cadre (415), jamais le contenu */}
        <iframe className={s.apercuCadre} title={`CV : ${nom}`} src={`/recrutement/cv/${carteId}#view=FitH`} />
      </div>
    </div>
  );
}
