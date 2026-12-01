/**
 * A-02 « Faire une demande d'absence » (pour soi). Tout ce que l'écran affiche vient du serveur : types autorisés par le contrat (RG-GTA-60),
 * soldes, absences déjà posées (aperçu du chevauchement), valideur. L'écran ne contient aucun champ pour le demandeur, la durée,
 * le valideur ni le statut (PA-04).
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { ECRAN } from "@/lib/absences/ecrans";
import { datesPrereremplies } from "@/lib/absences/prefill";
import { preparerPose } from "@/lib/absences/services";
import { ouvrirAbsences, pageErreur } from "../garde";
import FormulairePose from "./FormulairePose";

export const metadata: Metadata = { title: ECRAN.titreOngletPose };

export default async function PagePose({ searchParams }: { searchParams: Promise<{ brouillon?: string; debut?: string; fin?: string }> }) {
  const g = await ouvrirAbsences();
  if (!("ctx" in g)) return g.page;
  const { brouillon, debut, fin } = await searchParams;
  let d;
  try {
    d = await preparerPose(g.ctx, brouillon);
  } catch (e) {
    return pageErreur(e);
  }
  if (d.statut !== "ok") {
    // RH ou manager hors vue collaborateur : le serveur a refusé ; message d'orientation (RG-GTA-65 point 6)
    if (g.ctx.moi.profil !== "COLLABORATEUR" && g.ctx.vue !== "collaborateur") {
      return <p>{ECRAN.poserEnVueCollaborateur}</p>;
    }
    return <AccesRefuse />;
  }
  // Dates venues du calendrier de « Mes absences » : simples valeurs de départ, contrôlées par le serveur à l'envoi ; un brouillon prime
  return <FormulairePose donnees={d} datesInitiales={d.brouillon ? undefined : datesPrereremplies(debut, fin) ?? undefined} />;
}
