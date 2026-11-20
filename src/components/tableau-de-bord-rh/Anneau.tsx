/**
 * Anneau (camembert) du tableau de bord RH (D-099, retour d'Elsa PAYAN) : image SVG décorative (aria-hidden) ACCOMPAGNÉE d'une légende en texte
 * (libellé, nombre, pourcentage), jamais la couleur seule : chaque part a sa couleur de la palette ET son motif (plein, rayures, points…) repris dans la légende.
 * « Autres (effectifs réduits) » est toujours en hachures grises. Un résumé lisible par lecteur d'écran précède la légende.
 * Aucun calcul métier ici : les nombres et pourcentages arrivent du serveur ; seule la longueur des arcs est dérivée.
 */
import { useId } from "react";
import Link from "next/link";
import st from "./tbrh.module.css";

export interface PartAnneau { libelle: string; valeur: string; nombre: number; hachure?: boolean; href?: string; titreLien?: string }

/** Styles : une couleur de la palette A + un motif, pour que deux parts ne se distinguent jamais par la couleur seule. */
const STYLES = [
  { couleur: st.c0, motif: "plein" }, { couleur: st.c1, motif: "rayures" }, { couleur: st.c2, motif: "points" },
  { couleur: st.c3, motif: "horizontal" }, { couleur: st.c4, motif: "croix" }, { couleur: st.c5, motif: "vertical" },
] as const;

function Motif({ id, motif, couleur, hachure }: { id: string; motif: string; couleur: string; hachure: boolean }) {
  if (motif === "plein" && !hachure) return <pattern id={id} width="1" height="1" patternUnits="userSpaceOnUse"><rect width="8" height="8" className={couleur} /></pattern>;
  return (
    <pattern id={id} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform={hachure || motif === "rayures" ? "rotate(45)" : undefined}>
      <rect width="4" height="4" className={hachure ? st.fondHachure : couleur} />
      {(hachure || motif === "rayures") && <rect width="1.6" height="4" className={hachure ? st.traitHachure : st.traitClair} />}
      {motif === "points" && !hachure && <circle cx="2" cy="2" r="0.9" className={st.traitClair} />}
      {motif === "horizontal" && !hachure && <rect width="4" height="1.4" y="1.3" className={st.traitClair} />}
      {motif === "vertical" && !hachure && <rect width="1.4" height="4" x="1.3" className={st.traitClair} />}
      {motif === "croix" && !hachure && <><rect width="4" height="1" y="1.5" className={st.traitClair} /><rect width="1" height="4" x="1.5" className={st.traitClair} /></>}
    </pattern>
  );
}

export function Anneau({ resume, parts }: { resume: string; parts: PartAnneau[] }) {
  const base = useId().replace(/[^a-zA-Z0-9]/g, "");
  const total = parts.reduce((s, p) => s + Math.max(0, p.nombre), 0);
  let cumul = 0;
  let rang = 0;
  const lignes = parts.map((p, i) => {
    const style = p.hachure ? null : STYLES[rang++ % STYLES.length];
    return { p, style, id: `${base}p${i}` };
  });
  return (
    <>
      <p className="sr-only">{resume}</p>
      <div className={st.anneauBloc}>
        <svg className={st.anneau} viewBox="0 0 42 42" aria-hidden="true" focusable="false">
          <defs>
            {lignes.map(({ p, style, id }) => <Motif key={id} id={id} motif={style?.motif ?? "plein"} couleur={style?.couleur ?? ""} hachure={!!p.hachure} />)}
          </defs>
          <circle cx="21" cy="21" r="15.9155" fill="none" className={st.anneauPiste} strokeWidth="7" />
          {total > 0 && lignes.map(({ p, id }) => {
            if (p.nombre <= 0) return null;
            const part = (100 * p.nombre) / total;
            const arc = (
              <circle key={id} cx="21" cy="21" r="15.9155" fill="none" stroke={`url(#${id})`} strokeWidth="7"
                strokeDasharray={`${Math.max(0, part - (parts.length > 1 ? 0.6 : 0))} ${100 - Math.max(0, part - (parts.length > 1 ? 0.6 : 0))}`} strokeDashoffset={25 - cumul} />
            );
            cumul += part;
            return arc;
          })}
        </svg>
        <ul className={st.legendeAnneau}>
          {lignes.map(({ p, style, id }) => (
            <li key={id} className={st.ligneLegende}>
              <svg className={st.puce} viewBox="0 0 10 10" aria-hidden="true" focusable="false">
                <defs><Motif id={`${id}-p`} motif={style?.motif ?? "plein"} couleur={style?.couleur ?? ""} hachure={!!p.hachure} /></defs>
                <rect width="10" height="10" rx="2" fill={`url(#${id}-p)`} className={st.puceCadre} />
              </svg>
              <span className={st.libelleLegende}>{p.href ? <Link href={p.href} className={st.lienLegende} aria-label={p.titreLien}>{p.libelle}</Link> : p.libelle}</span>
              <span className={st.valeurLegende}>{p.valeur}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
