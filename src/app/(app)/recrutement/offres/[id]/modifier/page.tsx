import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import CddOffre from "@/components/recrutement/CddOffre";
import FormulaireOffre from "@/components/recrutement/FormulaireOffre";
import { cddDeOffre } from "@/lib/recrutement/cdd-offre";
import { demandeDeOffre } from "@/lib/recrutement/demandes";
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
    const formulaire = <FormulaireOffre demandeId={demandeId} offre={r.offre} managers={r.managers} postes={await postesDeReference(g.ctx)} questions={await questionsDeOffre(r.offre.id)} fourchette={await lireFourchetteOffre(g.ctx, r.offre.id)} />;
    if (r.offre.typeContrat !== "CDD") return formulaire;
    // D-327 : motif légal du CDD, saisi à part du formulaire (information interne, jamais publique)
    return <>{formulaire}<CddOffre offreId={r.offre.id} cdd={await cddDeOffre(g.ctx, r.offre.id)} /></>;
  } catch {
    return pageErreurRec();
  }
}
