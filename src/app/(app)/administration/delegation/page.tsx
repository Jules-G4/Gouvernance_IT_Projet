/** A-13 « Délégation (absences) » : réservé au RH_ADMIN désigné (table fixe), pour lui-même. Tout autre : « Oups, cette page n'est pas pour toi. » */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { ECRAN } from "@/lib/absences/ecrans";
import { ecranDelegation } from "@/lib/absences/services";
import { ouvrirAbsences, pageErreur } from "../../absences/garde";
import DelegationClient from "./DelegationClient";

export const metadata: Metadata = { title: ECRAN.titreOngletDelegation };

export default async function PageDelegation() {
  const g = await ouvrirAbsences();
  if (!("ctx" in g)) return g.page;
  let r;
  try {
    r = await ecranDelegation(g.ctx);
  } catch (e) {
    return pageErreur(e);
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  return <DelegationClient d={r} />;
}
