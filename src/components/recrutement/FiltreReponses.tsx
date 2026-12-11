"use client";
/**
 * D-403 (RG-FIL-19) : filtre « Réponses aux questions » du Kanban d'une offre : pour chaque question à choix (choix unique, choix multiple, oui/non), on coche les réponses
 * qui t'intéressent. Questions combinées par ET, réponses d'une même question par OU ; combinable avec les autres filtres. Le navigateur n'envoie que des positions.
 */
import { useState } from "react";
import { Bouton, Choix } from "@/components/ui/base";
import type { QuestionOffre } from "@/lib/recrutement/questions-offre";
import s from "./recrutement.module.css";

export type SelectionReponses = Record<number, number[]>;
export const versDemandeReponses = (sel: SelectionReponses) => Object.entries(sel).filter(([, o]) => o.length > 0).map(([rang, options]) => ({ rang: Number(rang), options }));

export default function FiltreReponses({ questions, selection, onChange }: { questions: QuestionOffre[]; selection: SelectionReponses; onChange: (s: SelectionReponses) => void }) {
  const aChoix = questions.filter((q) => q.genre !== "texte");
  const actifs = Object.values(selection).filter((o) => o.length > 0).length;
  const [ouvert, setOuvert] = useState(actifs > 0);
  if (aChoix.length === 0) return null;
  const bascule = (rang: number, i: number) => {
    const cur = selection[rang] ?? [];
    onChange({ ...selection, [rang]: cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i] });
  };
  return (
    <details className={s.filtreReponses} open={ouvert} onToggle={(e) => setOuvert((e.currentTarget as HTMLDetailsElement).open)}>
      <summary>Filtrer sur les réponses aux questions{actifs > 0 ? ` (${actifs} question${actifs > 1 ? "s" : ""})` : ""}</summary>
      <p className="legende">Coche les réponses qui t&apos;intéressent : une candidature est retenue si, pour chaque question cochée, elle a donné l&apos;une des réponses choisies.</p>
      <div className={s.pile}>
        {aChoix.map((q) => (
          <fieldset key={q.rang} className={s.questionFiltre}>
            <legend>{q.libelle}</legend>
            {q.options.map((o, i) => <Choix key={o} checked={(selection[q.rang] ?? []).includes(i)} onChange={() => bascule(q.rang, i)}>{o}</Choix>)}
          </fieldset>
        ))}
        {actifs > 0 && <div><Bouton variante="discret" compact onClick={() => onChange({})}>Effacer ces réponses</Bouton></div>}
      </div>
    </details>
  );
}
