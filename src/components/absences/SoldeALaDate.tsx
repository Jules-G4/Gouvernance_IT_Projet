"use client";
/**
 * « Mon solde au … » (RG-GTA-182) : date au choix (31/12 par défaut), case « Inclure mes demandes en attente ».
 * Aperçu calculé par une fonction pure sur MES demandes déjà lues par le serveur ; aucune écriture, aucune donnée d'autrui.
 */
import { useState } from "react";
import { Carte, Champ, Choix } from "@/components/ui/base";
import { ECRAN, soldeTexte } from "@/lib/absences/ecrans";
import { LIBELLES_TYPES } from "@/lib/absences/messages";
import { dateParDefaut, soldeALaDate, type DemandeEnAttente } from "@/lib/absences/solde-a-date";
import type { DateIso } from "@/lib/absences/calendrier";
import s from "./absences.module.css";

export default function SoldeALaDate({ cp, rtt, enAttente, aujourdhui }: { cp: number; rtt: number; enAttente: DemandeEnAttente[]; aujourdhui: DateIso }) {
  const [date, setDate] = useState<DateIso>(dateParDefaut(aujourdhui));
  const [inclure, setInclure] = useState(false);
  const valide = /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= aujourdhui;
  return (
    <Carte as="section" aria-labelledby="titre-solde-date">
      <div className={s.pileSerree}>
        <h2 id="titre-solde-date">{ECRAN.soldeAuTitre}</h2>
        <Champ id="solde-date" type="date" libelle={ECRAN.soldeAuDate} value={date} min={aujourdhui} onChange={(e) => setDate(e.target.value as DateIso)} />
        <Choix checked={inclure} onChange={(e) => setInclure(e.target.checked)}>{ECRAN.soldeInclureDemandes}</Choix>
        {valide ? (
          <p role="status">
            <strong>{LIBELLES_TYPES.CP} : {soldeTexte(soldeALaDate(cp, "CP", enAttente, date, inclure))}</strong>
            {" · "}
            <strong>RTT : {soldeTexte(soldeALaDate(rtt, "RTT", enAttente, date, inclure))}</strong>
          </p>
        ) : <p role="status" className="texte-2">{ECRAN.soldeDateInvalide}</p>}
        <p className="texte-2">{ECRAN.soldeSansAcquisition}</p>
      </div>
    </Carte>
  );
}
