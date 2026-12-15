"use client";
/**
 * Boîte à outils (E-03, RG-ENT-55 à 57) : pistes proposées selon les souhaits, avec « Pourquoi cette piste ? ». Propositions par règles
 * (src/lib/entretiens/dispositifs.ts), jamais imposées ; la personne et son manager retiennent. Le suivi est tenu par la personne évaluée.
 */
import { useState } from "react";
import { actionRetenirPiste, actionSuivrePiste } from "@/app/(app)/entretiens/actions";
import { Badge, Bouton, Selecteur } from "@/components/ui/base";
import { dispositifPar, pistesPourSouhait, SUIVIS, type SouhaitPourPistes, type SuiviPiste } from "@/lib/entretiens/dispositifs";
import c from "./entretiens.module.css";

interface Props {
  entretienId: string; souhait: SouhaitPourPistes; retenues: { piste: string; suivi: SuiviPiste }[];
  peutRetenir: boolean; peutSuivre: boolean; apres: () => Promise<void> | void;
}

export default function PistesSouhaits({ entretienId, souhait, retenues, peutRetenir, peutSuivre, apres }: Props) {
  const [message, setMessage] = useState("");
  const propositions = pistesPourSouhait(souhait).filter((p) => !retenues.some((r) => r.piste === p.dispositif.id));
  async function agir(f: () => Promise<{ statut: string; message?: string }>) {
    setMessage("");
    try { const r = await f(); if (r.statut === "ok") await apres(); else setMessage(r.message ?? "Oups, ça n'a pas marché. Réessaie dans un instant."); }
    catch { setMessage("Oups, ça n'a pas marché. Réessaie dans un instant."); }
  }
  if (propositions.length === 0 && retenues.length === 0) return null;
  return (
    <div className={c.pistes} aria-label="Pistes pour tes souhaits">
      {retenues.length > 0 && <h4>Pistes retenues</h4>}
      {retenues.length > 0 && (
        <ul className={c.cartesPistes} aria-label="Pistes retenues">
          {retenues.map((r) => {
            const d = dispositifPar(r.piste);
            if (!d) return null;
            return (
              <li key={r.piste} className={`${c.cartePiste} ${c.pisteRetenue}`}>
                <strong>{d.nom}</strong>
                <span className="legende">{d.phrase}</span>
                <span className={c.actionsProposition}>
                  {peutSuivre
                    ? <Selecteur id={`suivi-${r.piste}`} libelle={`Suivi de ${d.nom}`} libelleMasque largeur="auto" value={r.suivi} onChange={(e) => agir(() => actionSuivrePiste(entretienId, r.piste, e.target.value))}>
                        {(Object.keys(SUIVIS) as SuiviPiste[]).map((k) => <option key={k} value={k}>{SUIVIS[k]}</option>)}
                      </Selecteur>
                    : <Badge statut={r.suivi === "fait" ? "succes" : r.suivi === "en_cours" ? "info" : "neutre"}>{SUIVIS[r.suivi]}</Badge>}
                  {peutRetenir && <Bouton variante="discret" compact onClick={() => agir(() => actionRetenirPiste(entretienId, r.piste, false))}>Retirer</Bouton>}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {propositions.length > 0 && (
        // D-459 (Q-ENT-11) : les pistes proposées sont repliées par défaut, pour ne pas alourdir l'entretien ; jamais bloquantes.
        <details className={c.groupeSuivi}>
          <summary><span>Voir des pistes pour y arriver</span><span className={c.compteur}>{propositions.length}</span><span className={c.voirListe}>Ouvrir</span></summary>
        <ul className={c.cartesPistes} aria-label="Pistes proposées">
          {propositions.map((p) => (
            <li key={p.dispositif.id} className={c.cartePiste}>
              <strong>{p.dispositif.nom}</strong>
              <span className="legende">{p.dispositif.phrase}</span>
              <details className={c.pourquoiPiste}><summary>Pourquoi cette piste ?</summary><p>{p.pourquoi}</p></details>
              <span className={c.actionsProposition}>
                {p.dispositif.lien && <a className={c.lienPersonne} href={p.dispositif.lien} target={p.dispositif.lien.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">En savoir plus</a>}
                {peutRetenir && <Bouton variante="secondaire" compact onClick={() => agir(() => actionRetenirPiste(entretienId, p.dispositif.id, true))}>Retenir cette piste</Bouton>}
              </span>
            </li>
          ))}
        </ul>
        </details>
      )}
      <p className="legende">Une piste n&apos;est pas une promesse : elle prépare la discussion avec ton manager.</p>
      {message && <p role="alert" className="erreur">{message}</p>}
    </div>
  );
}
