import type { Metadata } from "next";
import { contexteAssistant } from "@/lib/assistant/adaptateurs";
import { suggestionsPour } from "@/lib/assistant/fiches";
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
      <h1>Pose ta question à Jules</h1>
      <QuestionJules suggestions={suggestions} />
    </div>
  );
}
