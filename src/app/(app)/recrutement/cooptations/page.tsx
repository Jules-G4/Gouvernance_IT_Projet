/** D-322 : recommandations des collaborateurs (cooptation), RH_ADMIN en vue RH seulement ; tout autre profil reçoit « Accès refusé » (contrôle serveur). */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import CooptationsRh from "@/components/recrutement/CooptationsRh";
import { EnTetePage } from "@/components/ui/base";
import { listeCooptations } from "@/lib/recrutement/cooptation";
import { ouvrirRec, pageErreurRec } from "../garde";

export const metadata: Metadata = { title: "Recommandations des collaborateurs" };

export default async function PageCooptations() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  let r;
  try { r = await listeCooptations(g.ctx); } catch { return pageErreurRec(); }
  if (r.statut !== "ok") return <AccesRefuse />;
  return (
    <div style={{ display: "grid", gap: "var(--jules-esp-4)", maxWidth: 820 }}>
      <EnTetePage titre="Recommandations des collaborateurs" sousTitre="Cooptation : les personnes recommandées pour tes offres." />
      <CooptationsRh lignes={r.lignes} />
    </div>
  );
}
