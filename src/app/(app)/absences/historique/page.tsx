/**
 * Onglet « Historique » (D-116 B) : « Mes décisions » et « Demandes d'absence » réunis (mêmes données, mêmes droits, même export).
 * RH_ADMIN (vue RH) et MANAGER (vue manager) seulement : toute autre personne reçoit le refus habituel ; le droit est relu côté serveur par les
 * deux lectures (mesDecisions, listerDemandes). Les anciennes adresses /absences/mes-decisions et /absences/demandes redirigent ici.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import s from "@/components/absences/absences.module.css";
import { ECRAN } from "@/lib/absences/ecrans";
import { listerDemandes } from "@/lib/absences/export";
import { compterAValider, mesDecisions } from "@/lib/absences/services";
import { ouvrirAbsences, pageErreur } from "../garde";
import OngletsAbsences, { delegationVisible } from "../OngletsAbsences";
import DemandesClient from "../demandes/DemandesClient";
import TableauDecisions from "./TableauDecisions";

export const metadata: Metadata = { title: ECRAN.titreOngletHistorique };

export default async function PageHistorique() {
  const g = await ouvrirAbsences();
  if (!("ctx" in g)) return g.page;
  let decisions;
  let demandes;
  let n = 0;
  try {
    decisions = await mesDecisions(g.ctx);
    demandes = await listerDemandes(g.ctx);
    if (decisions.statut === "ok" && demandes.statut === "ok") n = await compterAValider(g.ctx);
  } catch (e) {
    return pageErreur(e);
  }
  if (decisions.statut !== "ok" || demandes.statut !== "ok") return <AccesRefuse />;
  return (
    <>
      <OngletsAbsences actif="historique" role={g.ctx.moi.profil} vue={g.ctx.vue} aValider={n} delegation={delegationVisible(g.ctx)} />
      <div className={s.pile}>
        <h1>{ECRAN.ongletHistorique}</h1>
        <section className={s.pile} aria-labelledby="hist-decisions">
          <h2 id="hist-decisions">{ECRAN.mesDecisions}</h2>
          <TableauDecisions lignes={decisions.lignes} />
        </section>
        <DemandesClient niveau={demandes.niveau} lignes={demandes.lignes} integre />
      </div>
    </>
  );
}
