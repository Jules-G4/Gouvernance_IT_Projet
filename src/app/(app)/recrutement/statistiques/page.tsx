/**
 * D-267 : les statistiques de recrutement sont dans « People analytics » (onglet Recrutement). Les anciennes adresses (liens enregistrés,
 * assistant) redirigent avec les mêmes filtres ; les droits sont revérifiés sur la nouvelle page (RH_ADMIN en vue RH).
 */
import { redirect } from "next/navigation";

const CLES = ["services", "offres", "statuts", "du", "au"] as const;

export default async function AncienneAdresseStatistiques({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const p = new URLSearchParams({ onglet: "recrutement" });
  for (const k of CLES) { const v = q[k]; if (typeof v === "string" && v.length <= 400) p.set(k, v); }
  redirect(`/people-analytics?${p.toString()}`);
}
