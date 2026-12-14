/**
 * D-244 (M5) : « Demandes de recrutement ». Manager (vue manager) : dépose et suit SES demandes ; RH (vue RH) : les traite. Tout autre rôle ou vue
 * reçoit le refus habituel, sans donnée. La liste est calculée par le serveur (périmètre de la session).
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import DemandesClient from "@/components/recrutement/DemandesClient";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import { aDroit } from "@/lib/recrutement/filtre-candidatures";
import { listeDemandes, offresReliables } from "@/lib/recrutement/demandes";
import { ouvrirRec, pageErreurRec } from "../garde";
import { nbDemandesEnAttente } from "@/lib/recrutement/demandes";

export const metadata: Metadata = { title: "Demandes de recrutement" };

export default async function PageDemandes({ searchParams }: { searchParams: Promise<{ envoyee?: string }> }) {
  const { envoyee } = await searchParams;
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  let r;
  let reliables: Awaited<ReturnType<typeof offresReliables>> = [];
  try {
    r = await listeDemandes(g.ctx);
    reliables = await offresReliables(g.ctx); // D-252 : RH seulement
  } catch {
    return pageErreurRec();
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  const nbDem = await nbDemandesEnAttente(g.ctx).catch(() => 0); // D-253 : compteur de l'onglet « Demandes » (RH)
  return (
    <>
      <OngletsRecrutement actif="demandes" recherche={aDroit(g.ctx)} rh={g.ctx.estRh} candidats demandes={nbDem} />
      <DemandesClient rh={r.rh} demandes={r.demandes} offresReliables={reliables} envoyee={envoyee === "1"} />
    </>
  );
}
