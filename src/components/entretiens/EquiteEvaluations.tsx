/**
 * Équité des évaluations (E-09, RG-ENT-61) : section RH seule sous la 9-box. Répartition des évaluations globales par évaluateur (5 entretiens signés au moins).
 * Composant d'affichage : tout le calcul est fait côté serveur (equite.ts).
 */
import { Tableau } from "@/components/ui/base";
import { NIVEAUX } from "@/lib/entretiens/regles";
import { SEUIL_EQUITE, type Equite } from "@/lib/entretiens/equite";
import c from "./entretiens.module.css";

const virgule = (n: number) => n.toString().replace(".", ",");

export default function EquiteEvaluations({ equite }: { equite: Equite }) {
  return (
    <section className={c.equite} aria-labelledby="titre-equite">
      <h3 id="titre-equite">Équité des évaluations</h3>
      <p className="legende">Répartition des évaluations globales des derniers entretiens annuels signés, par évaluateur. Un évaluateur apparaît à partir de {SEUIL_EQUITE} entretiens signés. C&apos;est un repère pour échanger, pas un jugement.</p>
      <Tableau
        legende="Répartition des évaluations par évaluateur"
        colonnes={[
          { cle: "eval", titre: "Évaluateur" }, { cle: "service", titre: "Service" }, { cle: "total", titre: "Entretiens", nombre: true },
          ...NIVEAUX.map((n, i) => ({ cle: `n${i}`, titre: n, nombre: true })),
          { cle: "moy", titre: "Moyenne", nombre: true }, { cle: "repere", titre: "Repère" },
        ]}
        lignes={equite.lignes.map((l) => ({
          cle: String(l.evaluateurId),
          cellules: {
            eval: l.evaluateur, service: l.service, total: l.total, moy: `${virgule(l.moyenne)} / 5`, repere: l.note ?? "Dans la moyenne",
            ...Object.fromEntries(l.repartition.map((n, i) => [`n${i}`, n])),
          },
        }))}
        vide={{ titre: "Pas encore assez d'entretiens signés", texte: `Il faut ${SEUIL_EQUITE} entretiens signés au moins par évaluateur.` }}
      />
      {equite.moyenneGenerale !== null && <p className="legende">Moyenne de l&apos;ensemble : {virgule(equite.moyenneGenerale)} / 5 ({equite.total} entretiens).{equite.masques > 0 ? ` ${equite.masques} évaluateur${equite.masques > 1 ? "s" : ""} sous le seuil, non affiché${equite.masques > 1 ? "s" : ""}.` : ""}</p>}
    </section>
  );
}
