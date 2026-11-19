"use client";
/** Zone de saisie simple de l'assistant (D-084), sans soin graphique. Le texte part seul : rien d'autre n'est envoyé. */
import Link from "next/link";
import { useState } from "react";
import { poserQuestionAction } from "./actions";
import type { ReponseAssistant } from "@/lib/assistant/types";

type Etat = { t: "repos" } | { t: "attente" } | { t: "ok"; r: ReponseAssistant } | { t: "session" } | { t: "erreur" };

export default function QuestionJules() {
  const [texte, setTexte] = useState("");
  const [etat, setEtat] = useState<Etat>({ t: "repos" });
  const envoyer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!texte.trim()) return;
    setEtat({ t: "attente" });
    try {
      const r = await poserQuestionAction(texte);
      if ("texte" in r) setEtat({ t: "ok", r });
      else setEtat({ t: r.statut === "session" ? "session" : "erreur" });
    } catch {
      setEtat({ t: "erreur" });
    }
  };
  return (
    <form onSubmit={envoyer}>
      <label htmlFor="question-jules">Ta question</label>
      <input id="question-jules" type="text" maxLength={200} value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Par exemple : Combien de jours de congés me reste-t-il ?" autoComplete="off" />
      <button type="submit">Demander</button>
      <div aria-live="polite">
        {etat.t === "attente" && <p>Je cherche…</p>}
        {etat.t === "session" && <p>Ta session a expiré. <Link href="/connexion">Te reconnecter</Link></p>}
        {etat.t === "erreur" && <p>Je n'ai pas pu répondre. Réessaie dans un instant.</p>}
        {etat.t === "ok" && (
          <div>
            <p>{etat.r.texte}</p>
            {etat.r.lignes.length > 0 && <ul>{etat.r.lignes.map((l, i) => <li key={i}>{l}</li>)}</ul>}
            {etat.r.lien && <p><Link href={etat.r.lien.href}>{etat.r.lien.libelle}</Link></p>}
          </div>
        )}
      </div>
    </form>
  );
}
