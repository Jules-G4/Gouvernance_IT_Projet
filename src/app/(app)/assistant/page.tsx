import type { Metadata } from "next";
import { contexteAssistant } from "@/lib/assistant/adaptateurs";
import { suggestionsPour } from "@/lib/assistant/fiches";
import { JulesHero } from "@/components/jules/Jules";
import { ALT_JULES } from "@/lib/libelles";
import QuestionJules from "./QuestionJules";
import s from "./assistant.module.css";

export const metadata: Metadata = { title: "Poser une question à Jules" };

/**
 * Page de Jules : saisie + liste de ce que Jules sait faire pour TA personne (rôle et vue relus côté serveur).
 * Les questions du scénario de démonstration de 90 secondes viennent en premier. Aucune lecture de donnée pour afficher cette liste.
 */
export default async function PageAssistant() {
  const c = await contexteAssistant();
  const suggestions = c.etat === "actif" ? suggestionsPour(c.ctx.moi.profil, c.ctx.vue) : [];
  return (
    <div className={s.page}>
      {/* D-094 : un Jules visible avec sa bulle d'accueil (le titre de la page reste le h1) */}
      <JulesHero titre="Pose ta question à Jules" texte="Salut ! Je suis Jules. Dis-moi ce que tu cherches : ma réponse s'affiche juste en dessous." pose="presente" alt={ALT_JULES.presente} />
      <QuestionJules suggestions={suggestions} />
    </div>
  );
}
