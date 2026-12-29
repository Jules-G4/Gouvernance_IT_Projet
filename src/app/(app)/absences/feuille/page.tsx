/**
 * « Ma feuille de temps » (RG-GTA-208 à 213) : la feuille de la personne connectée, jamais celle d'une autre (le navigateur n'envoie que la semaine).
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AccesRefuse from "@/components/pages/AccesRefuse";
import FeuilleClient from "@/components/temps-travail/FeuilleClient";
import { JulesState } from "@/components/jules/Jules";
import { contexteFeuille } from "@/lib/temps-travail/adaptateurs";
import { lireMaFeuille } from "@/lib/temps-travail/feuille-services";
import { FT } from "@/lib/libelles-temps-travail";
import { ALT_JULES, ERREUR } from "@/lib/libelles";

export const metadata: Metadata = { title: FT.titre };

export default async function PageFeuille({ searchParams }: { searchParams: Promise<{ semaine?: string }> }) {
  const { semaine } = await searchParams;
  const c = await contexteFeuille();
  if (c.etat === "anonyme") redirect("/connexion");
  if (c.etat === "inactif") redirect("/deconnexion?motif=inactif");
  if (c.etat === "erreur") return <JulesState etat="erreur" titre={ERREUR.titre} texte={FT.erreur} alt={ALT_JULES.oups} niveauTitre={1} />;
  let v;
  try {
    v = await lireMaFeuille(c.ctx, semaine);
  } catch {
    return <JulesState etat="erreur" titre={ERREUR.titre} texte={FT.erreur} alt={ALT_JULES.oups} niveauTitre={1} />;
  }
  if ("statut" in v && v.statut === "refuse") return <AccesRefuse />;
  return <FeuilleClient v={v as Exclude<typeof v, { statut: "refuse" }>} />;
}
