/** Créer le collaborateur : RH_ADMIN actif en vue RH seulement (revérifié en base) ; sinon refus neutre, sans aucune donnée du candidat. */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import CreationCollaborateurClient from "@/components/recrutement/CreationCollaborateurClient";
import { formulaireCreation } from "@/lib/recrutement/onboarding";
import { ouvrirRec, pageErreurRec } from "@/app/(app)/recrutement/garde";

export const metadata: Metadata = { title: "Créer le collaborateur" };

export default async function PageCreation({ params }: { params: Promise<{ id: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const { id } = await params;
  try {
    const r = await formulaireCreation(g.ctx, id);
    return r.statut === "ok" ? <CreationCollaborateurClient f={r.formulaire} /> : <AccesRefuse />;
  } catch {
    return pageErreurRec();
  }
}
