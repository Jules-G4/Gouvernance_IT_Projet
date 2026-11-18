"use client";
/** Entretiens d'une candidature (liste ; la planification arrive à l'étape suivante). */
import type { FicheVue } from "@/lib/recrutement/fiche";
import { dateHeure } from "@/lib/format";
import s from "./recrutement.module.css";

const STATUT = { planifie: "Planifié", realise: "Réalisé", annule: "Annulé" } as const;

export default function PlanificationEntretien({ fiche }: { fiche: FicheVue; modifiable: boolean; recharger: () => Promise<void> }) {
  return (
    <section aria-labelledby="h-ent">
      <h3 id="h-ent">Entretiens</h3>
      {fiche.entretiens.length === 0 ? <p className={s.vide}>Aucun entretien.</p> : (
        <ul className={s.liste}>
          {fiche.entretiens.map((e) => <li key={e.id}>{e.type} le {dateHeure(e.debut)} ({e.dureeMinutes} min) : {STATUT[e.statut]}</li>)}
        </ul>
      )}
    </section>
  );
}
