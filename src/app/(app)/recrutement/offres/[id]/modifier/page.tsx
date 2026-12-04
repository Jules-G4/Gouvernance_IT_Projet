import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import FormulaireOffre from "@/components/recrutement/FormulaireOffre";
import { demandeDeOffre } from "@/lib/recrutement/demandes";
import { offrePourEdition, postesDeReference } from "@/lib/recrutement/offres";
import { questionsDeOffre } from "@/lib/recrutement/questions-offre-serveur";
import { ouvrirRec, pageErreurRec } from "../../../garde";

export const metadata: Metadata = { title: "Modifier l'offre" };

export default async function PageModifierOffre({ params }: { params: Promise<{ id: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const { id } = await params;
  try {
    const r = await offrePourEdition(g.ctx, id);
    if (r.statut !== "ok" || r.offre.statut === "pourvue" || r.offre.statut === "annulee") return <AccesRefuse />;
    const demandeId = await demandeDeOffre(g.ctx, r.offre.id).catch(() => null); // D-251
    return <FormulaireOffre demandeId={demandeId} offre={r.offre} managers={r.managers} postes={await postesDeReference(g.ctx)} questions={await questionsDeOffre(r.offre.id)} />;
  } catch {
    return pageErreurRec();
  }
}
