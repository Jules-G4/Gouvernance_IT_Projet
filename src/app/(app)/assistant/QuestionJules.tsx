"use client";
/** Zone de saisie de l'assistant (D-084) sur les composants communs. Le texte part seul : rien d'autre n'est envoyé. */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Banniere, Bouton, Carte, Champ } from "@/components/ui/base";
import s from "./assistant.module.css";
import { poserQuestionAction } from "./actions";
import { COPILOTE } from "@/lib/libelles-accueil";
import type { ReponseAssistant } from "@/lib/assistant/types";

type Etat = { t: "repos" } | { t: "attente" } | { t: "ok"; r: ReponseAssistant } | { t: "session" } | { t: "erreur" };

/**
 * `inline` : version de l'accueil copilote (D-094, D-095). Même action serveur, mêmes contrôles : seule la présentation change
 * (pas de grande carte, 3 puces au plus, lien vers la page des questions possibles). La réponse s'affiche sur place avec son lien.
 */
export default function QuestionJules({ suggestions = [], inline = false }: { suggestions?: string[]; inline?: boolean }) {
  const [texte, setTexte] = useState("");
  const [etat, setEtat] = useState<Etat>({ t: "repos" });
  const zoneReponse = useRef<HTMLDivElement>(null);
  // ANO-CF-06 : la réponse est affichée au-dessus des suggestions ; on y amène la vue et le focus (lecteurs d'écran) dès qu'elle arrive
  useEffect(() => {
    if (etat.t === "ok" || etat.t === "erreur" || etat.t === "session") zoneReponse.current?.focus();
  }, [etat]);
  const poser = async (question: string) => {
    if (!question.trim()) return;
    setEtat({ t: "attente" });
    try {
      const r = await poserQuestionAction(question);
      if ("texte" in r) setEtat({ t: "ok", r });
      else setEtat({ t: r.statut === "session" ? "session" : "erreur" });
    } catch {
      setEtat({ t: "erreur" });
    }
  };
  const envoyer = (e: React.FormEvent) => { e.preventDefault(); void poser(texte); };
  return (
    <form onSubmit={envoyer} className={s.formulaire}>
      {inline ? (
        <div className={s.pile}>
          <Champ
            id="question-jules" type="text" libelle={COPILOTE.questionLibelle} maxLength={200} value={texte} onChange={(e) => setTexte(e.target.value)}
            placeholder={COPILOTE.questionExemple(suggestions[0] ?? "Combien de jours de congés me reste-t-il ?")} autoComplete="off"
          />
          <div><Bouton type="submit">Demander</Bouton></div>
        </div>
      ) : (
        <Carte>
          <div className={s.pile}>
            <Champ id="question-jules" type="text" libelle="Ta question" maxLength={200} value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Par exemple : Combien de jours de congés me reste-t-il ?" autoComplete="off" />
            <div><Bouton type="submit">Demander</Bouton></div>
          </div>
        </Carte>
      )}
      <div ref={zoneReponse} tabIndex={-1} aria-live="polite" className={s.pile}>
        {etat.t === "attente" && <p>Je cherche…</p>}
        {etat.t === "session" && <Banniere statut="attention"><p>Ta session a expiré. <Link href="/connexion">Te reconnecter</Link></p></Banniere>}
        {etat.t === "erreur" && <Banniere statut="erreur"><p>Je n&apos;ai pas pu répondre. Réessaie dans un instant.</p></Banniere>}
        {etat.t === "ok" && (
          <Carte>
            <div className={s.pile}>
              <p>{etat.r.texte}</p>
              {etat.r.lignes.length > 0 && <ul className={s.liste}>{etat.r.lignes.map((l, i) => <li key={i}>{l}</li>)}</ul>}
              {etat.r.lien && <p><Link href={etat.r.lien.href} className="lien-autonome">{etat.r.lien.libelle}</Link></p>}
            </div>
          </Carte>
        )}
      </div>
      {inline && suggestions.length > 0 && (
        <ul className={s.suggestions} aria-label={COPILOTE.questionsPossibles}>
          {suggestions.slice(0, 3).map((q) => (
            <li key={q}><Bouton variante="secondaire" compact onClick={() => { setTexte(q); void poser(q); }}>{q}</Bouton></li>
          ))}
        </ul>
      )}
      {inline && <p><Link href="/assistant" className="lien-autonome">{COPILOTE.toutesQuestions}</Link></p>}
      {!inline && suggestions.length > 0 && (
        <section aria-labelledby="jules-sait-faire" className={s.pile}>
          <h2 id="jules-sait-faire">Ce que Jules sait faire pour toi</h2>
          <ul className={s.suggestions}>
            {suggestions.map((q) => (
              <li key={q}><Bouton variante="secondaire" compact onClick={() => { setTexte(q); void poser(q); }}>{q}</Bouton></li>
            ))}
          </ul>
        </section>
      )}
    </form>
  );
}
