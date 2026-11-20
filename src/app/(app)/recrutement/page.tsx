/**
 * RB-02 / RB-03 : « Recrutement ». Liste des offres selon le rôle (RG-REC-07), calculée par le serveur avec une liste blanche de champs.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import OffresClient from "@/components/recrutement/OffresClient";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import { listeOffres } from "@/lib/recrutement/offres";
import { ouvrirRec, pageErreurRec } from "./garde";

export const metadata: Metadata = { title: "Recrutement" };

export default async function PageRecrutement() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  let r;
  try {
    r = await listeOffres(g.ctx);
  } catch {
    return pageErreurRec();
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  const avecOnglets = g.ctx.estRh || (g.ctx.moi.profil === "MANAGER" && g.ctx.vue === "manager");
  return (
    <>
      {avecOnglets && <OngletsRecrutement actif="offres" rh={g.ctx.estRh} />}
      <OffresClient offres={r.offres} rh={r.rh} vueCollaborateur={g.ctx.vue === "collaborateur"} />
    </>
  );
}
