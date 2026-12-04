/**
 * D-237 (M4, R39) : recherche transversale de candidats, toutes offres confondues (nom, prénom, compétence). Le périmètre est calculé par le
 * serveur ; RH en vue RH seulement, tout autre rôle ou vue reçoit le refus habituel (l'accès du manager à ses offres reste à décider). Les mots ne passent jamais par l'adresse (RG-FIL-12).
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import CandidatsClient from "@/components/recrutement/CandidatsClient";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import { ouvrirRec } from "../garde";

export const metadata: Metadata = { title: "Candidats" };

export default async function PageCandidats() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  if (!g.ctx.estRh) return <AccesRefuse />;
  return (
    <>
      <OngletsRecrutement actif="candidats" rh />
      <CandidatsClient />
    </>
  );
}
