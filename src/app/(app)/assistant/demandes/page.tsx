/**
 * D-341 (Jules J2) : « Demandes des collaborateurs » envoyées depuis Jules. RH_ADMIN en vue RH seulement ; tout autre rôle ou vue reçoit le refus habituel.
 * Ouverte depuis la tâche de l'accueil RH. La liste est calculée par le serveur (jamais les demandes de la personne connectée).
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { EnTetePage } from "@/components/ui/base";
import DemandesRhClient from "@/components/jules/DemandesRhClient";
import { listeDemandesRh, recapJules } from "@/lib/assistant/demandes-rh";
import RecapJules from "@/components/jules/RecapJules";
import { contexteRec } from "@/lib/recrutement/contexte";
import { JULES_DEMANDE_RH as T } from "@/lib/libelles-jules";

export const metadata: Metadata = { title: T.pageTitre };

export default async function PageDemandesRh() {
  const c = await contexteRec();
  if (c.etat !== "actif") return <AccesRefuse />;
  const r = await listeDemandesRh(c.ctx).catch(() => null);
  if (!r || r.statut !== "ok") return <AccesRefuse />;
  const recap = await recapJules(c.ctx).catch(() => null);
  return (
    <>
      <EnTetePage titre={T.pageTitre} sousTitre={T.pageIntro} />
      {recap?.statut === "ok" && <RecapJules lignes={recap.lignes} />}
      <DemandesRhClient lignes={r.lignes} />
    </>
  );
}
