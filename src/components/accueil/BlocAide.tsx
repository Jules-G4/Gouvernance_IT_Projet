/**
 * Bloc (3) de l'accueil copilote : « Comment puis-je t'aider ? » (D-094, D-095).
 * Chercher (rappel du raccourci « / », seulement pour qui peut chercher des personnes), poser une question (champ de l'assistant,
 * même action serveur et mêmes contrôles que /assistant) et lancer une action (liens vers des pages existantes, selon la vue active
 * relue sur le serveur). Une action n'apparaît que pour la vue qui y a droit ; chaque page recontrôle ensuite les droits.
 */
import QuestionJules from "@/app/(app)/assistant/QuestionJules";
import { LienBouton } from "@/components/ui/base";
import { actionsAide, type VueAccueil } from "@/lib/accueil-phrases";
import { COPILOTE } from "@/lib/libelles-accueil";
import st from "./accueil.module.css";

export default function BlocAide({ vue, rechercheDePersonnes, questions }: { vue: VueAccueil; rechercheDePersonnes: boolean; questions: string[] }) {
  return (
    <section aria-labelledby="titre-aide" className={st.aide}>
      <h2 id="titre-aide">{COPILOTE.regionAide}</h2>
      {rechercheDePersonnes && <p>{COPILOTE.chercher} {COPILOTE.chercherTouche} <kbd className={st.touche}>/</kbd></p>}
      <QuestionJules inline suggestions={questions} />
      <ul className={st.aideActions} aria-label={COPILOTE.actionsLibelle}>
        {actionsAide(vue).map((a) => (
          <li key={a.href}><LienBouton href={a.href} variante="secondaire">{a.libelle}</LienBouton></li>
        ))}
      </ul>
    </section>
  );
}
