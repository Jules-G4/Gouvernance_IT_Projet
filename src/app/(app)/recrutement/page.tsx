/**
 * RB-02 / RB-03 : « Recrutement ». Liste des offres selon le rôle (RG-REC-07), calculée par le serveur avec une liste blanche de champs.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import OffresClient from "@/components/recrutement/OffresClient";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import { etatsBoutons } from "@/lib/recrutement/interne";
import { listeOffres } from "@/lib/recrutement/offres";
import { doublonsEcartes, nouvellesParOffre } from "@/lib/carriere/signaux";
import { ouvrirRec, pageErreurRec } from "./garde";

export const metadata: Metadata = { title: "Recrutement" };

export default async function PageRecrutement() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  let r;
  try {
    r = await listeOffres(g.ctx);
  } catch {
    return pageErreurRec();
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  // Candidature interne : l'état du bouton est calculé par le serveur, seulement en vue Collaborateur (jamais l'état de la candidature, NC-4)
  const etatsPostuler = g.ctx.vue === "collaborateur" ? await etatsBoutons(g.ctx, r.offres.map((o) => o.id)).catch(() => ({})) : {};
  // Site carrière (RG-CAR-14) : nombre de candidatures non consultées par CETTE personne, par offre ; doublons écartés pour le RH seulement. Une panne n'efface pas la liste.
  const nouvelles = await nouvellesParOffre(g.ctx).catch(() => ({}) as Record<string, number>);
  const doublons = await doublonsEcartes(g.ctx).catch(() => ({}) as Record<string, number>);
  const nbNouvelles = Object.values(nouvelles).reduce((a, b) => a + b, 0);
  const avecOnglets = g.ctx.estRh || (g.ctx.moi.profil === "MANAGER" && g.ctx.vue === "manager");
  return (
    <>
      {avecOnglets && <OngletsRecrutement actif="offres" rh={g.ctx.estRh} nouvelles={nbNouvelles} />}
      <OffresClient offres={r.offres} rh={r.rh} moiId={g.ctx.moi.id} filtreManager={g.ctx.moi.profil === "MANAGER" && g.ctx.vue === "manager"} vueCollaborateur={g.ctx.vue === "collaborateur"} etatsPostuler={etatsPostuler} nouvelles={nouvelles} doublons={doublons} />
    </>
  );
}
