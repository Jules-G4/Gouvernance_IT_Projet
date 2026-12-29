/**
 * RB-12 : calendrier des entretiens de recrutement, jour, semaine ou mois (RG-REC-26, D-159). RH : tous ; manager rattaché : ses offres ; autres : refus.
 */
import { Suspense } from "react";
import type { Metadata } from "next";
import { EnTetePage, EtatVide } from "@/components/ui/base";
import AccesRefuse from "@/components/pages/AccesRefuse";
import AbonnementAgenda from "@/components/recrutement/AbonnementAgenda";
import { agendaActif } from "@/lib/recrutement/agenda";
import VueJourSurMobile from "@/components/recrutement/VueJourSurMobile";
import CalendrierEntretiens from "@/components/recrutement/CalendrierEntretiens";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import s from "@/components/recrutement/recrutement.module.css";
import { calendrierEntretiens } from "@/lib/recrutement/entretiens";
import { evenementsEntre } from "@/lib/recrutement/evenements-calendrier";
import { dateFr } from "@/lib/recrutement/regles";
import { aDroit } from "@/lib/recrutement/filtre-candidatures";
import { ouvrirRec, pageErreurRec } from "../garde";
import { nbDemandesEnAttente } from "@/lib/recrutement/demandes";

export const metadata: Metadata = { title: "Calendrier des entretiens" };

export default async function PageCalendrier({ searchParams }: { searchParams: Promise<{ vue?: string; date?: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const q = await searchParams;
  let r;
  let evenements: Awaited<ReturnType<typeof evenementsEntre>> = [];
  try {
    r = await calendrierEntretiens(g.ctx, q.vue, q.date);
    if (r.statut === "ok") evenements = await evenementsEntre(g.ctx, r.du, r.au);
  } catch {
    return pageErreurRec();
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  const nbDem = await nbDemandesEnAttente(g.ctx).catch(() => 0); // D-253 : compteur de l'onglet « Demandes » (RH)
  const abonnable = await agendaActif(g.ctx).catch(() => null); // D-329
  return (
    <div className={s.pile}>
      <OngletsRecrutement actif="calendrier" recherche={aDroit(g.ctx)} rh={g.ctx.estRh} candidats={aDroit(g.ctx)} demandes={nbDem} />
      <EnTetePage titre="Calendrier" sousTitre="Les entretiens de recrutement et tes événements, par jour, semaine ou mois." />
      <Suspense fallback={null}><VueJourSurMobile aujourdhui={g.ctx.dateRef} /></Suspense>
      <div id="calendrier-entretiens"><CalendrierEntretiens vue={r.vue} du={r.du} au={r.au} reference={r.reference} aujourdhui={g.ctx.dateRef} creneaux={r.creneaux} evenements={evenements} /></div>
      {abonnable !== null && <AbonnementAgenda actif={abonnable} />}
      {r.creneaux.length === 0 && evenements.length === 0 && <EtatVide titre={`Aucun entretien du ${dateFr(r.du)} au ${dateFr(r.au)}.`} />}
    </div>
  );
}
