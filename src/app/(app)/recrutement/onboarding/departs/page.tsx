/** D-333 : départs (offboarding), RH_ADMIN en vue RH seulement (le motif d'un départ est une donnée sensible). Autres : accès refusé, tracé. */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import DepartsClient from "@/components/recrutement/DepartsClient";
import { EnTetePage } from "@/components/ui/base";
import s from "@/components/recrutement/recrutement.module.css";
import { listeDeparts } from "@/lib/recrutement/cycle";
import { ouvrirRec, pageErreurRec } from "../../garde";

export const metadata: Metadata = { title: "Départs" };

export default async function PageDeparts() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  try {
    const r = await listeDeparts(g.ctx);
    if (r.statut !== "ok") return <AccesRefuse />;
    return (
      <div className={s.pile}>
        <EnTetePage retour={{ href: "/recrutement/onboarding", libelle: "Retour aux onboardings" }} ariane={[{ href: "/recrutement", libelle: "Recrutement" }, { href: "/recrutement/onboarding", libelle: "Onboarding" }, { libelle: "Départs" }]} titre="Départs" sousTitre="La checklist de fin de contrat, de la restitution du matériel au solde de tout compte." />
        <DepartsClient departs={r.departs} personnes={r.personnes} />
      </div>
    );
  } catch { return pageErreurRec(); }
}
