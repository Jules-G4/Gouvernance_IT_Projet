/**
 * D-368 : graphiques SVG maison du tableau de bord People analytics (aucune dépendance). Chaque graphique : un résumé écrit pour les lecteurs d'écran,
 * l'image est décorative (aria-hidden), la valeur de chaque point reste lisible dans le tableau « Voir le détail » ; couleurs = jetons de la charte,
 * série nommée dans la légende (jamais la couleur seule). Composants sans état, rendus par le serveur.
 */
import type { CSSProperties } from "react";
import { pointsCourbe } from "@/lib/tableau-de-bord-rh/synthese-pa";
import st from "./synthese.module.css";

const W = 600;
const H = 200;

export interface PointSerie { libelle: string; valeur: number }

/** D-485 : position d'une étiquette en pourcentage de la boîte du graphique (le SVG est étiré : un texte SVG serait déformé, l'étiquette est donc en HTML). */
const pos = (x: number, y: number) => ({ "--x": `${(x / W) * 100}%`, "--y": `${(y / H) * 100}%` }) as CSSProperties;

/** Courbe + zone : évolution de l'effectif de fin de mois. Étiquettes d'axe en HTML (taille de texte stable sur mobile). */
export function CourbeEffectifs({ points, resume }: { points: PointSerie[]; resume: string }) {
  const pts = pointsCourbe(points.map((p) => p.valeur), W, H, 12);
  if (pts.length === 0) return null;
  const ligne = pts.map((p) => `${p.x},${p.y}`).join(" ");
  const zone = `${pts[0].x},${H} ${ligne} ${pts[pts.length - 1].x},${H}`;
  const min = Math.min(...points.map((p) => p.valeur));
  const max = Math.max(...points.map((p) => p.valeur));
  return (
    <>
      <p className="sr-only">{resume}</p>
      <div className={st.graphBoite}>
      <svg viewBox={`0 0 ${W} ${H}`} className={st.graph} aria-hidden="true" preserveAspectRatio="none" focusable="false">
        <line x1="0" x2={W} y1={H - 1} y2={H - 1} className={st.grille0} />
        <polygon points={zone} className={st.courbeZone} />
        <polyline points={ligne} className={st.courbeLigne} />
        {pts.map((p, i) => <circle key={points[i].libelle} cx={p.x} cy={p.y} r="3.5" className={st.courbePoint}><title>{`${points[i].libelle} : ${points[i].valeur}`}</title></circle>)}
      </svg>
      {/* D-485 : la valeur est écrite au-dessus de chaque point (demande d'Elsa, 15/12) */}
      {pts.map((p, i) => <span key={points[i].libelle} className={`${st.valeurPoint} ${i === 0 ? st.valeurDebut : i === pts.length - 1 ? st.valeurFin : ""}`} style={pos(p.x, p.y)} aria-hidden="true">{points[i].valeur}</span>)}
      </div>
      <div className={st.axe} aria-hidden="true"><span>{points[0].libelle}</span><span>min {min} · max {max}</span><span>{points[points.length - 1].libelle}</span></div>
    </>
  );
}

export interface PointEntreeSortie { libelle: string; entrees: number; sorties: number; entreesPetit: boolean; sortiesPetit: boolean }

/** Barres groupées entrées / sorties par mois. Un petit nombre masqué (1 à 4) est tracé en tendre sans valeur : jamais un chiffre exact. */
export function BarresEntreesSorties({ points, resume }: { points: PointEntreeSortie[]; resume: string }) {
  const max = Math.max(1, ...points.map((p) => Math.max(p.entrees, p.sorties)));
  const n = points.length;
  const pas = W / n;
  const l = Math.min(26, pas / 2.6);
  const hauteur = (v: number, petit: boolean) => (petit ? 10 : Math.max(v > 0 ? 3 : 0, (v / max) * (H - 12)));
  return (
    <>
      <p className="sr-only">{resume}</p>
      <div className={st.graphBoite}>
      <svg viewBox={`0 0 ${W} ${H}`} className={st.graph} aria-hidden="true" preserveAspectRatio="none" focusable="false">
        <line x1="0" x2={W} y1={H - 1} y2={H - 1} className={st.grille0} />
        {points.map((p, i) => {
          const x = i * pas + pas / 2;
          const he = hauteur(p.entrees, p.entreesPetit);
          const hs = hauteur(p.sorties, p.sortiesPetit);
          return (
            <g key={p.libelle}>
              <rect x={x - l - 1} y={H - 1 - he} width={l} height={he} className={`${st.barreEntree} ${p.entreesPetit ? st.barrePetit : ""}`}><title>{`${p.libelle} : ${p.entreesPetit ? "moins de 5" : p.entrees} entrée(s)`}</title></rect>
              <rect x={x + 1} y={H - 1 - hs} width={l} height={hs} className={`${st.barreSortie} ${p.sortiesPetit ? st.barrePetit : ""}`}><title>{`${p.libelle} : ${p.sortiesPetit ? "moins de 5" : p.sorties} sortie(s)`}</title></rect>
            </g>
          );
        })}
      </svg>
      {/* D-485 : valeur exacte au-dessus de chaque barre ; une barre « moins de 5 » n'affiche jamais de chiffre */}
      {points.map((p, i) => {
        const x = i * pas + pas / 2;
        return (
          <span key={p.libelle}>
            {!p.entreesPetit && p.entrees > 0 && <span className={`${st.valeurPoint} ${st.valeurBarreG}`} style={pos(x - l / 2 - 1, H - 1 - hauteur(p.entrees, false))} aria-hidden="true">{p.entrees}</span>}
            {!p.sortiesPetit && p.sorties > 0 && <span className={`${st.valeurPoint} ${st.valeurBarreD}`} style={pos(x + l / 2 + 1, H - 1 - hauteur(p.sorties, false))} aria-hidden="true">{p.sorties}</span>}
          </span>
        );
      })}
      </div>
      <div className={st.axe} aria-hidden="true"><span>{points[0].libelle}</span><span>{points[n - 1].libelle}</span></div>
    </>
  );
}
