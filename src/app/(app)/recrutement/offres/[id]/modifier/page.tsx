import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import FormulaireOffre from "@/components/recrutement/FormulaireOffre";
import { offrePourEdition, postesDeReference } from "@/lib/recrutement/offres";
import { listerQuestions } from "@/lib/recrutement/preselection";
import { ouvrirRec, pageErreurRec } from "../../../garde";

export const metadata: Metadata = { title: "Modifier l'offre" };

export default async function PageModifierOffre({ params }: { params: Promise<{ id: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const { id } = await params;
  try {
    const r = await offrePourEdition(g.ctx, id);
    if (r.statut !== "ok" || r.offre.statut === "pourvue" || r.offre.statut === "annulee") return <AccesRefuse />;
    const q = await listerQuestions(g.ctx, id);
    return <FormulaireOffre offre={r.offre} managers={r.managers} postes={await postesDeReference(g.ctx)} questions={q.statut === "ok" ? q.questions : []} />;
  } catch {
    return pageErreurRec();
  }
}
