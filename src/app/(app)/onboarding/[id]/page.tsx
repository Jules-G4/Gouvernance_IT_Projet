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
import PropositionsTaches from "@/components/recrutement/PropositionsTaches";
import { propositionsOnboarding } from "@/lib/recrutement/parcours-onboarding";
import { ouvrirRec, pageErreurRec } from "@/app/(app)/recrutement/garde";

export const metadata: Metadata = { title: "Onboarding" };

const ONGLETS = ["checklist", "suivi", "collab", "dossier", "parrainage", "materiel"] as const;

export default async function PageOnboarding({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ onglet?: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const { id } = await params;
  const { onglet } = await searchParams;
  const ongletInitial = (ONGLETS as readonly string[]).includes(onglet ?? "") ? (onglet as (typeof ONGLETS)[number]) : undefined;
  try {
    const r = await ficheOnboarding(g.ctx, id);
    if (r.statut !== "ok") return <AccesRefuse />;
    // D-265 : bloc « Dossier d'arrivée », RH_ADMIN seul et seulement une fois le collaborateur créé (le manager n'a aucun accès à l'onboarding, D-248)
    const dossier = g.ctx.estRh && r.fiche.collaborateur.cree ? await dossierRh(g.ctx, id) : null;
    const parrain = await parrainDuDossier(g.ctx, id).catch(() => null); // D-303 (RG-ONB-PAR-01) : RH seulement (null sinon)
    const materiel = await materielDuDossier(g.ctx, id).catch(() => null); // D-332 : RH seulement (null sinon)
    const props = await propositionsOnboarding(g.ctx, id).catch(() => null); // D-683 : RH seulement (null sinon)
    return (
      <OnboardingClient
        propositions={props ? <PropositionsTaches onboardingId={r.fiche.id} vue={props} /> : undefined}
        fiche={r.fiche} ongletInitial={ongletInitial}
        dossier={dossier && dossier.statut === "ok" ? <DossierArriveeRh onboardingId={r.fiche.id} dossier={dossier.dossier} arrivee={r.fiche.arrivee} /> : undefined}
        parrainage={parrain ? <ParrainDossier onboardingId={r.fiche.id} actuel={parrain.actuel} options={parrain.options} taches={parrain.taches} /> : undefined}
        materiel={materiel ? <MaterielDossier onboardingId={r.fiche.id} taches={materiel.taches} /> : undefined}
      />
    );
  } catch {
    return pageErreurRec();
  }
}
