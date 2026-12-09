import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import OnboardingClient from "@/components/recrutement/OnboardingClient";
import DossierArriveeRh from "@/components/recrutement/DossierArriveeRh";
import { dossierRh } from "@/lib/recrutement/arrivee";
import { ficheOnboarding } from "@/lib/recrutement/onboarding";
import MaterielDossier from "@/components/recrutement/MaterielDossier";
import { materielDuDossier } from "@/lib/recrutement/cycle";
import ParrainDossier from "@/components/recrutement/ParrainDossier";
import { parrainDuDossier } from "@/lib/recrutement/parrain";
import { ouvrirRec, pageErreurRec } from "@/app/(app)/recrutement/garde";

export const metadata: Metadata = { title: "Onboarding" };

export default async function PageOnboarding({ params }: { params: Promise<{ id: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const { id } = await params;
  try {
    const r = await ficheOnboarding(g.ctx, id);
    if (r.statut !== "ok") return <AccesRefuse />;
    // D-265 : bloc « Dossier d'arrivée », RH_ADMIN seul et seulement une fois le collaborateur créé (le manager n'a aucun accès à l'onboarding, D-248)
    const dossier = g.ctx.estRh && r.fiche.collaborateur.cree ? await dossierRh(g.ctx, id) : null;
    const parrain = await parrainDuDossier(g.ctx, id).catch(() => null); // D-303 (RG-ONB-PAR-01) : RH seulement (null sinon)
    const materiel = await materielDuDossier(g.ctx, id).catch(() => null); // D-332 : RH seulement (null sinon)
    return (
      <>
        <OnboardingClient fiche={r.fiche} />
        {materiel && <MaterielDossier onboardingId={r.fiche.id} taches={materiel.taches} />}
        {parrain && <ParrainDossier onboardingId={r.fiche.id} actuel={parrain.actuel} options={parrain.options} taches={parrain.taches} />}
        {dossier && dossier.statut === "ok" && <DossierArriveeRh onboardingId={r.fiche.id} dossier={dossier.dossier} />}
      </>
    );
  } catch {
    return pageErreurRec();
  }
}
