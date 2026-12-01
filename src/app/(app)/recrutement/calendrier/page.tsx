/**
 * RB-12 : calendrier des entretiens de recrutement, jour, semaine ou mois (RG-REC-26, D-159). RH : tous ; manager rattaché : ses offres ; autres : refus.
 */
import type { Metadata } from "next";
import { EtatVide } from "@/components/ui/base";
import AccesRefuse from "@/components/pages/AccesRefuse";
import CalendrierEntretiens from "@/components/recrutement/CalendrierEntretiens";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import s from "@/components/recrutement/recrutement.module.css";
import { calendrierEntretiens } from "@/lib/recrutement/entretiens";
import { dateFr } from "@/lib/recrutement/regles";
import { ouvrirRec, pageErreurRec } from "../garde";

export const metadata: Metadata = { title: "Calendrier des entretiens" };

export default async function PageCalendrier({ searchParams }: { searchParams: Promise<{ vue?: string; date?: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const q = await searchParams;
  let r;
  try {
    r = await calendrierEntretiens(g.ctx, q.vue, q.date);
  } catch {
    return pageErreurRec();
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  return (
    <div className={s.pile}>
      <OngletsRecrutement actif="calendrier" rh={g.ctx.estRh} />
      <div className={s.entete}><h1>Calendrier des entretiens</h1></div>
      <CalendrierEntretiens vue={r.vue} du={r.du} au={r.au} reference={r.reference} aujourdhui={g.ctx.dateRef} creneaux={r.creneaux} />
      {r.creneaux.length === 0 && <EtatVide titre={`Aucun entretien du ${dateFr(r.du)} au ${dateFr(r.au)}.`} />}
    </div>
  );
}
