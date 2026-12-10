/**
 * D-319 (RG-PA-RET-01 à 03) : « Vigilance de rétention » par service, agrégée et expliquée. COMPOSANT SERVEUR, RH_ADMIN en vue RH seulement (relu).
 * Jamais de nom : seulement des services d'au moins 5 personnes actives.
 */
import { DIRECTIONS } from "@/lib/tableau-de-bord-rh/effectifs";
import { contexteTbrh } from "@/lib/tableau-de-bord-rh/adaptateurs";
import { SEUIL_RETENTION, SEUIL_VIGILANCE_PCT, vigilanceRetention } from "@/lib/tableau-de-bord-rh/vigilance-retention-regles";
import { Badge, Carte, Tableau } from "@/components/ui/base";

export default async function VigilanceRetention() {
  let c;
  try { c = await contexteTbrh(); } catch { return null; }
  if (c.etat !== "actif" || c.ctx.moi.profil !== "RH_ADMIN" || c.ctx.vue !== "rh") return null;
  let r;
  try { r = vigilanceRetention(await c.ctx.depot.personnes(), c.ctx.dateRef); } catch { return null; }
  return (
    <Carte as="section" aria-labelledby="t-retention">
      <h2 id="t-retention">Vigilance de rétention</h2>
      <p className="legende">Indicateur agrégé par service, pas une prédiction : part de l&apos;effectif arrivé depuis moins de 12 mois ou dont le contrat se termine dans 90 jours. Alerte à partir de {SEUIL_VIGILANCE_PCT} %. Services de {SEUIL_RETENTION} personnes au moins, aucun nom.</p>
      {r.lignes.length > 0 ? (
        <Tableau
          legende="Vigilance de rétention par service"
          colonnes={[{ cle: "service", titre: "Service" }, { cle: "effectif", titre: "Effectif", nombre: true }, { cle: "part", titre: "Part concernée (%)", nombre: true }, { cle: "niveau", titre: "Niveau" }, { cle: "explication", titre: "Pourquoi" }]}
          lignes={r.lignes.map((l) => ({
            cle: l.service,
            cellules: { service: DIRECTIONS.find((d) => d.code === l.service)?.libelle ?? l.service, effectif: l.effectif, part: String(l.partPct).replace(".", ","), niveau: <Badge statut={l.niveau === "attention" ? "attention" : "neutre"}>{l.niveau === "attention" ? "À surveiller" : "RAS"}</Badge>, explication: l.explication.replace(/(\d)\.(\d)/g, "$1,$2") },
          }))}
        />
      ) : <p className="vide">Aucun service n&apos;a {SEUIL_RETENTION} personnes actives : rien à afficher.</p>}
      {r.masques > 0 && <p className="legende">{r.masques} service{r.masques > 1 ? "s" : ""} non affiché{r.masques > 1 ? "s" : ""} : moins de {SEUIL_RETENTION} personnes.</p>}
    </Carte>
  );
}
