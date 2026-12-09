"use client";
/**
 * D-245 (M8) : journal des échanges avec le candidat (téléphone, e-mail, message), sous les notes de la fiche.
 * Résumé factuel de 500 caractères au plus, jamais modifiable ; mêmes droits que les notes (contrôlés sur le serveur).
 */
import { useState } from "react";
import { actionAjouterEchange } from "@/app/(app)/recrutement/actions";
import { Bouton, Selecteur, ZoneTexte } from "@/components/ui/base";
import { LIBELLE_CANAL, LIBELLE_SENS } from "@/lib/recrutement/libelles-echanges";
import type { EchangeVue } from "@/lib/recrutement/fiche";
import { dateHeure } from "@/lib/format";
import s from "./recrutement.module.css";

export default function EchangesCandidat({ carteId, echanges, modifiable, apres }: { carteId: string; echanges: EchangeVue[]; modifiable: boolean; apres: () => Promise<void> }) {
  const [canal, setCanal] = useState("telephone");
  const [sens, setSens] = useState("sortant");
  const [texte, setTexte] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  async function ajouter() {
    setOccupe(true); setMessage(null);
    try {
      const r = await actionAjouterEchange(carteId, canal, sens, texte);
      if ("statut" in r && r.statut === "ok") { setTexte(""); setMessage("Échange enregistré."); await apres(); }
      else setMessage("message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché.");
    } catch { setMessage("Oups, ça n'a pas marché : rien n'a été enregistré."); }
    setOccupe(false);
  }
  return (
    <section className={s.pile} aria-labelledby="titre-echanges">
      <h3 id="titre-echanges">Échanges avec le candidat</h3>
      {echanges.length === 0 ? <p className="vide">Aucun échange enregistré. Les messages envoyés au candidat depuis la fiche apparaîtront ici.</p> : (
        <ul className={s.chronologie}>
          {echanges.map((x) => (
            <li key={x.id}>
              <span className={s.meta}>{dateHeure(x.quand)} — {x.auteur}{x.auteurInactif ? " (inactif)" : ""} · {LIBELLE_CANAL[x.canal] ?? x.canal} · {LIBELLE_SENS[x.sens] ?? x.sens}</span>
              <div className={s.note}>{x.texte}</div>
            </li>
          ))}
        </ul>
      )}
      {modifiable && (
        <div className={s.pile}>
          <Selecteur id="echange-canal" libelle="Canal" value={canal} onChange={(e) => setCanal(e.target.value)}>
            {Object.entries(LIBELLE_CANAL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Selecteur>
          <Selecteur id="echange-sens" libelle="Sens" value={sens} onChange={(e) => setSens(e.target.value)}>
            {Object.entries(LIBELLE_SENS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Selecteur>
          <ZoneTexte id="echange-texte" libelle="Résumé de l'échange" value={texte} onChange={(e) => setTexte(e.target.value)} aide={`Résume les faits (qui, quand, ce qui a été dit). ${texte.length} / 500 caractères`} />
          <div><Bouton compact disabled={occupe || !texte.trim()} onClick={ajouter}>Enregistrer l&apos;échange</Bouton></div>
        </div>
      )}
      {message && <p role="status" className={s.legende}>{message}</p>}
    </section>
  );
}
