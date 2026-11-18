/**
 * A-03 « Mes absences » : soldes, à venir et en cours, brouillons, historique des 12 derniers mois (RG-GTA-84).
 * Mes propres données, type compris. L'identité vient de la session ; aucune adresse ni paramètre ne désigne une autre personne.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { ECRAN } from "@/lib/absences/ecrans";
import { compterAValider, mesAbsences } from "@/lib/absences/services";
import { ouvrirAbsences, pageErreur } from "./garde";
import MesAbsencesClient from "./MesAbsencesClient";
import OngletsAbsences, { delegationVisible } from "./OngletsAbsences";

export const metadata: Metadata = { title: ECRAN.titreOngletMesAbsences };

export default async function PageMesAbsences({ searchParams }: { searchParams: Promise<{ brouillon?: string }> }) {
  const g = await ouvrirAbsences();
  if (!("ctx" in g)) return g.page;
  const { brouillon } = await searchParams;
  let r;
  let n = 0;
  try {
    r = await mesAbsences(g.ctx);
    n = g.ctx.moi.profil === "COLLABORATEUR" ? 0 : await compterAValider(g.ctx);
  } catch {
    return pageErreur();
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  return (
    <>
      <OngletsAbsences actif="mes" role={g.ctx.moi.profil} aValider={n} delegation={delegationVisible(g.ctx)} />
      <MesAbsencesClient donnees={r} brouillonEnregistre={brouillon === "ok"} peutPoser={g.ctx.vue === "collaborateur"} />
    </>
  );
}
