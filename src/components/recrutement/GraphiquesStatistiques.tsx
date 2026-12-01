/**
 * Graphiques du tableau de bord des statistiques (D-140, RG-STA-05) : histogramme vertical des recrutements par mois, entonnoir de
 * conversion, barres des sources. Une seule série par graphique : une seule couleur (action), donc pas de légende ; la valeur est toujours
 * ÉCRITE (jamais la barre seule), une info-bulle (title) reprend le détail au survol, et le détail chiffré reste dans un tableau repliable.
 * Composants sans état, rendus par le serveur.
 */
import { Tableau } from "@/components/ui/base";
import type { StatistiquesVue } from "@/lib/recrutement/statistiques";
import s from "./recrutement.module.css";

const fr1 = (n: number) => n.toFixed(1).replace(".", ",");

export function Histogramme({ valeurs }: { valeurs: StatistiquesVue["mois"]["valeurs"] }) {
  const max = Math.max(1, ...valeurs.map((v) => v.valeur));
  const total = valeurs.reduce((a, b) => a + b.valeur, 0);
  return (
    <>
      <div className={s.histogramme} role="img" aria-label={`Recrutements par mois : ${total} au total. Détail dans le tableau ci-dessous.`} style={{ ["--nb-mois" as string]: valeurs.length }}>
        {valeurs.map((v) => (
          <div key={v.mois} className={s.colonneHisto} title={`${v.libelle} : ${v.valeur} recrutement${v.valeur > 1 ? "s" : ""}`}>
            <span className={s.valeurHisto}>{v.valeur > 0 ? v.valeur : ""}</span>
            <span className={s.barreHisto} style={{ height: `${(v.valeur / max) * 100}%` }} data-vide={v.valeur === 0 ? "oui" : undefined} />
            <span className={s.moisHisto}>{v.libelle}</span>
          </div>
        ))}
      </div>
      <details className={s.detail}>
        <summary>Voir le détail par mois</summary>
        <Tableau legende="Recrutements par mois" compact colonnes={[{ cle: "mois", titre: "Mois" }, { cle: "nb", titre: "Recrutements", nombre: true }]}
          lignes={valeurs.map((v) => ({ cle: v.mois, cellules: { mois: `${v.libelle} (${v.mois})`, nb: v.valeur } }))} />
      </details>
    </>
  );
}

/** Entonnoir : nombre de candidatures ayant atteint chaque étape (RG-REC-37), et taux depuis l'étape précédente. */
export function Entonnoir({ taux }: { taux: StatistiquesVue["taux"] }) {
  const etapes = taux.length === 0 ? [] : [
    { nom: taux[0].de, nb: taux[0].depart, pourcent: null as number | null },
    ...taux.map((t) => ({ nom: t.vers, nb: t.arrivee, pourcent: t.pourcent })),
  ];
  const max = Math.max(1, ...etapes.map((e) => e.nb));
  return (
    <>
      <ul className={s.barresH}>
        {etapes.map((e) => (
          <li key={e.nom} className={s.barreH} title={`${e.nom} : ${e.nb} candidature${e.nb > 1 ? "s" : ""}${e.pourcent === null ? "" : ` (${fr1(e.pourcent)} % de l'étape précédente)`}`}>
            <span className={s.barreHNom}>{e.nom}</span>
            <span className={s.barreFond} aria-hidden="true"><span className={s.barreValeur} style={{ width: `${(e.nb / max) * 100}%` }} /></span>
            <strong className={s.barreHValeur}>{e.nb}</strong>
            <span className={`legende ${s.barreHInfo}`}>{e.pourcent === null ? "" : `${fr1(e.pourcent)} %`}</span>
          </li>
        ))}
      </ul>
      <details className={s.detail}>
        <summary>Voir le détail des taux</summary>
        <Tableau legende="Taux de conversion par étape" compact
          colonnes={[{ cle: "etape", titre: "Étape" }, { cle: "depart", titre: "Ont atteint l'étape", nombre: true }, { cle: "arrivee", titre: "Ont atteint la suivante", nombre: true }, { cle: "taux", titre: "Taux", nombre: true }]}
          lignes={taux.map((t) => ({ cle: t.de, cellules: { etape: `${t.de} → ${t.vers}`, depart: t.depart, arrivee: t.arrivee, taux: t.pourcent === null ? "—" : `${fr1(t.pourcent)} %` } }))} />
      </details>
    </>
  );
}

export function BarresSources({ sources }: { sources: StatistiquesVue["sources"] }) {
  if (sources.total === 0) return <p className="legende">Aucune candidature sur cette période.</p>;
  const max = Math.max(1, ...sources.lignes.map((l) => l.nombre));
  return (
    <ul className={s.barresH}>
      {sources.lignes.map((l) => (
        <li key={l.source} className={s.barreH} title={`${l.source} : ${l.nombre}${l.pourcent === null ? "" : ` (${fr1(l.pourcent)} %)`}`}>
          <span className={s.barreHNom}>{l.source}</span>
          <span className={s.barreFond} aria-hidden="true"><span className={s.barreValeur} style={{ width: `${(l.nombre / max) * 100}%` }} /></span>
          <strong className={s.barreHValeur}>{l.nombre}</strong>
          <span className={`legende ${s.barreHInfo}`}>{l.pourcent === null ? "" : `${fr1(l.pourcent)} %`}</span>
        </li>
      ))}
      <li className={s.barreH}><span className={s.barreHNom}><strong>Total</strong></span><span /><strong className={s.barreHValeur}>{sources.total}</strong><span /></li>
    </ul>
  );
}
