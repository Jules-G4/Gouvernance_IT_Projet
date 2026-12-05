/**
 * D-291 (RG-REC-124) : « Mon questionnaire d'intégration » : la personne recrutée par le module répond, une seule fois, à partir de J+30.
 * L'onboarding est retrouvé par l'identifiant de la session (jamais par l'adresse) ; personne d'autre ne voit cette page remplie.
 */
import type { Metadata } from "next";
import { EnTetePage, EtatVide } from "@/components/ui/base";
import { dateFr } from "@/lib/recrutement/regles";
import { dateHeure } from "@/lib/format";
import { monQuestionnaire } from "@/lib/recrutement/suivi-integration";
import QuestionnaireIntegration from "@/components/recrutement/QuestionnaireIntegration";
import { ouvrirRec, pageErreurRec } from "../recrutement/garde";

export const metadata: Metadata = { title: "Mon questionnaire d'intégration" };

export default async function PageIntegration() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  let q;
  try { q = await monQuestionnaire(g.ctx); } catch { return pageErreurRec(); }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--jules-esp-4)", maxWidth: 760 }}>
      <EnTetePage titre="Mon questionnaire d'intégration" sousTitre="5 phrases, 2 minutes : dis-nous comment se passe ton arrivée." />
      {q.statut === "aucun" && <EtatVide titre="Aucun questionnaire pour toi">Ce questionnaire est proposé aux personnes recrutées dans Jules, 30 jours après leur arrivée.</EtatVide>}
      {q.statut === "a_venir" && <EtatVide titre="Bientôt">Ton questionnaire s&apos;ouvrira le {dateFr(q.ouverture)}, 30 jours après ton arrivée.</EtatVide>}
      {q.statut === "repondu" && <EtatVide icone="coche" titre="Merci pour tes réponses !">Tu as répondu le {dateHeure(q.le)}. Le service RH en tient compte pour améliorer l&apos;accueil.</EtatVide>}
      {q.statut === "ouvert" && <QuestionnaireIntegration />}
    </div>
  );
}
