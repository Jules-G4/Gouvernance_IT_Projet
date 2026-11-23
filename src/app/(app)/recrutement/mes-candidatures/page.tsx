/**
 * RI-03 « Mes candidatures » (RG-INT-09 à 12) : COLLABORATEUR (ou MANAGER) en vue Collaborateur, SES candidatures seulement ; toute autre personne ou vue :
 * la page habituelle « Oups, cette page n'est pas pour toi. ». Liste blanche : titre, date, état à 5 libellés, date de conservation ; jamais colonne, motif, note, historique.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import MesCandidaturesClient from "@/components/recrutement/MesCandidaturesClient";
import { mesCandidatures } from "@/lib/recrutement/interne";
import { ouvrirRec, pageErreurRec } from "../garde";

export const metadata: Metadata = { title: "Mes candidatures" };

export default async function PageMesCandidatures() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  let r;
  try {
    r = await mesCandidatures(g.ctx);
  } catch {
    return pageErreurRec();
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  return <MesCandidaturesClient lignes={r.lignes} aujourdhui={g.ctx.dateRef} />;
}
