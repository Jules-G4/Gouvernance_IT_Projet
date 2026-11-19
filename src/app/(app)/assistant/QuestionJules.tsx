"use client";
/** Zone de saisie de l'assistant (D-084) sur les composants communs. Le texte part seul : rien d'autre n'est envoyé. */
import Link from "next/link";
import { useState } from "react";
import { Banniere, Bouton, Carte, Champ } from "@/components/ui/base";
import s from "./assistant.module.css";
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
    <form onSubmit={envoyer} className={s.formulaire}>
      <Carte>
        <div className={s.pile}>
          <Champ id="question-jules" type="text" libelle="Ta question" maxLength={200} value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Par exemple : Combien de jours de congés me reste-t-il ?" autoComplete="off" />
          <div><Bouton type="submit">Demander</Bouton></div>
        </div>
      </Carte>
      <div aria-live="polite" className={s.pile}>
        {etat.t === "attente" && <p>Je cherche…</p>}
        {etat.t === "session" && <Banniere statut="attention"><p>Ta session a expiré. <Link href="/connexion">Te reconnecter</Link></p></Banniere>}
        {etat.t === "erreur" && <Banniere statut="erreur"><p>Je n&apos;ai pas pu répondre. Réessaie dans un instant.</p></Banniere>}
        {etat.t === "ok" && (
          <Carte>
            <div className={s.pile}>
              <p>{etat.r.texte}</p>
              {etat.r.lignes.length > 0 && <ul className={s.liste}>{etat.r.lignes.map((l, i) => <li key={i}>{l}</li>)}</ul>}
              {etat.r.lien && <p><Link href={etat.r.lien.href}>{etat.r.lien.libelle}</Link></p>}
            </div>
          </Carte>
        )}
      </div>
    </form>
  );
}
