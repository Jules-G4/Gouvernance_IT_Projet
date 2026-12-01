/**
 * Barres horizontales du tableau de bord RH (M-TBRH-20, 21) : une LISTE de lignes (libellé, barre, valeur écrite), jamais une image.
 * Un résumé lisible par lecteur d'écran précède chaque graphique ; une seule teinte ; « Autres » est hachurée (motif + libellé).
 * La largeur passe par une propriété personnalisée (--part), jamais par un style de mise en forme.
 */
import type { CSSProperties } from "react";
import Link from "next/link";
import st from "./tbrh.module.css";

/** `href` (D-144) : un clic sur le libellé de la ligne filtre le tableau sur cette valeur. */
export interface LigneBarre { libelle: string; valeur: string; part: number; hachure?: boolean; href?: string; titreLien?: string }

export function Barres({ resume, lignes }: { resume: string; lignes: LigneBarre[] }) {
  return (
    <>
      <p className="sr-only">{resume}</p>
      <ul className={st.barres}>
        {lignes.map((l) => (
          <li key={l.libelle} className={st.ligneBarre}>
            <span className={st.libelleBarre}>{l.href ? <Link href={l.href} scroll={false} className={st.lienBarre} aria-label={l.titreLien}>{l.libelle}</Link> : l.libelle}</span>
            <span className={st.piste} aria-hidden="true">
              {l.part > 0 && <span className={`${st.barre} ${l.hachure ? st.barreAutres : ""}`} style={{ "--part": `${Math.min(100, l.part)}%` } as CSSProperties} />}
            </span>
            <span className={st.valeurBarre}>{l.valeur}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
