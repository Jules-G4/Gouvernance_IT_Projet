/** Créer une offre : RH_ADMIN actif en vue RH seulement ; un MANAGER qui appelle directement l'adresse reçoit le refus neutre. */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import FormulaireOffre from "@/components/recrutement/FormulaireOffre";
import { managersActifs, postesDeReference } from "@/lib/recrutement/offres";
import { tracerRefus } from "@/lib/recrutement/contexte";
import { ouvrirRec, pageErreurRec } from "../../garde";

export const metadata: Metadata = { title: "Nouvelle offre" };

export default async function PageNouvelleOffre() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  if (!g.ctx.estRh) { await tracerRefus(g.ctx, "offre_page", null, null); return <AccesRefuse />; }
  try {
    return <FormulaireOffre offre={null} managers={await managersActifs(g.ctx)} postes={await postesDeReference(g.ctx)} />;
  } catch {
    return pageErreurRec();
  }
}
