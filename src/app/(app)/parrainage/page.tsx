/**
 * D-303 (RG-ONB-PAR-02, 03) : « Mes parrainages » : les recrues dont je suis le parrain (nom, poste, arrivée) et mes 3 tâches à cocher.
 * Rien d'autre du dossier (documents, salaire). La liste est relue côté serveur pour la personne connectée.
 */
import type { Metadata } from "next";
import { EnTetePage, EtatVide } from "@/components/ui/base";
import MesParrainages from "@/components/recrutement/MesParrainages";
import { mesFilleuls } from "@/lib/recrutement/parrain";
import { ouvrirRec, pageErreurRec } from "../recrutement/garde";

export const metadata: Metadata = { title: "Mes parrainages" };

export default async function PageParrainage() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  let filleuls;
  try { filleuls = await mesFilleuls(g.ctx); } catch { return pageErreurRec(); }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--jules-esp-4)", maxWidth: 760 }}>
      <EnTetePage titre="Mes parrainages" sousTitre="Aide une nouvelle recrue à bien démarrer : 3 moments simples." />
      {filleuls.length === 0 ? <EtatVide titre="Aucun parrainage en cours">Le service RH te préviendra s&apos;il te propose de parrainer une nouvelle recrue.</EtatVide> : <MesParrainages filleuls={filleuls} />}
    </div>
  );
}
