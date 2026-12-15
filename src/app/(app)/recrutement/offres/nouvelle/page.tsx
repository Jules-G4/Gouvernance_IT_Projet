/** Créer une offre : RH_ADMIN actif en vue RH seulement ; un MANAGER qui appelle directement l'adresse reçoit le refus neutre. */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import FormulaireOffre from "@/components/recrutement/FormulaireOffre";
import { managersActifs, postesDeReference } from "@/lib/recrutement/offres";
import { parcoursParContrat } from "@/lib/recrutement/parcours-offre";
import { posteLibere } from "@/lib/recrutement/cycle";
import { tracerRefus } from "@/lib/recrutement/contexte";
import { ouvrirRec, pageErreurRec } from "../../garde";

export const metadata: Metadata = { title: "Nouvelle offre" };

export default async function PageNouvelleOffre({ searchParams }: { searchParams: Promise<{ poste_libere?: string; poste?: string }> }) {
  const { poste_libere: libere, poste } = await searchParams; // D-402 : identifiant relu côté serveur, RH seulement
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  if (!g.ctx.estRh) { await tracerRefus(g.ctx, "offre_page", null, null); return <AccesRefuse />; }
  try {
    const postes = await postesDeReference(g.ctx);
    // D-472 (Jules, formulaire prérempli) : `poste` n'est retenu que s'il figure dans la liste des postes de référence ; il reprend le préremplissage du poste qui se libère (rien n'est enregistré)
    const depuisJules = !libere && poste && postes.includes(poste) ? { intitule: poste, codeService: null, typeContrat: null, niveau: null, idManager: null } : null;
    return <FormulaireOffre offre={null} posteLibere={libere ? await posteLibere(g.ctx, libere) : depuisJules} managers={await managersActifs(g.ctx)} postes={postes} parcoursContrats={await parcoursParContrat().catch(() => ({}))} />;
  } catch {
    return pageErreurRec();
  }
}
