/**
 * Onglet « Régularisations » (RG-GTA-186) : RH_ADMIN en vue RH seulement (relu sur le serveur) ; tout autre reçoit le refus habituel.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { ECRAN } from "@/lib/absences/ecrans";
import { compterAValider, donneesRegularisationsRh } from "@/lib/absences/services";
import { ouvrirAbsences, pageErreur } from "../garde";
import OngletsAbsences, { delegationVisible } from "../OngletsAbsences";
import RegularisationsClient from "./RegularisationsClient";

export const metadata: Metadata = { title: ECRAN.ongletRegularisations };

export default async function PageRegularisations() {
  const g = await ouvrirAbsences();
  if (!("ctx" in g)) return g.page;
  let r;
  let n = 0;
  try {
    r = await donneesRegularisationsRh(g.ctx);
    if (r.statut === "ok") n = await compterAValider(g.ctx);
  } catch (e) {
    return pageErreur(e);
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  return (
    <>
      <OngletsAbsences actif="regularisations" role={g.ctx.moi.profil} vue={g.ctx.vue} aValider={n} delegation={delegationVisible(g.ctx)} />
      <RegularisationsClient d={r} />
    </>
  );
}
