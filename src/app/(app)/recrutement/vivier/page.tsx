/**
 * VIV-01 : onglet « Vivier » de Recrutement (RG-VIV-02, 16). RH_ADMIN en vue RH seulement : tout autre rôle ou vue reçoit la même page
 * « Oups, cette page n'est pas pour toi. », sans aucune donnée (pas même un nombre). La liste est calculée par le serveur.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import VivierClient from "@/components/recrutement/VivierClient";
import { depuisParametres } from "@/lib/recrutement/filtre-codes";
import { listeVivier, tracerRefusVivier } from "@/lib/recrutement/vivier";
import { ouvrirRec } from "../garde";

export const metadata: Metadata = { title: "Vivier" };

export default async function PageVivier({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  if (!g.ctx.estRh) {
    await tracerRefusVivier(g.ctx, "vivier_page");
    return <AccesRefuse />;
  }
  const demande = depuisParametres(await searchParams);
  let initial = null;
  try {
    const r = await listeVivier(g.ctx, demande);
    initial = r.statut === "ok" ? r.vivier : null;
  } catch {
    initial = null; // « momentanément indisponible » (M-VIV-03) : aucune donnée ancienne affichée
  }
  return (
    <>
      <OngletsRecrutement actif="vivier" rh />
      <VivierClient initial={initial} filtresInitiaux={demande} moi={g.ctx.moi.id} vue={g.ctx.vue} />
    </>
  );
}
