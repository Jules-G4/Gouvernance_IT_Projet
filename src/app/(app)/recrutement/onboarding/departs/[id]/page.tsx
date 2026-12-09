/** D-333 : dossier de départ d'une personne, RH_ADMIN en vue RH seulement. Dossier inconnu ou droit absent : la même page « accès refusé ». */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import DepartDossier from "@/components/recrutement/DepartDossier";
import { EnTetePage } from "@/components/ui/base";
import s from "@/components/recrutement/recrutement.module.css";
import { dossierDepart } from "@/lib/recrutement/cycle";
import { ouvrirRec, pageErreurRec } from "../../../garde";

export const metadata: Metadata = { title: "Départ" };

export default async function PageDepart({ params }: { params: Promise<{ id: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const { id } = await params;
  try {
    const r = await dossierDepart(g.ctx, id);
    if (r.statut !== "ok") return <AccesRefuse />;
    return (
      <div className={s.pile}>
        <EnTetePage retour={{ href: "/recrutement/onboarding/departs", libelle: "Retour aux départs" }} ariane={[{ href: "/recrutement", libelle: "Recrutement" }, { href: "/recrutement/onboarding", libelle: "Onboarding" }, { href: "/recrutement/onboarding/departs", libelle: "Départs" }, { libelle: "Dossier de départ" }]} titre="Dossier de départ" />
        <DepartDossier depart={r.depart} />
      </div>
    );
  } catch { return pageErreurRec(); }
}
