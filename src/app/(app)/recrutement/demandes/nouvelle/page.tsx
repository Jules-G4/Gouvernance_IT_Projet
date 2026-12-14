/**
 * D-428 : page « Faire une demande de recrutement » (manager, vue manager). Contient seulement le formulaire de création ; le tableau des demandes reste sur /recrutement/demandes.
 * Tout autre rôle ou vue reçoit le refus habituel. La liste des salariés remplaçables (équipe du manager) est calculée par le serveur.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import DemandeFormulaire from "@/components/recrutement/DemandeFormulaire";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import { aDroit } from "@/lib/recrutement/filtre-candidatures";
import { salariesRemplacables } from "@/lib/recrutement/salaries-remplacables";
import { ouvrirRec, pageErreurRec } from "../../garde";

export const metadata: Metadata = { title: "Faire une demande de recrutement" };

export default async function PageNouvelleDemande() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  if (g.ctx.estRh || g.ctx.moi.profil !== "MANAGER" || g.ctx.vue !== "manager") return <AccesRefuse />;
  let salaries;
  try { salaries = await salariesRemplacables(g.ctx); } catch { return pageErreurRec(); }
  return (
    <>
      <OngletsRecrutement actif="demandes" recherche={aDroit(g.ctx)} rh={false} candidats />
      <DemandeFormulaire salaries={salaries} />
    </>
  );
}
