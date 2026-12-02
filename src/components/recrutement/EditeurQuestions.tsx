"use client";
/**
 * D-204 : questions personnalisées d'une offre (formulaire d'offre) : jusqu'à 5, « à choisir » (une réponse par ligne, 2 à 6) ou « à rédiger »,
 * obligatoires ou non. Facultatif : une offre sans question se dépose comme avant. Le serveur revérifie tout.
 */
import { Bouton, Champ, Choix, MessageErreurChamp, Selecteur, ZoneTexte } from "@/components/ui/base";
import { CONSIGNE_REPONSES, MAX_QUESTIONS_OFFRE, type GenreQuestion } from "@/lib/recrutement/questions-offre";
import s from "./recrutement.module.css";

export interface QuestionBrouillon { libelle: string; genre: GenreQuestion; options: string; obligatoire: boolean }

export default function EditeurQuestions({ questions, onChange, erreur }: { questions: QuestionBrouillon[]; onChange: (q: QuestionBrouillon[]) => void; erreur?: string }) {
  const maj = (i: number, p: Partial<QuestionBrouillon>) => onChange(questions.map((q, k) => (k === i ? { ...q, ...p } : q)));
  return (
    <fieldset className={s.blocFiche}>
      <legend>Questions aux candidats (facultatif)</legend>
      <p className="legende">Pose jusqu&apos;à {MAX_QUESTIONS_OFFRE} questions en plus du CV, sur le poste uniquement. Les réponses s&apos;affichent dans la fiche ; elles ne servent jamais à classer. {CONSIGNE_REPONSES}</p>
      {erreur && <MessageErreurChamp id="questions-erreur">{erreur}</MessageErreurChamp>}
      {questions.map((q, i) => (
        <div key={i} className={s.pile}>
          <Champ id={`question-${i}`} libelle={`Question ${i + 1}`} value={q.libelle} maxLength={200} onChange={(e) => maj(i, { libelle: e.target.value })} />
          <Selecteur id={`question-genre-${i}`} libelle="Type de réponse" value={q.genre} onChange={(e) => maj(i, { genre: e.target.value as GenreQuestion })}>
            <option value="texte">À rédiger</option>
            <option value="choix">À choisir parmi des réponses</option>
          </Selecteur>
          {q.genre === "choix" && <ZoneTexte id={`question-options-${i}`} libelle="Réponses possibles (une par ligne, de 2 à 6)" value={q.options} onChange={(e) => maj(i, { options: e.target.value })} />}
          <Choix checked={q.obligatoire} onChange={(e) => maj(i, { obligatoire: e.target.checked })}>Réponse obligatoire</Choix>
          <div><Bouton variante="danger" compact onClick={() => onChange(questions.filter((_, k) => k !== i))}>Retirer cette question</Bouton></div>
        </div>
      ))}
      {questions.length < MAX_QUESTIONS_OFFRE && (
        <div><Bouton variante="secondaire" compact icone="ajouter" onClick={() => onChange([...questions, { libelle: "", genre: "texte", options: "", obligatoire: false }])}>Ajouter une question</Bouton></div>
      )}
    </fieldset>
  );
}
