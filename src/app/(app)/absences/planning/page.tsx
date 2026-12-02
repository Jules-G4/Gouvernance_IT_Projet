/**
 * Planning de l'équipe (D-172, RG-GTA-170 à 173) : ouvert depuis une story d'absence de l'accueil du manager. Montre l'équipe sur une semaine ou un mois,
 * avec un focus sur une personne et ses dates d'absence. Périmètre et droits : ceux du tableau de bord manager (relus ici) ; autres profils ou vues :
 * « Oups, cette page n'est pas pour toi. ». Même direction artistique que le calendrier des entretiens de recrutement.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import PlanningEquipe from "@/components/absences/PlanningEquipe";
import { EtatVide } from "@/components/ui/base";
import { ajouterJours, DATE_MAX, DATE_MIN } from "@/lib/absences/calendrier";
import { planningEquipe } from "@/lib/tableau-de-bord/services";
import { ouvrirAbsences, pageErreur } from "../garde";
import OngletsAbsences from "../OngletsAbsences";
import s from "@/components/recrutement/recrutement.module.css";

export const metadata: Metadata = { title: "Planning de l'équipe" };

const DATE_ISO = /^\d{4}-\d{2}-\d{2}$/;
const valide = (v: unknown): v is string => typeof v === "string" && DATE_ISO.test(v) && new Date(`${v}T12:00:00Z`).toISOString().slice(0, 10) === v;

/** Fenêtre affichée autour d'une date : le mois entier, ou la semaine (lundi → dimanche). */
function fenetre(vue: "semaine" | "mois", ref: string): { du: string; au: string } {
  if (vue === "mois") {
    const [a, m] = ref.split("-").map(Number);
    return { du: `${ref.slice(0, 7)}-01`, au: `${ref.slice(0, 7)}-${String(new Date(Date.UTC(a, m, 0)).getUTCDate()).padStart(2, "0")}` };
  }
  const [a, m, j] = ref.split("-").map(Number);
  const jourSem = (new Date(Date.UTC(a, m - 1, j)).getUTCDay() + 6) % 7;
  const lundi = ajouterJours(ref, -jourSem);
  return { du: lundi, au: ajouterJours(lundi, 6) };
}

export default async function PagePlanning({ searchParams }: { searchParams: Promise<{ vue?: string; date?: string; focus?: string }> }) {
  const g = await ouvrirAbsences();
  if (!("ctx" in g)) return g.page;
  const q = await searchParams;
  const vue = q.vue === "semaine" ? "semaine" : "mois";
  let ref = valide(q.date) ? q.date : g.ctx.dateRef;
  if (ref < DATE_MIN) ref = DATE_MIN;
  if (ref > DATE_MAX) ref = DATE_MAX;
  const f = fenetre(vue, ref);
  let r;
  try {
    r = await planningEquipe(g.ctx, { du: f.du, au: f.au, focus: q.focus });
  } catch (e) {
    return pageErreur(e);
  }
  if (r.statut === "vide") return <div className={s.pile}><EtatVide titre="Tu n'as pas encore d'équipe à afficher." /></div>;
  if (r.statut !== "ok") return <AccesRefuse />;
  return (
    <>
      <OngletsAbsences actif="planning" role={g.ctx.moi.profil} vue={g.ctx.vue} aValider={null} />
      <PlanningEquipe vue={vue} reference={ref} aujourdhui={g.ctx.dateRef} planning={r} />
    </>
  );
}
