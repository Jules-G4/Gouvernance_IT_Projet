/**
 * A-13 « Délégation » : 4e onglet de « Absences et congés » (D-077, RG-GTA-80 point 8).
 * Réservé au RH_ADMIN désigné EN VUE RH, pour lui-même (relu sur le serveur). Désigné dans une autre vue : message d'aide.
 * Tout autre : « Oups, cette page n'est pas pour toi. »
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { ECRAN } from "@/lib/absences/ecrans";
import { estDesigne } from "@/lib/absences/valideur";
import { ecranDelegation } from "@/lib/absences/services";
import { ouvrirAbsences, pageErreur } from "../garde";
import OngletsAbsences, { delegationVisible } from "../OngletsAbsences";
import DelegationClient from "./DelegationClient";

export const metadata: Metadata = { title: ECRAN.titreOngletDelegation };

export default async function PageDelegation() {
  const g = await ouvrirAbsences();
  if (!("ctx" in g)) return g.page;
  let r;
  try {
    r = await ecranDelegation(g.ctx);
  } catch {
    return pageErreur();
  }
  if (r.statut !== "ok") {
    if (g.ctx.moi.profil === "RH_ADMIN" && estDesigne(g.ctx.moi.id)) return <p>{ECRAN.delegationAutreVue}</p>;
    return <AccesRefuse />;
  }
  return (
    <>
      <OngletsAbsences actif="delegation" role={g.ctx.moi.profil} vue={g.ctx.vue} aValider={0} delegation={delegationVisible(g.ctx)} />
      <DelegationClient d={r} />
      <p className="texte-2">{ECRAN.delegationAstuce}</p>
    </>
  );
}
