"use client";
/** Liste d'entretiens (à réaliser, équipe, les miens) : un clic ouvre l'entretien dans un panneau latéral (pas de nouvelle page). */
import { useState } from "react";
import { Badge } from "@/components/ui/base";
import { Bouton } from "@/components/ui/base";
import type { LigneListe } from "@/lib/entretiens/entretien";
import s from "@/components/recrutement/recrutement.module.css";
import c from "./entretiens.module.css";
import PanneauEntretien from "./PanneauEntretien";

const COULEUR = { brouillon: "neutre", en_cours: "info", soumis: "attention", signe: "succes", non_realise_depart: "neutre" } as const;

export default function ListeEntretiens({ lignes, vide, montrerEvaluateur = false, montrerEvalue = true }: { lignes: LigneListe[]; vide: string; montrerEvaluateur?: boolean; montrerEvalue?: boolean }) {
  const [ouvert, setOuvert] = useState<string | null>(null);
  if (!lignes.length) return <p className={s.vide}>{vide}</p>;
  return (
    <>
      <div className={c.defilant}>
        <table className={s.tableauSimple}>
          <caption className="sr-only">Entretiens</caption>
          <thead>
            <tr>
              {montrerEvalue && <th scope="col">Personne évaluée</th>}
              {montrerEvaluateur && <th scope="col">Évaluateur</th>}
              <th scope="col">Campagne</th><th scope="col">Statut</th><th scope="col"><span className="sr-only">Ouvrir</span></th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((l) => (
              <tr key={l.id}>
                {montrerEvalue && <td>{l.evalue}</td>}
                {montrerEvaluateur && <td>{l.evaluateur}</td>}
                <td>{l.campagne} <span className={s.meta}>({l.type})</span></td>
                <td>
                  <Badge statut={COULEUR[l.statut]}>{l.statutLibelle}</Badge>
                  {l.enRetard && <span className={c.retard}> En retard</span>}
                  {l.notification && <p className={s.aide}>{l.notification}</p>}
                </td>
                <td><Bouton variante="secondaire" compact onClick={() => setOuvert(l.id)} aria-label={`Ouvrir l'entretien de ${l.evalue}`}>Ouvrir</Bouton></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {ouvert && <PanneauEntretien id={ouvert} onFermer={() => setOuvert(null)} />}
    </>
  );
}
