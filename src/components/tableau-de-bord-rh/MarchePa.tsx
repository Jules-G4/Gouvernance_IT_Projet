"use client";
/**
 * D-620 (Elsa, 16/12) : onglet « Marché » de People analytics. Reprend, sans rien retirer, « Nous dans le temps » (D-487, RG-PA-RAP-14) et « Nous et le marché »
 * (D-331, D-487, RG-PA-RAP-04, 15) qui étaient tout en bas de l'onglet Rapports et passaient inaperçus. Jules ne fournit aucun chiffre de marché : le RH saisit la valeur, sa source et son année.
 * Les calculs et le seuil de 5 restent côté serveur ; ici : tableaux, pistes de sources, saisie.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionEnregistrerReference } from "@/app/(app)/people-analytics/actions";
import { Banniere, Bouton, Carte, Champ, Selecteur } from "@/components/ui/base";
import { INDICATEURS_REFERENCE, PISTES_BENCHMARK, type ComparaisonInterne, type ComparaisonMarche } from "@/lib/tableau-de-bord-rh/rapports-regles";
import { fmt } from "./RapportsPa";
import s from "@/components/recrutement/recrutement.module.css";

export default function MarchePa({ comparaison, interne = [] }: { comparaison: ComparaisonMarche[]; interne?: ComparaisonInterne[] }) {
  const routeur = useRouter();
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [ref, setRef] = useState({ indicateur: "turnover", valeur: "", source: "", annee: String(new Date().getFullYear()) });
  const [saisieOuverte, setSaisieOuverte] = useState(false);
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  async function sauverRef() {
    setOccupe(true); setMessage(null); setErreurs({});
    try {
      const r = await actionEnregistrerReference(ref);
      if (r.statut === "ok") { setMessage({ type: "succes", texte: "Référence enregistrée." }); setRef((x) => ({ ...x, valeur: "", source: "" })); routeur.refresh(); }
      else if (r.statut === "echec") { setErreurs(r.champs ?? {}); setMessage({ type: "erreur", texte: r.message ?? "Référence non enregistrée." }); }
      else setMessage({ type: "erreur", texte: "Oups, cette action n'est pas pour toi." });
    } catch { setMessage({ type: "erreur", texte: "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie." }); }
    finally { setOccupe(false); }
  }

  return (
    <div className={s.pile}>
      <Carte as="section" aria-labelledby="h-interne" className={s.pile}>
        <h2 id="h-interne">Nous dans le temps</h2>
        <p className="legende">Aujourd&apos;hui contre il y a un an (effectifs : personnes actives à chaque date ; recrutement : les 12 derniers mois contre les 12 mois précédents). « n.d. » : moins de 5 personnes ou candidatures. Le salaire n&apos;est pas comparé : seul le salaire actuel est conservé.</p>
        {interne.length === 0 ? <p className="vide">Comparaison indisponible pour le moment.</p> : (
          <div className={s.defilementRapport}><table className={s.tableauRapport}>
            <thead><tr><th scope="col">Indicateur</th><th scope="col">Il y a un an</th><th scope="col">Aujourd&apos;hui</th><th scope="col">Évolution</th></tr></thead>
            <tbody>
              {interne.map((c) => (
                <tr key={c.code}>
                  <th scope="row">{c.libelle}</th>
                  <td>{fmt(c.precedent, c.unite)}</td>
                  <td>{fmt(c.actuel, c.unite)}</td>
                  <td>{c.ecartPct === null ? "n.d." : `${c.ecartPct > 0 ? "+" : ""}${String(c.ecartPct).replace(".", ",")} %`}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </Carte>

      <Carte as="section" aria-labelledby="h-marche" className={s.pile}>
        <h2 id="h-marche">Nous et le marché</h2>
        <p className="legende">Compare tes chiffres à des références externes (études Apec, DARES, baromètres de branche…). Jules ne fournit aucun chiffre de marché : saisis celui de ta source, avec son nom et son année.</p>
        <div className={s.defilementRapport}><table className={s.tableauRapport}>
          <thead><tr><th scope="col">Indicateur</th><th scope="col">Nous</th><th scope="col">Référence</th><th scope="col">Écart</th></tr></thead>
          <tbody>
            {comparaison.map((c) => (
              <tr key={c.code}>
                <th scope="row">{c.libelle}</th>
                <td>{fmt(c.nous, c.unite)}</td>
                <td>{c.reference === null ? "À saisir" : `${fmt(c.reference, c.unite)} (${c.source}, ${c.annee})`}</td>
                <td>{c.ecartPct === null ? "n.d." : `${c.ecartPct > 0 ? "+" : ""}${String(c.ecartPct).replace(".", ",")} %`}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <details>
          <summary>Où trouver le chiffre ? Les pistes de Jules</summary>
          <p className="legende">Jules ne donne pas de chiffre de marché de lui-même : il indique les sources publiques officielles à consulter. Rien de ton entreprise n&apos;est envoyé à ces sites. Lis le chiffre sur la page, puis saisis-le ci-dessous avec sa source et son année.</p>
          <ul>
            {INDICATEURS_REFERENCE.map((i) => (
              <li key={i.code}>
                <strong>{i.libelle}</strong>
                <ul>
                  {PISTES_BENCHMARK.filter((p) => p.indicateur === i.code).map((p) => (
                    <li key={p.url}>
                      <a href={p.url} target="_blank" rel="noopener noreferrer">{p.organisme} : {p.titre}<span className="sr-only"> (s&apos;ouvre dans un nouvel onglet)</span></a>{" "}
                      <Bouton type="button" variante="discret" compact onClick={() => { setRef((x) => ({ ...x, indicateur: i.code, source: `${p.organisme}, ${p.titre}` })); setSaisieOuverte(true); }}>Utiliser cette source</Bouton>
                    </li>
                  ))}
                  {PISTES_BENCHMARK.every((p) => p.indicateur !== i.code) && <li className="legende">Pas de piste publique fiable : saisis ta propre source (baromètre de branche, étude achetée).</li>}
                </ul>
              </li>
            ))}
          </ul>
        </details>
        <details open={saisieOuverte} onToggle={(e) => setSaisieOuverte(e.currentTarget.open)}>
          <summary>Saisir ou mettre à jour une référence</summary>
        <p className="legende">Valeur en nombre, avec la virgule ou le point (ex. 12,5), dans l&apos;unité de l&apos;indicateur choisi.</p>
        <div className={s.formulaire}>
          <Selecteur id="ref-ind" libelle="Indicateur" value={ref.indicateur} onChange={(e) => setRef((x) => ({ ...x, indicateur: e.target.value }))} erreur={erreurs.indicateur}>
            {INDICATEURS_REFERENCE.map((i) => <option key={i.code} value={i.code}>{i.libelle} ({i.unite})</option>)}
          </Selecteur>
          <Champ id="ref-val" libelle="Valeur de référence" obligatoire value={ref.valeur} onChange={(e) => setRef((x) => ({ ...x, valeur: e.target.value }))} erreur={erreurs.valeur} />
          <Champ id="ref-src" libelle="Source (étude, organisme)" obligatoire value={ref.source} onChange={(e) => setRef((x) => ({ ...x, source: e.target.value }))} erreur={erreurs.source} />
          <Champ id="ref-an" type="number" libelle="Année du chiffre" obligatoire value={ref.annee} onChange={(e) => setRef((x) => ({ ...x, annee: e.target.value }))} erreur={erreurs.annee} />
          <div className={s.actions}><Bouton type="button" enCours={occupe} onClick={sauverRef}>Enregistrer la référence</Bouton></div>
        </div>
        </details>
      </Carte>
    </div>
  );
}
