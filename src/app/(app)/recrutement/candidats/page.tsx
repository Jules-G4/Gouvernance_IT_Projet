/**
 * D-237 (M4, R39) : recherche transversale de candidats, toutes offres confondues (nom, prénom, compétence). Le périmètre est calculé par le
 * serveur ; RH en vue RH, ou manager en vue manager (D-240 : seulement les candidatures de ses offres) ; tout autre rôle ou vue reçoit le refus habituel. Les mots ne passent jamais par l'adresse (RG-FIL-12).
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import CandidatsClient from "@/components/recrutement/CandidatsClient";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import { aDroit } from "@/lib/recrutement/filtre-candidatures";
import { ouvrirRec } from "../garde";

export const metadata: Metadata = { title: "Candidats" };

export default async function PageCandidats() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  if (!aDroit(g.ctx)) return <AccesRefuse />;
  return (
    <>
      <OngletsRecrutement actif="candidats" rh={g.ctx.estRh} candidats />
      <CandidatsClient />
    </>
  );
}
