/**
 * A-03 « Mes absences » : soldes, à venir et en cours, brouillons, historique des 12 derniers mois (RG-GTA-84).
 * Mes propres données, type compris. L'identité vient de la session ; aucune adresse ni paramètre ne désigne une autre personne.
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { ECRAN } from "@/lib/absences/ecrans";
import { mesAbsences } from "@/lib/absences/services";
import { ouvrirAbsences, pageErreur } from "./garde";
import MesAbsencesClient from "./MesAbsencesClient";
import Link from "next/link";
import { Banniere } from "@/components/ui/base";
import { mesFeuillesACorriger } from "@/lib/temps-travail/adaptateurs";
import { FT } from "@/lib/libelles-temps-travail";

export const metadata: Metadata = { title: ECRAN.titreOngletMesAbsences };

export default async function PageMesAbsences({ searchParams }: { searchParams: Promise<{ brouillon?: string }> }) {
  const g = await ouvrirAbsences();
  if (!("ctx" in g)) return g.page;
  // D-083 point 6 : « Mes absences » est le portail de la vue Collaborateur ; en vue RH ou Manager, on arrive sur « À traiter » (le serveur
  // ne change rien aux refus : faire une demande d'absence reste refusé hors vue Collaborateur).
  if (g.ctx.vue !== "collaborateur") redirect("/absences/a-valider");
  const { brouillon } = await searchParams;
  let r;
  try {
    r = await mesAbsences(g.ctx);
  } catch (e) {
    return pageErreur(e);
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  const aCorriger = (g.ctx.moi?.id ? await mesFeuillesACorriger(g.ctx.moi.id) : []); // RG-GTA-244
  return (
    <>
      {aCorriger.map((sem) => (
        <Banniere key={sem} statut="attention"><p>{FT.aRenvoyer(`${sem.slice(8, 10)}/${sem.slice(5, 7)}/${sem.slice(0, 4)}`)} <Link href={`/absences/feuille?semaine=${sem}`}>{FT.ouvrirFeuille}</Link></p></Banniere>
      ))}
      <MesAbsencesClient donnees={r} brouillonEnregistre={brouillon === "ok"} peutPoser aujourdhui={g.ctx.dateRef} />
    </>
  );
}
