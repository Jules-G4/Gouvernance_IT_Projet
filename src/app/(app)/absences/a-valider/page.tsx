/**
 * A-07 « Demandes à valider » (« à traiter » pour un RH_ADMIN). Liste calculée par le serveur : demandes dont la personne est le valideur
 * ou le délégataire, jamais les siennes, jamais une Maladie pour un manager. Un COLLABORATEUR reçoit « Oups, cette page n'est pas pour toi. ».
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { ECRAN } from "@/lib/absences/ecrans";
import { demandesAValider } from "@/lib/absences/services";
import { ouvrirAbsences, pageErreur } from "../garde";
import OngletsAbsences, { delegationVisible } from "../OngletsAbsences";
import AValiderClient from "./AValiderClient";

export const metadata: Metadata = { title: ECRAN.titreOngletAValider };

export default async function PageAValider() {
  const g = await ouvrirAbsences();
  if (!("ctx" in g)) return g.page;
  let r;
  try {
    r = await demandesAValider(g.ctx);
  } catch (e) {
    return pageErreur(e);
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  return (
    <>
      <OngletsAbsences actif="valider" role={g.ctx.moi.profil} vue={g.ctx.vue} aValider={r.cartes.length} delegation={delegationVisible(g.ctx)} />
      <AValiderClient cartes={r.cartes} remplacements={r.remplacements} repli={r.repli} rh={g.ctx.moi.profil === "RH_ADMIN"} />
    </>
  );
}
