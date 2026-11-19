"use client";
/**
 * Grille 9-box (RG-ENT-19) : performance (dernier entretien annuel signé) × potentiel (RH_ADMIN). Jamais visible du collaborateur ; la personne
 * connectée n'y voit ni sa case ni son potentiel (C2). Le RH saisit le potentiel (1 à 3) dans le tableau sous la grille.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionPotentiel } from "@/app/(app)/entretiens/actions";
import { Bouton } from "@/components/ui/base";
import { LIBELLE_PERF, LIBELLE_POTENTIEL } from "@/lib/entretiens/regles";
import type { Grille, PersonneBox } from "@/lib/entretiens/talents";
import s from "@/components/recrutement/recrutement.module.css";
import c from "./entretiens.module.css";

const Jeton = ({ p }: { p: PersonneBox }) => <span className={c.jeton} title={`${p.prenom} ${p.nom}`}>{p.prenom} {p.nom[0]}.</span>;

function LigneSaisie({ p }: { p: Grille["saisie"] extends (infer L)[] | null ? L : never }) {
  const routeur = useRouter();
  const [v, setV] = useState(p.potentiel ? String(p.potentiel) : "");
  const [msg, setMsg] = useState<string | null>(null);
  async function enregistrer() {
    setMsg(null);
    try {
      const r = await actionPotentiel(p.id, Number(v));
      if (r.statut === "ok") { setMsg("Enregistré."); routeur.refresh(); } else setMsg("message" in r && r.message ? r.message : "Oups, ça n'a pas marché.");
    } catch { setMsg("Oups, ça n'a pas marché."); }
  }
  return (
    <tr>
      <td>{p.prenom} {p.nom}</td><td>{p.service}</td><td>{p.evaluation ?? "—"}</td>
      <td>
        <select aria-label={`Potentiel de ${p.prenom} ${p.nom}`} className={s.choix} style={{ width: "auto" }} value={v} onChange={(x) => setV(x.target.value)}>
          <option value="">—</option><option value="1">1 — faible</option><option value="2">2 — moyen</option><option value="3">3 — fort</option>
        </select>
      </td>
      <td><Bouton variante="secondaire" compact disabled={v === ""} onClick={enregistrer}>Enregistrer</Bouton>{msg && <span className={s.aide} role="status"> {msg}</span>}</td>
    </tr>
  );
}

export default function TalentsClient({ grille }: { grille: Grille }) {
  const routeur = useRouter();
  return (
    <div className={s.pile}>
      <div className={s.entete}>
        <h2>Grille 9-box</h2>
        <form onSubmit={(e) => e.preventDefault()}>
          <label className={s.libelle} htmlFor="filtre-service">Service </label>
          <select id="filtre-service" className={s.choix} style={{ width: "auto" }} defaultValue={grille.filtre ?? ""} onChange={(x) => routeur.push(x.target.value ? `/entretiens?onglet=talents&service=${x.target.value}` : "/entretiens?onglet=talents")}>
            <option value="">Tous les services</option>
            {grille.services.map((v) => <option key={v}>{v}</option>)}
          </select>
        </form>
      </div>
      <p className={s.aide}>Confidentiel RH et management. Performance : dernier entretien annuel signé (faible : Insuffisant, À améliorer ; moyen : Atteint ; fort : Dépasse les attentes, Exceptionnel). Potentiel : défini par le service RH.</p>
      <div className={c.neuf} role="table" aria-label="Grille 9-box : potentiel en lignes, performance en colonnes">
        {[2, 1, 0].map((pot) => (
          <div key={pot} style={{ display: "contents" }} role="row">
            <div className={c.axe} role="rowheader">{LIBELLE_POTENTIEL[pot]}</div>
            {[0, 1, 2].map((perf) => (
              <div key={perf} role="cell" className={`${c.case} ${perf === 2 && pot === 2 ? c.caseTalent : ""}`} aria-label={`${LIBELLE_PERF[perf]}, ${LIBELLE_POTENTIEL[pot]} : ${grille.cases[perf][pot].length} personne(s)`}>
                {grille.cases[perf][pot].map((p) => <Jeton key={p.id} p={p} />)}
              </div>
            ))}
          </div>
        ))}
        <div className={c.axe} />
        {LIBELLE_PERF.map((l) => <div key={l} className={c.axe} role="columnheader">{l}</div>)}
      </div>
      <h3>Talents à fort potentiel</h3>
      {grille.talents.length ? <p className={s.pastilles}>{grille.talents.map((p) => <Jeton key={p.id} p={p} />)}</p> : <p className={s.vide}>Personne pour l&apos;instant.</p>}
      <h3>Non positionnés</h3>
      {grille.nonPositionnes.length === 0 ? <p className={s.vide}>Tout le monde est positionné.</p> : (
        <ul className={s.liste}>{grille.nonPositionnes.map((p) => <li key={p.id}>{p.prenom} {p.nom} — {p.manque}</li>)}</ul>
      )}
      {grille.saisie && (
        <>
          <h3>Saisir le potentiel</h3>
          <div className={c.defilant}>
            <table className={s.tableauSimple}>
              <caption className="sr-only">Potentiel des collaborateurs</caption>
              <thead><tr><th scope="col">Personne</th><th scope="col">Service</th><th scope="col">Performance</th><th scope="col">Potentiel</th><th scope="col"><span className="sr-only">Enregistrer</span></th></tr></thead>
              <tbody>{grille.saisie.map((p) => <LigneSaisie key={p.id} p={p} />)}</tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
