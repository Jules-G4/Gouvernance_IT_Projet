"use client";
/**
 * D-204, D-218 : questions personnalisées d'une offre (formulaire d'offre) : jusqu'à 5, « réponse libre », « choix unique » ou « choix multiples »,
 * obligatoires ou non. Façon formulaire en ligne : UN CHAMP PAR RÉPONSE POSSIBLE (2 à 6), ajout et retrait d'une réponse. Facultatif : une offre
 * sans question se dépose comme avant. Le serveur revérifie tout.
 */
import { Bouton, Champ, Choix, MessageErreurChamp, Selecteur } from "@/components/ui/base";
import { estChoix, MAX_OPTIONS, MAX_QUESTIONS_OFFRE, type GenreQuestion } from "@/lib/recrutement/questions-offre";
import s from "./recrutement.module.css";

export interface QuestionBrouillon { libelle: string; genre: GenreQuestion; options: string[]; obligatoire: boolean; attendue?: string }

export default function EditeurQuestions({ questions, onChange, erreur, sansReponseAttendue = false }: { questions: QuestionBrouillon[]; onChange: (q: QuestionBrouillon[]) => void; erreur?: string; /** D-424 : le manager ne règle pas le tri (réponse indispensable), réservé au RH. */ sansReponseAttendue?: boolean }) {
  const maj = (i: number, p: Partial<QuestionBrouillon>) => onChange(questions.map((q, k) => (k === i ? { ...q, ...p } : q)));
  const majOption = (i: number, j: number, v: string) => maj(i, { options: questions[i].options.map((o, k) => (k === j ? v : o)) });
  const changerGenre = (i: number, genre: GenreQuestion) => {
    const q = questions[i];
    // Passer à un choix propose d'emblée deux champs de réponse ; revenir à une réponse libre ne garde aucune réponse possible
    maj(i, { genre, options: estChoix(genre) ? (q.options.length >= 2 ? q.options : [...q.options, ...Array(2 - q.options.length).fill("")]) : [] });
  };
  return (
    <section className={s.blocFiche} aria-labelledby="h-questions-offre">
      <h2 id="h-questions-offre">Questions aux candidats (facultatif)</h2>
      {erreur && <MessageErreurChamp id="questions-erreur">{erreur}</MessageErreurChamp>}
      {questions.map((q, i) => (
        <div key={i} className={s.pile}>
          <Champ id={`question-${i}`} libelle={`Question ${i + 1}`} value={q.libelle} maxLength={200} onChange={(e) => maj(i, { libelle: e.target.value })} />
          <Selecteur ordreFixe id={`question-genre-${i}`} libelle="Type de réponse" value={q.genre} onChange={(e) => changerGenre(i, e.target.value as GenreQuestion)}>
            <option value="texte">Réponse libre</option>
            <option value="choix">Choix unique : une seule réponse</option>
            <option value="choix_multiple">Choix multiples : plusieurs réponses possibles</option>
          </Selecteur>
          {estChoix(q.genre) && (
            <div className={s.pile} role="group" aria-label={`Réponses possibles de la question ${i + 1}`}>
              {q.options.map((o, j) => (
                <div key={j} className={s.ligneOptionQuestion}>
                  <Champ id={`question-${i}-option-${j}`} libelle={`Réponse ${j + 1}`} value={o} maxLength={80} onChange={(e) => majOption(i, j, e.target.value)} />
                  {q.options.length > 2 && <Bouton variante="discret" compact aria-label={`Retirer la réponse ${j + 1}`} onClick={() => maj(i, { options: q.options.filter((_, k) => k !== j) })}>Retirer</Bouton>}
                </div>
              ))}
              {q.options.length < MAX_OPTIONS && <div><Bouton variante="secondaire" compact icone="ajouter" onClick={() => maj(i, { options: [...q.options, ""] })}>Ajouter une réponse</Bouton></div>}
            </div>
          )}
          {!sansReponseAttendue && q.genre === "choix" && q.options.filter((o) => o.trim() !== "").length >= 2 && (
            <Selecteur id={`question-attendue-${i}`} libelle="Réponse indispensable (aide au tri)" value={q.attendue ?? ""} onChange={(e) => maj(i, { attendue: e.target.value })}>
              <option value="">Aucune</option>
              {q.options.filter((o) => o.trim() !== "").map((o) => <option key={o} value={o}>{o}</option>)}
            </Selecteur>
          )}
          <Choix checked={q.obligatoire} onChange={(e) => maj(i, { obligatoire: e.target.checked })}>Réponse obligatoire</Choix>
          <div><Bouton variante="danger" compact onClick={() => onChange(questions.filter((_, k) => k !== i))}>Retirer cette question</Bouton></div>
        </div>
      ))}
      {questions.length < MAX_QUESTIONS_OFFRE && (
        <div><Bouton variante="secondaire" compact icone="ajouter" onClick={() => onChange([...questions, { libelle: "", genre: "texte", options: [], obligatoire: false }])}>Ajouter une question</Bouton></div>
      )}
    </section>
  );
}
