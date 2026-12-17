import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import FormulaireOffre from "@/components/recrutement/FormulaireOffre";
import { salariesRemplacables } from "@/lib/recrutement/salaries-remplacables";
import { cddDeOffre } from "@/lib/recrutement/cdd-offre";
import { demandeDeOffre } from "@/lib/recrutement/demandes";
import { parcoursDeOffre, parcoursParContrat } from "@/lib/recrutement/parcours-offre";
import { lireCanauxOffre } from "@/lib/recrutement/canaux-offre";
import { lireCoutOffre } from "@/lib/recrutement/cout-offre";
import { lireFourchetteOffre } from "@/lib/recrutement/fourchette-offre";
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
    const cdd = r.offre.typeContrat === "CDD" ? await cddDeOffre(g.ctx, r.offre.id) : null; // D-422
    return <FormulaireOffre coutInitial={await lireCoutOffre(r.offre.id)} demandeId={demandeId} offre={r.offre} managers={r.managers} postes={await postesDeReference(g.ctx)} questions={await questionsDeOffre(r.offre.id)} fourchette={await lireFourchetteOffre(g.ctx, r.offre.id)} cdd={cdd} salaries={await salariesRemplacables(g.ctx)} canaux={await lireCanauxOffre(r.offre.id)} parcours={await parcoursDeOffre(r.offre.id)} parcoursContrats={await parcoursParContrat()} />;
  } catch {
    return pageErreurRec();
  }
}
