/**
 * People analytics (D-267) : un seul espace d'analyse pour la RH, en trois onglets : Effectifs (ex-bloc de l'accueil RH, D-104, D-142),
 * Recrutement (statistiques du CDC §7.6, D-140) et People Insights (aide à la lecture, D-107). RH_ADMIN en vue RH seulement :
 * tout autre profil ou vue reçoit « Accès refusé » (contrôle serveur, comme chaque sous-composant qui relit aussi les droits).
 * Aucun calcul ici : chaque onglet réutilise son composant et ses contrôles.
 * D-485 (Elsa, 15/12) : refonte en trois tableaux de bord (Général, Talent, Gestion) puis une section Rapports. Les anciennes adresses (synthese, effectifs,
 * recrutement, insights) restent valides et ouvrent l'onglet qui les contient (ALIAS) : liens de Jules, signets, tests.
 * D-620 (Elsa, 16/12) : Talent = trois sous-onglets (Recrutement, Onboarding, Offboarding) ; « Nous dans le temps » et « Nous et le marché » quittent Rapports pour un onglet Marché.
 * D-273 : en-tête commun (EnTetePage), titres des blocs = nom de l'onglet, People Insights ouvert d'emblée dans son onglet.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import AideALaLecture from "@/components/people-insights/AideALaLecture";
import StatistiquesRecrutement from "@/components/recrutement/StatistiquesRecrutement";
import EvolutionEffectifs from "@/components/tableau-de-bord-rh/EvolutionEffectifs";
import VigilanceRetention from "@/components/tableau-de-bord-rh/VigilanceRetention";
import ParcoursPa from "@/components/tableau-de-bord-rh/ParcoursPa";
import MarchePa from "@/components/tableau-de-bord-rh/MarchePa";
import PacksPa from "@/components/tableau-de-bord-rh/PacksPa";
import RapportsPa from "@/components/tableau-de-bord-rh/RapportsPa";
import { comparaisonInterne, comparaisonMarche, listerRapportsEnregistres } from "@/lib/tableau-de-bord-rh/rapports";
import SyntheseDashboard from "@/components/tableau-de-bord-rh/SyntheseDashboard";
import BlocEffectifsRh from "@/components/tableau-de-bord-rh/BlocEffectifsRh";
import { EnTetePage, Onglets } from "@/components/ui/base";
import s from "@/components/recrutement/recrutement.module.css";
import { DIRECTIONS } from "@/lib/tableau-de-bord-rh/effectifs";
import { debutFenetre, lireFiltreSynthese } from "@/lib/tableau-de-bord-rh/synthese-pa";
import { periodeParDefaut } from "@/lib/recrutement/statistiques-regles";
import { ouvrirRec } from "../recrutement/garde";

export const metadata: Metadata = { title: "People analytics" };
type Params = Record<string, string | string[] | undefined>;
const ONGLETS = ["general", "talent", "gestion", "rapports", "packs", "marche"] as const;
const VUES_TALENT = ["recrutement", "onboarding", "offboarding"] as const;
type VueTalent = (typeof VUES_TALENT)[number];
type Onglet = (typeof ONGLETS)[number];
const ALIAS: Record<string, Onglet> = { synthese: "general", recrutement: "talent", effectifs: "gestion", insights: "gestion" };
/** D-408 : un onglet = une question, dite sous les onglets. */
const QUESTION: Record<Onglet, string> = {
  general: "Où en est-on ? Un chiffre par sujet ; le détail est dans Talent et Gestion.",
  talent: "Comment attire-t-on et recrute-t-on ? Candidatures, parcours, sources, délais, coûts et qualité.",
  gestion: "Qui sommes-nous ? Effectifs, répartitions, évolution, rétention, absentéisme et points de vigilance.",
  rapports: "Je cherche un rapport : bibliothèque par thème (Talent, Gestion, Absences, Onboarding, Offboarding), chiffres clés, exports, et rapports sur mesure.",
  packs: "Je prépare un document pour quelqu'un : un pack par destinataire (direction, représentants du personnel, équipe RH), en PDF ou en Excel.",
  marche: "Où nous situons-nous ? Nos chiffres dans le temps, et face aux références du marché (Apec, DARES…) saisies par la RH.",
};

export default async function PagePeopleAnalytics({ searchParams }: { searchParams: Promise<Params> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  if (!g.ctx.estRh) return <AccesRefuse />;
  const q = await searchParams;
  const brutOnglet = typeof q.onglet === "string" ? q.onglet : "";
  const o: Onglet = (ONGLETS as readonly string[]).includes(brutOnglet) ? (brutOnglet as Onglet) : (ALIAS[brutOnglet] ?? "general");
  // D-383 : un seul filtre (service + période) pour tous les onglets, porté par l'adresse et conservé au changement d'onglet.
  // Le filtre fin des statistiques de recrutement (offres, statuts, dates) reste propre à cet onglet.
  const commun = lireFiltreSynthese(q);
  const jour = g.ctx.dateRef;
  const unService = typeof q.services === "string" && !q.services.includes(",") && q.services ? q.services : null;
  const serviceCommun = commun.service ?? (unService && DIRECTIONS.some((d) => d.code === unService) ? unService : null);
  const portee = new URLSearchParams();
  if (serviceCommun) portee.set("service", serviceCommun);
  if (commun.periode !== 12) portee.set("periode", String(commun.periode));
  const lien = (x: Onglet) => {
    const p = new URLSearchParams(x === "general" ? {} : { onglet: x });
    for (const [k, v] of portee) p.set(k, v);
    const t = p.toString();
    return t ? `/people-analytics?${t}` : "/people-analytics";
  };
  const annee = periodeParDefaut(jour);
  const specifique = Boolean(str(q.services) || str(q.offres) || str(q.statuts) || str(q.du) || str(q.au));
  const filtreRecrutement = specifique
    ? { services: str(q.services), offres: str(q.offres), statuts: str(q.statuts), du: str(q.du), au: str(q.au) }
    : { services: serviceCommun ?? undefined, offres: undefined, statuts: undefined, du: commun.periode === 12 ? annee.du : debutFenetre(jour, commun.periode), au: commun.periode === 12 ? annee.au : jour };
  // D-389 : les deux lectures de l'onglet Rapports partent ensemble (elles étaient enchaînées)
  const rapports = o === "rapports" ? await listerRapportsEnregistres(g.ctx).catch(() => []) : null;
  const marche = o === "marche" ? await Promise.all([comparaison(g.ctx), interne(g.ctx)]) : null;
  // D-620 : l'onglet Talent a trois sous-onglets (Recrutement, Onboarding, Offboarding), choisis par ?vue=
  const brutVue = typeof q.vue === "string" ? q.vue : "";
  const vue: VueTalent = (VUES_TALENT as readonly string[]).includes(brutVue) ? (brutVue as VueTalent) : "recrutement";
  const lienVue = (x: VueTalent) => { const p = new URLSearchParams({ onglet: "talent" }); if (x !== "recrutement") p.set("vue", x); for (const [k, v] of portee) p.set(k, v); return `/people-analytics?${p.toString()}`; };
  const duParcours = commun.periode === 12 ? annee.du : debutFenetre(jour, commun.periode);
  return (
    <div className={s.pile}>
      <EnTetePage ariane={[{ href: "/", libelle: "Accueil" }, { libelle: "People analytics" }]} titre="People analytics" sousTitre="Tableau de bord, effectifs, recrutement, onboarding, offboarding et indicateurs RH de l'entreprise." />
      <Onglets
        etiquette="Sections de People analytics"
        onglets={[
          { href: lien("general"), libelle: "Général", actif: o === "general" },
          { href: lien("talent"), libelle: "Talent", actif: o === "talent" },
          { href: lien("gestion"), libelle: "Gestion", actif: o === "gestion" },
          { href: lien("rapports"), libelle: "Rapports", actif: o === "rapports" },
          { href: lien("packs"), libelle: "Packs", actif: o === "packs" },
          { href: lien("marche"), libelle: "Marché", actif: o === "marche" },
        ]}
      />
      <p id="pa-question" className="legende" data-question-onglet={o}>{QUESTION[o]}</p>
      {o === "general" && <SyntheseDashboard ctx={g.ctx} q={q} />}
      {o === "gestion" && <><BlocEffectifsRh filtres={q} titre="Effectifs" /><EvolutionEffectifs /><VigilanceRetention /><AideALaLecture integre /></>}
      {o === "talent" && (
        <>
          <Onglets etiquette="Vues de Talent" onglets={[
            { href: lienVue("recrutement"), libelle: "Recrutement", actif: vue === "recrutement" },
            { href: lienVue("onboarding"), libelle: "Onboarding", actif: vue === "onboarding" },
            { href: lienVue("offboarding"), libelle: "Offboarding", actif: vue === "offboarding" },
          ]} />
          {vue === "recrutement" ? <StatistiquesRecrutement searchParams={Promise.resolve(filtreRecrutement)} /> : <ParcoursPa ctx={g.ctx} vue={vue} service={serviceCommun} periode={commun.periode} du={duParcours} />}
        </>
      )}
      {o === "rapports" && <RapportsPa choix={{ jeu: str(q.jeu), dim: str(q.dim), mesure: str(q.mesure) }} enregistres={rapports!} />}
      {o === "packs" && <PacksPa />}
      {o === "marche" && <MarchePa comparaison={marche![0]} interne={marche![1]} />}
    </div>
  );
}
const str = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

/** D-331 : comparaison avec les références saisies ; en cas d'erreur de lecture, la page reste utilisable (tableau vide, indicateurs « n.d. »). */
async function comparaison(ctx: Parameters<typeof comparaisonMarche>[0]) {
  try { const r = await comparaisonMarche(ctx); return r.statut === "ok" ? r.lignes : []; } catch { return []; }
}

/** D-487 : comparaison avec l'an dernier ; en cas d'erreur de lecture, la page reste utilisable (tableau vide). */
async function interne(ctx: Parameters<typeof comparaisonInterne>[0]) {
  try { const r = await comparaisonInterne(ctx); return r.statut === "ok" ? r.lignes : []; } catch { return []; }
}
