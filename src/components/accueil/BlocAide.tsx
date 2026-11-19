/**
 * Bloc (3) de l'accueil copilote : « Comment puis-je t'aider ? » (D-094, D-095, retours de recette du 19/11/2026).
 * Un seul élément : le champ « Demander à Jules » (même action serveur et mêmes contrôles que /assistant). Plus de boutons d'action directe
 * (doublon avec la barre latérale), plus de puces de questions, plus de rappel du raccourci « / ». Les fonctions `actionsAide`
 * et `ACTIONS_AIDE` restent dans la bibliothèque, simplement non affichées.
 */
import QuestionJules from "@/app/(app)/assistant/QuestionJules";
import { COPILOTE } from "@/lib/libelles-accueil";
import type { VueAccueil } from "@/lib/accueil-phrases";
import st from "./accueil.module.css";

export default function BlocAide({ questions }: { vue?: VueAccueil; rechercheDePersonnes?: boolean; questions: string[] }) {
  return (
    <section aria-labelledby="titre-aide" className={st.aide}>
      <h2 id="titre-aide">{COPILOTE.regionAide}</h2>
      <QuestionJules inline suggestions={questions} />
    </section>
  );
}
