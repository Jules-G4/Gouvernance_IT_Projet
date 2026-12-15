"use client";
/**
 * Bloc « Mes soldes » (RG-GTA-182, 188 ; retour de Marie-Lou du 14/12/2026) : un seul bloc avec CP, RTT et, s'il y a lieu, le solde N+1 (RG-GTA-190).
 * « Voir le détail » ouvre le choix de la date (31/12 par défaut) et la prise en compte des demandes en attente.
 * Aperçu calculé par une fonction pure sur MES demandes déjà lues par le serveur ; aucune écriture, aucune donnée d'autrui.
 */
import { useState } from "react";
import { Bouton, Carte, Champ, Choix } from "@/components/ui/base";
import { ECRAN, soldeTexte } from "@/lib/absences/ecrans";
import { LIBELLES_TYPES } from "@/lib/absences/messages";
import { dateParDefaut, soldeALaDate, type DemandeEnAttente } from "@/lib/absences/solde-a-date";
import type { DateIso } from "@/lib/absences/calendrier";
import s from "./absences.module.css";

export default function BlocSolde({ cp, rtt, cpN1, enAttente, aujourdhui, integre = false }: { /** Rangé dans le panneau « Absences et congés » : pas de carte propre (RG-GTA-197). */ integre?: boolean; cp: number; rtt: number; cpN1: number; enAttente: DemandeEnAttente[]; /** Date du jour (serveur) : sans elle, pas de « Voir le détail ». */ aujourdhui?: DateIso }) {
  const [detail, setDetail] = useState(false);
  const [date, setDate] = useState<DateIso>(dateParDefaut(aujourdhui ?? "2026-01-01" as DateIso));
  const [inclure, setInclure] = useState(false);
  const valide = /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= (aujourdhui ?? date);
  const compteur = (titre: string, v: number, note?: string) => (
    <div className={s.soldeCompteur}>
      <span className={s.soldeCompteurTitre}>{titre}</span>
      <span className={`${s.soldeChiffre} ${v < 0 ? s.soldeNegatif : ""}`}>{soldeTexte(v)}</span>
      <span className="texte-2">{v < 0 ? ECRAN.soldeNegatif : note ?? ""}</span>
    </div>
  );
  const corps = (
      <div className={s.soldeDetail}>
        <h2 id="titre-soldes">{ECRAN.soldesTitre}</h2>
        <div className={s.soldeGrille}>
          {compteur(LIBELLES_TYPES.CP, cp)}
          {compteur("RTT", rtt)}
          {cpN1 !== 0 && compteur(ECRAN.soldeN1, cpN1, ECRAN.soldeN1Note)}
        </div>
        {aujourdhui && <div>
          <Bouton type="button" variante="discret" aria-expanded={detail} aria-controls="solde-detail" onClick={() => setDetail((o) => !o)}>{detail ? ECRAN.masquerDetail : ECRAN.voirDetail}</Bouton>
        </div>}
        {aujourdhui && detail && (
          <div id="solde-detail" className={s.pileSerree}>
            <Champ id="solde-date" type="date" libelle={ECRAN.soldeAuDate} aide={null as never} value={date} min={aujourdhui} onChange={(e) => setDate(e.target.value as DateIso)} />
            <Choix checked={inclure} onChange={(e) => setInclure(e.target.checked)}>{ECRAN.soldeInclureDemandes}</Choix>
            {valide ? (
              <p role="status">
                <strong>{LIBELLES_TYPES.CP} : {soldeTexte(soldeALaDate(cp, "CP", enAttente, date, inclure))}</strong>
                {" · "}
                <strong>RTT : {soldeTexte(soldeALaDate(rtt, "RTT", enAttente, date, inclure))}</strong>
              </p>
            ) : <p role="status" className="texte-2">{ECRAN.soldeDateInvalide}</p>}
          </div>
        )}
      </div>
  );
  return integre ? <section aria-labelledby="titre-soldes">{corps}</section> : <Carte as="section" aria-labelledby="titre-soldes">{corps}</Carte>;
}
