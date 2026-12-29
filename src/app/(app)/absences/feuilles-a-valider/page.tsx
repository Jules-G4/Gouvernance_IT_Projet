/**
 * « Feuilles de temps à valider » (RG-GTA-212) : manager direct en vue manager, ou RH_ADMIN en vue RH pour les personnes sans manager. Autre profil : refus habituel.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import FeuillesAValiderClient from "@/components/temps-travail/FeuillesAValiderClient";
import { JulesState } from "@/components/jules/Jules";
import { compterAValider } from "@/lib/absences/services";
import { contexteFeuille } from "@/lib/temps-travail/adaptateurs";
import { feuillesAValider } from "@/lib/temps-travail/feuille-services";
import { FT } from "@/lib/libelles-temps-travail";
import { ALT_JULES, ERREUR } from "@/lib/libelles";
import { ouvrirAbsences } from "../garde";
import OngletsAbsences, { delegationVisible } from "../OngletsAbsences";

export const metadata: Metadata = { title: FT.titreAValider };

export default async function PageFeuillesAValider() {
  const g = await ouvrirAbsences();
  if (!("ctx" in g)) return g.page;
  const c = await contexteFeuille();
  if (c.etat !== "actif") return <AccesRefuse />;
  let r;
  let n = 0;
  try {
    r = await feuillesAValider(c.ctx);
    if (r.statut === "ok") n = await compterAValider(g.ctx);
  } catch {
    return <JulesState etat="erreur" titre={ERREUR.titre} texte={FT.erreur} alt={ALT_JULES.oups} niveauTitre={1} />;
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  return (
    <>
      <OngletsAbsences actif="feuilles" role={g.ctx.moi.profil} vue={g.ctx.vue} aValider={n} delegation={delegationVisible(g.ctx)} />
      <FeuillesAValiderClient feuilles={r.feuilles} />
    </>
  );
}
