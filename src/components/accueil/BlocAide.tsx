"use client";
/**
 * Grande barre « Demande à Jules » de l'accueil v2 (D-102, M-ACC-04 à 06). Elle n'est qu'une PORTE D'ENTRÉE : Entrée (ou « Envoyer ») ouvre le tiroir de Jules
 * en mode chat, la question déjà envoyée, par la même action serveur et les mêmes contrôles que le tiroir ; barre vide, le tiroir s'ouvre avec les exemples.
 * Elle ne cherche aucune personne (la recherche reste la barre fine du haut). Visible pour les 3 rôles. Point d'accroche : `useJules().ouvrir(bouton)` / `poser(texte)`.
 */
import { useState, type FormEvent } from "react";
import { useJulesSiPresent } from "@/components/jules/ContexteJules";
import { Icone } from "@/components/ui/Icone";
import { COPILOTE } from "@/lib/libelles-accueil";
import type { VueAccueil } from "@/lib/accueil-phrases";
import st from "./accueil.module.css";

export default function BlocAide({ questions }: { vue?: VueAccueil; rechercheDePersonnes?: boolean; questions: string[] }) {
  const jules = useJulesSiPresent();
  const [texte, setTexte] = useState("");
  const envoyer = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const bouton = e.currentTarget.querySelector<HTMLElement>("button[type=submit]");
    const q = texte.trim();
    setTexte("");
    jules?.ouvrir(bouton);
    if (q) void jules?.poser(q);
  };
  return (
    <section aria-labelledby="titre-aide" className={st.aide}>
      <h2 id="titre-aide" className="sr-only">{COPILOTE.regionAide}</h2>
      <form onSubmit={envoyer} className={st.barreJules}>
        <label htmlFor="question-jules" className="sr-only">{COPILOTE.questionLibelle}</label>
        <span className={st.barreIcone} aria-hidden="true"><Icone nom="question" taille={22} /></span>
        <input
          id="question-jules" type="text" maxLength={200} value={texte} onChange={(e) => setTexte(e.target.value)} autoComplete="off"
          placeholder={COPILOTE.questionIndice} aria-label={COPILOTE.questionLibelle}
        />
        <button type="submit" className={st.barreEnvoyer} aria-label={COPILOTE.envoyer} title={COPILOTE.envoyer}><Icone nom="avion" taille={20} /></button>
      </form>
      {questions[0] && <p className={st.barreExemple}>{COPILOTE.questionExemple(questions[0])}</p>}
    </section>
  );
}
