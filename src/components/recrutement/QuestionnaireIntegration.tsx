"use client";
/** D-291 (RG-REC-124) : formulaire du questionnaire d'intégration (5 phrases, échelle d'accord en 4 points, commentaire facultatif). */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionRepondreQuestionnaire } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton, Carte, Choix, GroupeChoix, ZoneTexte } from "@/components/ui/base";
import { ECHELLE_INTEGRATION, MAX_COMMENTAIRE_INTEGRATION, QUESTIONS_INTEGRATION } from "@/lib/recrutement/suivi-integration-regles";

export default function QuestionnaireIntegration() {
  const routeur = useRouter();
  const [reponses, setReponses] = useState<(number | null)[]>(QUESTIONS_INTEGRATION.map(() => null));
  const [commentaire, setCommentaire] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const complet = reponses.every((r) => r !== null);

  async function envoyer() {
    if (!complet) { setErreur("Choisis une réponse pour chacune des 5 phrases."); return; }
    setOccupe(true); setErreur(null);
    try {
      const r = await actionRepondreQuestionnaire(reponses as number[], commentaire);
      if ("statut" in r && r.statut === "ok") { routeur.refresh(); return; }
      setErreur("message" in r && typeof r.message === "string" ? r.message : "Oups, tes réponses n'ont pas été envoyées. Réessaie.");
    } catch { setErreur("Oups, tes réponses n'ont pas été envoyées. Vérifie ta connexion, puis réessaie."); }
    setOccupe(false);
  }

  return (
    <Carte>
      <form onSubmit={(e) => { e.preventDefault(); envoyer(); }} style={{ display: "flex", flexDirection: "column", gap: "var(--jules-esp-4)" }}>
        {erreur && <Banniere statut="erreur" role="alert"><p>{erreur}</p></Banniere>}
        {QUESTIONS_INTEGRATION.map((q, i) => (
          <GroupeChoix key={i} legende={`${i + 1}. ${q}`}>
            {([1, 2, 3, 4] as const).map((v) => (
              <Choix key={v} type="radio" name={`q${i}`} checked={reponses[i] === v} onChange={() => setReponses((l) => l.map((x, k) => (k === i ? v : x)))}>{ECHELLE_INTEGRATION[v]}</Choix>
            ))}
          </GroupeChoix>
        ))}
        <ZoneTexte id="integration-commentaire" libelle="Un mot de plus ? (facultatif)" value={commentaire} maxLength={MAX_COMMENTAIRE_INTEGRATION} onChange={(e) => setCommentaire(e.target.value)} aide={`${commentaire.length} / 1 000 caractères. Lu par le service RH seulement.`} />
        <div><Bouton type="submit" enCours={occupe}>Envoyer mes réponses</Bouton></div>
        <p className="legende">Tu ne réponds qu&apos;une fois. Tes réponses ne servent pas à t&apos;évaluer et ne sont pas transmises à ton manager.</p>
      </form>
    </Carte>
  );
}
