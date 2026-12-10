/**
 * RB-02 / RB-03 : « Recrutement ». Liste des offres selon le rôle (RG-REC-07), calculée par le serveur avec une liste blanche de champs.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import OffresClient from "@/components/recrutement/OffresClient";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import { aDroit } from "@/lib/recrutement/filtre-candidatures";
import { etatsBoutons } from "@/lib/recrutement/interne";
import { listeOffres } from "@/lib/recrutement/offres";
import { doublonsEcartes, nouvellesParOffre } from "@/lib/carriere/signaux";
import { ouvrirRec, pageErreurRec } from "./garde";
import { nbDemandesEnAttente } from "@/lib/recrutement/demandes";
import { tachesRecrutement } from "@/lib/recrutement/a-faire";

export const metadata: Metadata = { title: "Recrutement" };

export default async function PageRecrutement() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  // D-212 (rapidité) : offres, nouveautés et doublons sont lus en parallèle (une panne des deux derniers n'efface pas la liste)
  let r;
  let nouvelles: Record<string, number> = {};
  let doublons: Record<string, number> = {};
  try {
    [r, nouvelles, doublons] = await Promise.all([
      listeOffres(g.ctx),
      nouvellesParOffre(g.ctx).catch(() => ({}) as Record<string, number>),
      doublonsEcartes(g.ctx).catch(() => ({}) as Record<string, number>),
    ]);
  } catch {
    return pageErreurRec();
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  // Candidature interne : l'état du bouton est calculé par le serveur, seulement en vue Collaborateur (jamais l'état de la candidature, NC-4)
  // D-390 : états « Postuler » et compteur des demandes lus ensemble (ils étaient enchaînés)
  const [etatsPostuler, nbDem] = await Promise.all([
    g.ctx.vue === "collaborateur" ? etatsBoutons(g.ctx, r.offres.map((o) => o.id)).catch(() => ({})) : Promise.resolve({}),
    nbDemandesEnAttente(g.ctx).catch(() => 0), // D-253 : compteur de l'onglet « Demandes » (RH)
  ]);
  // D-214 : la pastille de l'onglet ne compte que les offres que je gère (RH) ; le détail par offre reste affiché sur chaque offre
  const nbNouvelles = Object.entries(nouvelles).filter(([id]) => !g.ctx.estRh || r.offres.find((o) => o.id === id)?.mienne).reduce((a, [, n]) => a + n, 0);

  const avecOnglets = g.ctx.estRh || (g.ctx.moi.profil === "MANAGER" && g.ctx.vue === "manager");
  return (
    <>
      {avecOnglets && <OngletsRecrutement actif="offres" recherche={aDroit(g.ctx)} rh={g.ctx.estRh} nouvelles={nbNouvelles} candidats demandes={nbDem} />}
      <OffresClient offres={r.offres} rh={r.rh} moiId={g.ctx.moi.id} filtreManager={g.ctx.moi.profil === "MANAGER" && g.ctx.vue === "manager"} vueCollaborateur={g.ctx.vue === "collaborateur"} etatsPostuler={etatsPostuler} nouvelles={nouvelles} doublons={doublons} taches={g.ctx.estRh ? tachesRecrutement(r.offres, g.ctx.dateRef, nbDem) : []} />
    </>
  );
}
