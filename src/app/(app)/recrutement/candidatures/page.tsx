/**
 * FIL-02 : onglet « Candidatures » de Recrutement (RG-FIL-08). RH_ADMIN en vue RH : toutes les candidatures ; MANAGER en vue manager : celles de ses
 * offres seulement ; tout autre profil ou vue : la même page « Oups, cette page n'est pas pour toi. », sans donnée. Le périmètre est calculé par le
 * serveur ; l'adresse ne porte que des codes (offre, étape, source, dates, tri), jamais un mot.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import CandidaturesClient from "@/components/recrutement/CandidaturesClient";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import { depuisParametres } from "@/lib/recrutement/filtre-codes";
import { rechercherCandidatures } from "@/lib/recrutement/filtre-candidatures";
import { ouvrirRec, pageErreurRec } from "../garde";

export const metadata: Metadata = { title: "Candidatures" };

export default async function PageCandidatures({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const demande = depuisParametres(await searchParams);
  let r;
  try {
    r = await rechercherCandidatures(g.ctx, demande);
  } catch {
    return pageErreurRec();
  }
  if (r.statut === "refuse") return <AccesRefuse />;
  return (
    <>
      <OngletsRecrutement actif="candidatures" rh={g.ctx.estRh} />
      <CandidaturesClient
        initial={r.statut === "ok" ? r.liste : null} filtresInitiaux={demande} moi={g.ctx.moi.id} vue={g.ctx.vue} estRh={g.ctx.estRh}
        messageInitial={r.statut === "echec" ? r.message : null}
      />
    </>
  );
}
