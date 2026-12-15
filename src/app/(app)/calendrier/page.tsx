/**
 * Agenda commun (lot 1, D-479, option D) : page à part, ouverte dans une nouvelle fenêtre depuis l'accueil. Lecture seule.
 * Toute personne connectée y accède ; chaque module publie ses événements selon SES droits (relus côté serveur). Paramètres : vue, date, modules.
 */
import type { Metadata } from "next";
import CalendrierCommun from "@/components/agenda/CalendrierCommun";
import { EnTetePage } from "@/components/ui/base";
import { chargerAgenda } from "@/lib/agenda/registre";
import { lireDate, lireModules, lireVue, periode } from "@/lib/agenda/regles";
import { ouvrirAbsences, pageErreur } from "../absences/garde";

export const metadata: Metadata = { title: "Calendrier" };

export default async function PageCalendrier({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = await searchParams;
  const g = await ouvrirAbsences();
  if (!("ctx" in g)) return g.page;
  const aujourdhui = g.ctx.dateRef;
  const vue = lireVue(p.vue);
  const date = lireDate(p.date, aujourdhui);
  const modules = lireModules(p.modules);
  const { du, au } = periode(vue, date);
  try {
    const { evenements, indisponibles } = await chargerAgenda(g.ctx, modules, du, au);
    return (
      <>
        <EnTetePage titre="Calendrier" sousTitre="Absences, entretiens et jours fériés au même endroit. Lecture seule." />
        <CalendrierCommun vue={vue} date={date} modules={modules} evenements={evenements} indisponibles={indisponibles} aujourdhui={aujourdhui} />
      </>
    );
  } catch (e) {
    return pageErreur(e);
  }
}
