import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import OnboardingClient from "@/components/recrutement/OnboardingClient";
import { ficheOnboarding } from "@/lib/recrutement/onboarding";
import { ouvrirRec, pageErreurRec } from "../../garde";

export const metadata: Metadata = { title: "Onboarding" };

export default async function PageOnboarding({ params }: { params: Promise<{ id: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const { id } = await params;
  try {
    const r = await ficheOnboarding(g.ctx, id);
    return r.statut === "ok" ? <OnboardingClient fiche={r.fiche} /> : <AccesRefuse />;
  } catch {
    return pageErreurRec();
  }
}
