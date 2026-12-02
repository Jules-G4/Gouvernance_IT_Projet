/** D-200 : modèles de grille d'entretien. RH_ADMIN en vue RH seulement ; tout autre rôle ou vue reçoit le refus neutre, sans donnée. */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import ModelesGrilleClient from "@/components/recrutement/ModelesGrilleClient";
import { tracerRefus } from "@/lib/recrutement/contexte";
import { chargerModeles } from "@/lib/recrutement/modeles-grille";
import { ouvrirRec, pageErreurRec } from "../garde";

export const metadata: Metadata = { title: "Modèles de grille" };

export default async function PageModelesGrille() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  if (!g.ctx.estRh) { await tracerRefus(g.ctx, "modele_grille_page", null, null); return <AccesRefuse />; }
  try {
    return <ModelesGrilleClient modeles={await chargerModeles()} />;
  } catch {
    return pageErreurRec();
  }
}
