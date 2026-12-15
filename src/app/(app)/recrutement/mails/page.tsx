/** RG-REC-127 (D-437) : envoi de mails automatiques en masse. RH (vue RH) seulement, sur les offres publiées qu'il gère ; sinon refus neutre. */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import MailsMasseClient from "@/components/recrutement/MailsMasseClient";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import { mailsProposables } from "@/lib/recrutement/mails-masse";
import { modeEnvoi } from "@/lib/recrutement/courriel";
import { ouvrirRec, pageErreurRec } from "../garde";

export const metadata: Metadata = { title: "Mails aux candidats" };

export default async function PageMails() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  try {
    const r = await mailsProposables(g.ctx);
    if (r.statut !== "ok") return <AccesRefuse />;
    return (
      <>
        <OngletsRecrutement actif="mails" rh candidats />
        <MailsMasseClient lignes={r.lignes} mode={modeEnvoi()} />
      </>
    );
  } catch {
    return pageErreurRec();
  }
}
