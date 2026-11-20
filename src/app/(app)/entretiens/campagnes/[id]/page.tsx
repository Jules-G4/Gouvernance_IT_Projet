/** Suivi d'une campagne : page propre, réservée au RH_ADMIN (vue RH), droit relu côté serveur ; adresse modifiée à la main = page « refusée ». */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import SuiviCampagne from "@/components/entretiens/SuiviCampagne";
import { suiviCampagne } from "@/lib/entretiens/campagnes";
import { ouvrirRec, pageErreurRec } from "../../../recrutement/garde";

export const metadata: Metadata = { title: "Suivi de campagne" };

export default async function PageSuiviCampagne({ params }: { params: Promise<{ id: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const { id } = await params;
  try {
    const r = await suiviCampagne(g.ctx, id);
    if (r.statut !== "ok") return <AccesRefuse />;
    return <SuiviCampagne suivi={r.suivi} />;
  } catch {
    return pageErreurRec();
  }
}
