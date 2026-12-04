/** D-219 : « Gérer les refus » d'une offre : filtrer (avec / sans motif), cocher, appliquer un motif en masse. RH gérant l'offre seulement ; sinon refus neutre. */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import GererRefusClient from "@/components/recrutement/GererRefusClient";
import { refusDeLOffre } from "@/lib/recrutement/motifs-en-masse";
import { ouvrirRec, pageErreurRec } from "../../../garde";

export const metadata: Metadata = { title: "Refus à préciser" };

export default async function PageRefus({ params }: { params: Promise<{ id: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const { id } = await params;
  try {
    const r = await refusDeLOffre(g.ctx, id);
    if (r.statut !== "ok") return <AccesRefuse />;
    return <GererRefusClient offre={r.offre} lignes={r.lignes} motifs={[...r.motifs]} />;
  } catch {
    return pageErreurRec();
  }
}
