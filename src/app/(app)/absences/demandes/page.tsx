/**
 * « Demandes d'absence » : la liste que le bouton « Exporter » reprend à l'identique (RG-EXP-03, 04).
 * RH_ADMIN (vue RH) : toutes les demandes sauf brouillons, statut et durée, jamais le type. Manager : absences validées de sa ligne, « Absent(e) ».
 * Collaborateur ou vue collaborateur : page refusée ; adresse modifiée à la main = même refus. Le droit est relu côté serveur.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { ECRAN } from "@/lib/absences/ecrans";
import { listerDemandes } from "@/lib/absences/export";
import { compterAValider } from "@/lib/absences/services";
import { ouvrirAbsences, pageErreur } from "../garde";
import OngletsAbsences, { delegationVisible } from "../OngletsAbsences";
import DemandesClient from "./DemandesClient";

export const metadata: Metadata = { title: ECRAN.titreOngletDemandes };

export default async function PageDemandes() {
  const g = await ouvrirAbsences();
  if (!("ctx" in g)) return g.page;
  let r;
  let n = 0;
  try {
    r = await listerDemandes(g.ctx);
    if (r.statut === "ok") n = await compterAValider(g.ctx);
  } catch (e) {
    return pageErreur(e);
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  return (
    <>
      <OngletsAbsences actif="demandes" role={g.ctx.moi.profil} vue={g.ctx.vue} aValider={n} delegation={delegationVisible(g.ctx)} />
      <DemandesClient niveau={r.niveau} lignes={r.lignes} />
    </>
  );
}
