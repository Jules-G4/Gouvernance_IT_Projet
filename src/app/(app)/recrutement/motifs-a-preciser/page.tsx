/** D-210 : précision en masse des motifs de refus. RH_ADMIN en vue RH seulement ; autre rôle ou vue : refus neutre, sans donnée. */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import MotifsAPreciserClient from "@/components/recrutement/MotifsAPreciserClient";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import { listeMotifsAPreciser } from "@/lib/recrutement/motifs-en-masse";
import { ouvrirRec, pageErreurRec } from "../garde";

export const metadata: Metadata = { title: "Motifs à préciser" };

export default async function PageMotifsAPreciser() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  if (!g.ctx.estRh) return <AccesRefuse />;
  try {
    const r = await listeMotifsAPreciser(g.ctx);
    if (r.statut !== "ok") return <AccesRefuse />;
    return (
      <>
        <OngletsRecrutement actif="motifs" rh />
        <MotifsAPreciserClient lignes={r.lignes} motifs={[...r.motifs]} />
      </>
    );
  } catch {
    return pageErreurRec();
  }
}
