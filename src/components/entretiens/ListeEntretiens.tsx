"use client";
/** Liste d'entretiens (à réaliser, équipe, les miens) : un clic ouvre l'entretien dans un panneau latéral (pas de nouvelle page). */
import { useState } from "react";
import { Badge, Bouton, EtatVide, Tableau, type ColonneTableau } from "@/components/ui/base";
import type { LigneListe } from "@/lib/entretiens/entretien";
import s from "./entretiens.module.css";
import PanneauEntretien from "./PanneauEntretien";

const COULEUR = { brouillon: "neutre", en_cours: "info", soumis: "attention", signe: "succes", non_realise_depart: "neutre" } as const;

export default function ListeEntretiens({ lignes, vide, montrerEvaluateur = false, montrerEvalue = true }: { lignes: LigneListe[]; vide: string; montrerEvaluateur?: boolean; montrerEvalue?: boolean }) {
  const [ouvert, setOuvert] = useState<string | null>(null);
  if (!lignes.length) return <EtatVide titre={vide} />;
  const colonnes: ColonneTableau[] = [
    ...(montrerEvalue ? [{ cle: "evalue", titre: "Personne évaluée" }] : []),
    ...(montrerEvaluateur ? [{ cle: "evaluateur", titre: "Évaluateur" }] : []),
    { cle: "campagne", titre: "Campagne" }, { cle: "statut", titre: "Statut" }, { cle: "ouvrir", titre: "" },
  ];
  return (
    <>
      <div className={s.defilant}><Tableau
        legende="Entretiens"
        colonnes={colonnes}
        lignes={lignes.map((l) => ({
          cle: l.id,
          cellules: {
            evalue: l.evalue,
            evaluateur: l.evaluateur,
            campagne: <>{l.campagne} <span className={s.meta}>({l.type})</span></>,
            statut: (
              <>
                <Badge statut={COULEUR[l.statut]}>{l.statutLibelle}</Badge>
                {l.enRetard && <span className={s.retard}> En retard</span>}
                {l.notification && <p className="legende">{l.notification}</p>}
              </>
            ),
            ouvrir: <Bouton variante="secondaire" compact onClick={() => setOuvert(l.id)} aria-label={`Ouvrir l'entretien de ${l.evalue}`}>Ouvrir</Bouton>,
          },
        }))}
      /></div>
      {ouvert && <PanneauEntretien id={ouvert} onFermer={() => setOuvert(null)} />}
    </>
  );
}
