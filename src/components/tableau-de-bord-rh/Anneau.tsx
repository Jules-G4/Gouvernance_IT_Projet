/**
 * Anneau (camembert) du tableau de bord RH (D-099, retour d'Elsa PAYAN) : image SVG décorative (aria-hidden) ACCOMPAGNÉE d'une légende en texte
 * (libellé, nombre, pourcentage), jamais la couleur seule. D-144 : aplats unis (plus de motifs) ; « Autres (effectifs réduits) » en gris neutre. Un résumé lisible par lecteur d'écran précède la légende.
 * Aucun calcul métier ici : les nombres et pourcentages arrivent du serveur ; seule la longueur des arcs est dérivée.
 */
import { useId } from "react";
import Link from "next/link";
import st from "./tbrh.module.css";

export interface PartAnneau { libelle: string; valeur: string; nombre: number; hachure?: boolean; href?: string; titreLien?: string }

/**
 * D-144 (retour d'Elsa PAYAN : « les motifs ne font pas pro ») : aplats de couleur unis, palette catégorielle validée (validateur dataviz :
 * bande de luminance, chroma, séparation daltonisme ΔE ≥ 8, contraste ≥ 3:1 sur blanc). L'identité ne repose jamais sur la couleur seule :
 * chaque part est nommée dans la légende avec son nombre et son pourcentage ; « Autres » est gris neutre.
 */
const COULEURS = [st.c0, st.c1, st.c2, st.c3, st.c4] as const;

export function Anneau({ resume, parts }: { resume: string; parts: PartAnneau[] }) {
  const base = useId().replace(/[^a-zA-Z0-9]/g, "");
  const total = parts.reduce((s, p) => s + Math.max(0, p.nombre), 0);
  let cumul = 0;
  let rang = 0;
  const lignes = parts.map((p, i) => {
    const couleur = p.hachure ? st.cAutres : COULEURS[rang++ % COULEURS.length];
    return { p, couleur, id: `${base}p${i}` };
  });
  return (
    <>
      <p className="sr-only">{resume}</p>
      <div className={st.anneauBloc}>
        <svg className={st.anneau} viewBox="0 0 42 42" aria-hidden="true" focusable="false">
          <circle cx="21" cy="21" r="15.9155" fill="none" className={st.anneauPiste} strokeWidth="7" />
          {total > 0 && lignes.map(({ p, id, couleur }) => {
            if (p.nombre <= 0) return null;
            const part = (100 * p.nombre) / total;
            const arc = (
              <circle key={id} cx="21" cy="21" r="15.9155" fill="none" className={couleur} strokeWidth="7"
                strokeDasharray={`${Math.max(0, part - (parts.length > 1 ? 0.6 : 0))} ${100 - Math.max(0, part - (parts.length > 1 ? 0.6 : 0))}`} strokeDashoffset={25 - cumul} />
            );
            cumul += part;
            return arc;
          })}
        </svg>
        <ul className={st.legendeAnneau}>
          {lignes.map(({ p, couleur, id }) => (
            <li key={id} className={st.ligneLegende}>
              <span className={`${st.puce} ${couleur}`} aria-hidden="true" />
              <span className={st.libelleLegende}>{p.href ? <Link href={p.href} scroll={false} className={st.lienLegende} aria-label={p.titreLien}>{p.libelle}</Link> : p.libelle}</span>
              <span className={st.valeurLegende}>{p.valeur}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
