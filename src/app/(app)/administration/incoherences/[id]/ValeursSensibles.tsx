"use client";
/**
 * Salaire et date de naissance masqués par défaut, révélés par « Afficher » sans rechargement
 * (D-038, QR-14). De nouveau masqués à chaque ouverture de la page. Un seul bouton dévoile
 * les deux valeurs d'une même ligne (actuelle et fichier) pour comparer (§6.5).
 */
import { useState } from "react";
import { INCOHERENCES } from "@/lib/libelles";
import s from "@/components/pages/pages.module.css";

export default function ValeursSensibles({ valeurs, libelleColonne }: { valeurs: { etiquette?: string; valeur: string }[]; libelleColonne: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <span className={s.ligneActions}>
      {valeurs.map((v, i) => (
        <span key={i}>
          {v.etiquette && <span className="legende">{v.etiquette} : </span>}
          {visible ? <span className={s.valeurCode}>{v.valeur || "(vide)"}</span> : <span className="texte-2">{INCOHERENCES.valeurMasquee}</span>}
        </span>
      ))}
      <button
        type="button"
        className={s.lienBouton}
        aria-pressed={visible}
        aria-label={`${visible ? INCOHERENCES.masquer : INCOHERENCES.afficher} — ${libelleColonne}`}
        onClick={() => setVisible((x) => !x)}
      >
        {visible ? INCOHERENCES.masquer : INCOHERENCES.afficher}
      </button>
    </span>
  );
}
