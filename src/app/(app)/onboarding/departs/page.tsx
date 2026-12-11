/** D-333 : départs (offboarding), RH_ADMIN en vue RH seulement (le motif d'un départ est une donnée sensible). Autres : accès refusé, tracé. */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import CycleVie from "@/components/recrutement/CycleVie";
import DepartsClient from "@/components/recrutement/DepartsClient";
import { EnTetePage } from "@/components/ui/base";
import s from "@/components/recrutement/recrutement.module.css";
import { listeDeparts } from "@/lib/recrutement/cycle";
import { ouvrirRec, pageErreurRec } from "@/app/(app)/recrutement/garde";

export const metadata: Metadata = { title: "Onboarding/Offboarding" };

export default async function PageDeparts() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  try {
    const r = await listeDeparts(g.ctx);
    if (r.statut !== "ok") return <AccesRefuse />;
    return (
      <div className={s.pile}>
        <EnTetePage ariane={[{ href: "/", libelle: "Accueil" }, { href: "/onboarding", libelle: "Onboarding/Offboarding" }, { libelle: "Départs" }]} titre="Onboarding/Offboarding" sousTitre="Les arrivées, de l'acceptation de l'offre à la fin de la période d'essai, et les départs, de l'ouverture du dossier aux documents de sortie." />
        <CycleVie actif="departs" departsEnCours={r.departs.filter((d) => d.statut === "en_cours").length}>
          <DepartsClient departs={r.departs} personnes={r.personnes} />
        </CycleVie>
      </div>
    );
  } catch { return pageErreurRec(); }
}
