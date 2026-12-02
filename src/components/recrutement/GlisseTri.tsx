"use client";
/**
 * D-181 : zone « glisser » du mode tri des nouveaux. Glisser vers la droite = présélectionner, vers la gauche = refuser (le motif reste demandé).
 * Au pointeur (souris, doigt) ; les mêmes actions existent en boutons et au clavier (flèches). Aucune décision sans geste volontaire.
 */
import { useRef, useState } from "react";
import s from "./recrutement.module.css";

const SEUIL = 90;

export default function GlisseTri({ onDroite, onGauche, desactive }: { onDroite: () => void; onGauche: () => void; desactive?: boolean }) {
  const depart = useRef<number | null>(null);
  const [dx, setDx] = useState(0);
  const fin = () => {
    const d = dx;
    depart.current = null;
    setDx(0);
    if (desactive) return;
    if (d >= SEUIL) onDroite();
    else if (d <= -SEUIL) onGauche();
  };
  return (
    <div className={s.glisse} data-sens={dx >= SEUIL ? "droite" : dx <= -SEUIL ? "gauche" : undefined} aria-hidden="true">
      <span className={s.glisseGauche}>← Refuser</span>
      <span
        className={s.glissePoignee} style={{ transform: `translateX(${Math.max(-140, Math.min(140, dx))}px)` }}
        onPointerDown={(e) => { depart.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (depart.current !== null) setDx(e.clientX - depart.current); }}
        onPointerUp={fin} onPointerCancel={fin}
      >Glisse</span>
      <span className={s.glisseDroite}>Présélectionner →</span>
    </div>
  );
}
