/**
 * Agenda commun (lot 1, D-492, option D) : page à part, ouverte dans une nouvelle fenêtre depuis l'accueil. Lecture seule.
 * Toute personne connectée y accède ; chaque module publie ses événements selon SES droits (relus côté serveur). Paramètres : vue, date, modules.
 */
import type { Metadata } from "next";
import CalendrierCommun from "@/components/agenda/CalendrierCommun";
import MenuPlanifier from "@/components/agenda/MenuPlanifier";
import PanneauReunion from "@/components/agenda/PanneauReunion";
import { EnTetePage } from "@/components/ui/base";
import { chargerAgenda } from "@/lib/agenda/registre";
import { lienAgenda, lireDate, lireModules, lireVue, periode } from "@/lib/agenda/regles";
import { choixReunion, mesReunions } from "@/lib/agenda/reunions";
import { estIdReunion } from "@/lib/agenda/reunions-regles";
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
  // D-494 : c'est la VUE active qui décide (un RH en vue collaborateur n'a pas d'équipe), pas le profil réel
  const peutVoirEquipe = g.ctx.vue !== "collaborateur";
  const equipe = peutVoirEquipe && p.equipe === "1";
  const { du, au } = periode(vue, date);
  try {
    const { evenements, indisponibles } = await chargerAgenda(g.ctx, modules, du, au, equipe);
    const retour = lienAgenda(vue, date, modules, equipe);
    const demande = p.reunion === "nouvelle" || estIdReunion(p.reunion) ? p.reunion : null;
    // RG-CAL-11 : le détail est relu parmi MES réunions seulement ; sinon « introuvable »
    const reunion = demande && demande !== "nouvelle" ? (await mesReunions(g.ctx.moi.id, du, au)).find((r) => r.id === demande) ?? null : null;
    const choix = demande === "nouvelle" || reunion?.jeSuisOrganisateur ? await choixReunion(g.ctx.moi.id, aujourdhui) : null;
    return (
      <>
        <EnTetePage titre="Calendrier" actions={<MenuPlanifier key={demande ?? "ferme"} base={retour} gestion={g.ctx.vue !== "collaborateur"} />} />
        {demande && <PanneauReunion key={demande} nouvelle={demande === "nouvelle"} reunion={reunion} choix={choix} retour={retour} aujourdhui={aujourdhui} date={date} />}
        <CalendrierCommun vue={vue} date={date} modules={modules} equipe={equipe} peutVoirEquipe={peutVoirEquipe} evenements={evenements} indisponibles={indisponibles} aujourdhui={aujourdhui} />
      </>
    );
  } catch (e) {
    return pageErreur(e);
  }
}
