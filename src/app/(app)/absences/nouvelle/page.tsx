/**
 * A-02 « Poser un congé » (pour soi). Tout ce que l'écran affiche vient du serveur : types autorisés par le contrat (RG-GTA-60),
 * soldes, absences déjà posées (aperçu du chevauchement), valideur. L'écran ne contient aucun champ pour le demandeur, la durée,
 * le valideur ni le statut (PA-04).
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { ECRAN } from "@/lib/absences/ecrans";
import { preparerPose } from "@/lib/absences/services";
import { ouvrirAbsences, pageErreur } from "../garde";
import { BoutonVueCollaborateur } from "@/components/tableau-de-bord/Interactifs";
import FormulairePose from "./FormulairePose";

export const metadata: Metadata = { title: ECRAN.titreOngletPose };

export default async function PagePose({ searchParams }: { searchParams: Promise<{ brouillon?: string }> }) {
  const g = await ouvrirAbsences();
  if (!("ctx" in g)) return g.page;
  const { brouillon } = await searchParams;
  let d;
  try {
    d = await preparerPose(g.ctx, brouillon);
  } catch {
    return pageErreur();
  }
  if (d.statut !== "ok") {
    // RH ou manager hors vue collaborateur : le serveur a refusé ; message d'orientation (RG-GTA-65 point 6)
    if (g.ctx.moi.profil !== "COLLABORATEUR" && g.ctx.vue !== "collaborateur") {
      return <div><p>{ECRAN.poserEnVueCollaborateur}</p><BoutonVueCollaborateur /></div>;
    }
    return <AccesRefuse />;
  }
  return <FormulairePose donnees={d} />;
}
