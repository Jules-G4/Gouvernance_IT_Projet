/**
 * D-357 (RG-PA-EVO-01 à 05) : évolution des effectifs sur 12 mois, entrées, sorties et turnover. COMPOSANT SERVEUR, RH_ADMIN en vue RH seulement (relu).
 * Agrégé pour toute l'entreprise, seuil de 5 appliqué par le calcul (« moins de 5 » au lieu d'un petit chiffre).
 */
import { contexteTbrh } from "@/lib/tableau-de-bord-rh/adaptateurs";
import { evolutionEffectifs, type Compte } from "@/lib/tableau-de-bord-rh/evolution-effectifs";
import { Carte, Tableau } from "@/components/ui/base";
import { CourbeEffectifs } from "./GraphiquesSynthese";

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const libMois = (m: string) => `${MOIS[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}`;
const aff = (c: Compte) => ("exact" in c ? String(c.exact) : "moins de 5");
const fr1 = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });

export default async function EvolutionEffectifs() {
  let c;
  try { c = await contexteTbrh(); } catch { return null; }
  if (c.etat !== "actif" || c.ctx.moi.profil !== "RH_ADMIN" || c.ctx.vue !== "rh") return null;
  let r;
  try { r = evolutionEffectifs(await c.ctx.depot.personnes(), c.ctx.dateRef); } catch { return null; }
  return (
    <Carte as="section" aria-labelledby="t-evolution">
      <h2 id="t-evolution">Évolution sur 12 mois et turnover</h2>
      {r.statut === "trop_reduit" ? (
        <p className="vide">Effectif trop réduit pour détailler une évolution (moins de 5 personnes).</p>
      ) : (
        <>
          <p>
            <strong>Turnover sur 12 mois : {r.turnoverPct === null ? "non calculé" : `${fr1(r.turnoverPct)} %`}</strong>
            {r.turnoverPct === null && " (moins de 5 départs : un chiffre aussi petit identifierait des personnes)"}
          </p>
          <p className="legende">Turnover = départs des 12 derniers mois ÷ effectif moyen ({r.effectifMoyen === null ? "—" : fr1(r.effectifMoyen)} personnes). Les départs comptent toutes les causes (fin de CDD, démission, rupture), car le fichier ne les distingue pas. Un nombre de 1 à 4 s&apos;affiche « moins de 5 ».</p>
          {/* D-386 : courbe d'abord (même graphique que le tableau de bord), le tableau de 12 lignes est replié */}
          <CourbeEffectifs points={r.mois.map((m) => ({ libelle: libMois(m.mois), valeur: m.effectif }))} resume={`Effectif de fin de mois, de ${libMois(r.mois[0].mois)} (${r.mois[0].effectif}) à ${libMois(r.mois[r.mois.length - 1].mois)} (${r.mois[r.mois.length - 1].effectif}).`} />
          <details>
            <summary>Voir le détail par mois</summary>
            <Tableau
              legende="Effectif de fin de mois, entrées et sorties sur 12 mois"
              colonnes={[{ cle: "mois", titre: "Mois" }, { cle: "effectif", titre: "Effectif en fin de mois", nombre: true }, { cle: "entrees", titre: "Entrées", nombre: true }, { cle: "sorties", titre: "Sorties", nombre: true }]}
              lignes={r.mois.map((m) => ({ cle: m.mois, cellules: { mois: libMois(m.mois), effectif: m.effectif, entrees: aff(m.entrees), sorties: aff(m.sorties) } }))}
            />
          </details>
        </>
      )}
    </Carte>
  );
}
