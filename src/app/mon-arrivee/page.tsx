import type { Metadata } from "next";
import { redirect } from "next/navigation";
import MonArrivee from "@/components/recrutement/MonArrivee";
import { contexteFutur, monDossier } from "@/lib/recrutement/arrivee";
import { ARRIVEE } from "@/lib/libelles-arrivee";
import { lireSession } from "@/lib/session";
import { seDeconnecter } from "../connexion/actions";

export const metadata: Metadata = { title: ARRIVEE.titreOnglet };
export const dynamic = "force-dynamic";

/** « Mon arrivée » (ONB-01) : réservé au FUTUR COLLABORATEUR, relu en base à chaque demande. Tout autre profil est renvoyé ailleurs, sans donnée. */
export default async function PageMonArrivee() {
  const c = await contexteFutur();
  if (c.etat !== "futur") {
    const s = await lireSession();
    redirect(s.etat === "actif" ? "/" : "/connexion");
  }
  const dossier = await monDossier(c.f);
  return <MonArrivee dossier={dossier} seDeconnecter={seDeconnecter} />;
}
