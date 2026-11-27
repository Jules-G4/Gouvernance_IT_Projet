"use client";
/**
 * Éditeur des questions de présélection (RG-REC-64). Réservé au RH : le serveur refait les contrôles et refuse dès qu'une réponse existe.
 */
import { useState } from "react";
import { actionDefinirQuestions } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton, Champ } from "@/components/ui/base";
import s from "./recrutement.module.css";

const MAX = 10;
type Q = { libelle: string; eliminatoire: boolean };

export default function EditeurQuestions({ offreId, initiales }: { offreId: string; initiales: Q[] }) {
  const [questions, setQuestions] = useState<Q[]>(initiales);
  const [message, setMessage] = useState<{ statut: "succes" | "erreur"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const maj = (i: number, p: Partial<Q>) => setQuestions(questions.map((q, k) => (k === i ? { ...q, ...p } : q)));
  const retirer = (i: number) => setQuestions(questions.filter((_, k) => k !== i));
  const deplacer = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= questions.length) return;
    const copie = [...questions];
    [copie[i], copie[j]] = [copie[j], copie[i]];
    setQuestions(copie);
  };
  async function enregistrer() {
    setOccupe(true); setMessage(null);
    const r = await actionDefinirQuestions(offreId, questions.map((q) => ({ libelle: q.libelle.trim(), eliminatoire: q.eliminatoire })));
    setOccupe(false);
    if (r.statut === "ok") setMessage({ statut: "succes", texte: "Questions enregistrées. Les candidats verront cette liste au moment de postuler." });
    else setMessage({ statut: "erreur", texte: "message" in r && typeof r.message === "string" ? r.message : "Les questions n'ont pas pu être enregistrées." });
  }
  return (
    <section aria-labelledby="titre-questions" className={s.pile}>
      <h2 id="titre-questions">Questions de présélection</h2>
      <p className="legende">Questions à oui ou non, posées au moment de postuler (10 au plus). Une réponse « non » à une question éliminatoire est signalée au recruteur : elle ne refuse jamais la candidature.</p>
      {questions.map((q, i) => (
        <div key={i} className={s.pile}>
          <Champ id={`question-${i}`} libelle={`Question ${i + 1}`} value={q.libelle} maxLength={200} onChange={(e) => maj(i, { libelle: e.target.value })} />
          <div className={s.actions}>
            <label><input type="checkbox" checked={q.eliminatoire} onChange={(e) => maj(i, { eliminatoire: e.target.checked })} /> Éliminatoire (à signaler)</label>
            <Bouton variante="discret" compact disabled={i === 0} onClick={() => deplacer(i, -1)} aria-label={`Monter la question ${i + 1}`}>Monter</Bouton>
            <Bouton variante="discret" compact disabled={i === questions.length - 1} onClick={() => deplacer(i, 1)} aria-label={`Descendre la question ${i + 1}`}>Descendre</Bouton>
            <Bouton variante="discret" compact onClick={() => retirer(i)} aria-label={`Retirer la question ${i + 1}`}>Retirer</Bouton>
          </div>
        </div>
      ))}
      <div className={s.actions}>
        <Bouton variante="secondaire" compact disabled={questions.length >= MAX} onClick={() => setQuestions([...questions, { libelle: "", eliminatoire: false }])}>Ajouter une question</Bouton>
        <Bouton compact disabled={occupe || questions.some((q) => q.libelle.trim() === "")} onClick={enregistrer}>Enregistrer les questions</Bouton>
      </div>
      {message && <Banniere statut={message.statut === "succes" ? "succes" : "erreur"}><p>{message.texte}</p></Banniere>}
    </section>
  );
}
