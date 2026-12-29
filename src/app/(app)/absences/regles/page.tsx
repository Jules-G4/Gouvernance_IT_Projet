/**
 * Onglet « Règles » de « Temps et absences » (RG-GTA-223) : les règles appliquées, en trois phrases chacune, et l'accès à l'historique,
 * aux régularisations et à la délégation. Réservé au RH_ADMIN en vue RH. Texte d'explication : aucune donnée personnelle.
 */
import type { Metadata } from "next";
import Link from "next/link";
import AccesRefuse from "@/components/pages/AccesRefuse";
import OngletsTempsAbsences from "@/components/temps-absences/OngletsTempsAbsences";
import s from "@/components/temps-absences/temps-absences.module.css";
import { TA } from "@/lib/libelles-temps-travail";
import { ouvrirAbsences } from "../garde";

export const metadata: Metadata = { title: `${TA.regles} · ${TA.titre}` };

export default async function PageRegles() {
  const g = await ouvrirAbsences();
  if (!("ctx" in g)) return g.page;
  if (g.ctx.moi.profil !== "RH_ADMIN" || g.ctx.vue !== "rh") return <AccesRefuse />;
  return (
    <>
      <OngletsTempsAbsences actif="regles" aValider={null} />
      <ul className={s.gestion}>
        <li><Link href="/absences/regularisations">{TA.gestionLignes.regularisations}</Link></li>
        <li><Link href="/absences/delegation">{TA.gestionLignes.delegations}</Link></li>
        <li>
          <details className={s.regles}>
            <summary>{TA.gestionLignes.compteurs}</summary>
            <section>
              <h2>RTT au-delà de 35 h</h2>
              <p>À 35 h par semaine, aucune RTT n&apos;est acquise. Au-delà, les RTT annuels se calculent : (heures − 35) × 47 semaines ÷ (heures ÷ 5), arrondis au demi-jour, au prorata de la date d&apos;effet, et s&apos;ajoutent au solde RTT du fichier.</p>
            </section>
            <section>
              <h2>Congé N+1</h2>
              <p>Un congé posé sur l&apos;année suivante baisse le solde N+1 à la validation. Compteur réglé par le RH, sans acquisition légale.</p>
            </section>
            <section>
              <h2>Forfait jours</h2>
              <p>Les cadres sont au forfait jours par défaut (accord collectif et convention individuelle à cocher, sinon alerte). Les repos du forfait sont indicatifs : jours de l&apos;année − week-ends − 25 CP − fériés ouvrés − jours du forfait ; le solde RTT du fichier reste le solde réel.</p>
            </section>
          </details>
        </li>
      </ul>
    </>
  );
}
