"use client";
/**
 * Calendrier de « Mes absences » (retour d'Elsa, D-099) : mes absences validées, en attente et brouillons, les fériés et les week-ends, avec la légende.
 * Le composant Calendrier existant est réutilisé tel quel. Choisir un jour libre (ou une plage) propose « Faire une demande d'absence » : le lien ouvre le formulaire
 * existant avec les dates en valeurs de départ ; aucun calcul ici (durée, solde et chevauchements restent ceux du serveur).
 * Il ne reçoit que les absences de la personne connectée (déjà lues par le serveur pour elle) : jamais de données de l'équipe.
 */
import { useState } from "react";
import { LienBouton } from "@/components/ui/base";
import { ECRAN, dateFr } from "@/lib/absences/ecrans";
import type { DateIso } from "@/lib/absences/calendrier";
import Calendrier from "./Calendrier";
import s from "./absences.module.css";

export type MarqueAbsence = { debut: DateIso; fin: DateIso; statut: "validee" | "en_attente" | "brouillon" };

export default function CalendrierMesAbsences({ marques, aujourdhui, peutPoser }: { marques: MarqueAbsence[]; aujourdhui: DateIso; peutPoser: boolean }) {
  const [debut, setDebut] = useState<DateIso | "">("");
  const [fin, setFin] = useState<DateIso | "">("");
  const f = fin || debut;
  return (
    <section className={s.pile} aria-labelledby="titre-calendrier" id="calendrier">
      <h2 id="titre-calendrier">{ECRAN.calendrierTitre}</h2>
      {peutPoser && <p className="texte-2">{ECRAN.calendrierAide}</p>}
      <div>
        <Calendrier
          debut={debut} fin={fin} premierJour={aujourdhui} aujourdhui={aujourdhui} marques={marques}
          onChange={(a, b) => { if (peutPoser) { setDebut(a); setFin(b); } }}
        />
      </div>
      {peutPoser && debut && (
        <div className={s.actionPoser} role="status">
          <LienBouton href={`/absences/nouvelle?debut=${debut}&fin=${f}`} icone="ajouter">{ECRAN.poserCes(dateFr(debut), dateFr(f as string))}</LienBouton>
        </div>
      )}
    </section>
  );
}
