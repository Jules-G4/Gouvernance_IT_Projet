"use client";
/**
 * Bloc « Mes soldes » (RG-GTA-182, 188 ; retour de Marie-Lou du 14/12/2026) : un seul bloc avec CP, RTT et, s'il y a lieu, le solde N+1 (RG-GTA-190).
 * « Comprendre son solde » ouvre le choix de la date (31/12 par défaut) et la prise en compte des demandes en attente.
 * Aperçu calculé par une fonction pure sur MES demandes déjà lues par le serveur ; aucune écriture, aucune donnée d'autrui.
 */
import { useState } from "react";
import { Bouton, Carte, Champ, Choix } from "@/components/ui/base";
import { ECRAN, nombreJours, soldeTexte } from "@/lib/absences/ecrans";
import { LIBELLES_TYPES } from "@/lib/absences/messages";
import { dateParDefaut, soldeALaDate, type DemandeEnAttente } from "@/lib/absences/solde-a-date";
import type { DateIso } from "@/lib/absences/calendrier";
import s from "./absences.module.css";

export default function BlocSolde({ cp, rtt, cpN1, enAttente, aujourdhui, integre = false, mouvements }: { /** RG-GTA-201 : jours validés (pris) et en attente (réservés) par type, pour « Voir le détail ». Affichage seulement. */ mouvements?: { cp: { pris: number; reserve: number }; rtt: { pris: number; reserve: number } }; /** Rangé dans le panneau « Absences et congés » : pas de carte propre (RG-GTA-197). */ integre?: boolean; cp: number; rtt: number; cpN1: number; enAttente: DemandeEnAttente[]; /** Date du jour (serveur) : sans elle, pas de « Voir le détail ». */ aujourdhui?: DateIso }) {
  const [detail, setDetail] = useState(false);
  const [date, setDate] = useState<DateIso>(dateParDefaut(aujourdhui ?? "2026-01-01" as DateIso));
  const [inclure, setInclure] = useState(false);
  const valide = /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= (aujourdhui ?? date);
  // Maquette de Marie-Lou (RG-GTA-198) : chaque solde dans un rond, le nom dessous ; solde négatif : rond rouge ET mot « solde négatif »
  const compteur = (titre: string, v: number, secondaire: boolean, note?: string) => (
    <div className={s.soldeCompteur}>
      <span className={`${s.soldeRond} ${secondaire ? s.soldeRondDoux : ""} ${v < 0 ? s.soldeRondNegatif : ""}`}>
        <span className={s.soldeChiffre}>{v < 0 ? "−" : ""}{nombreJours(Math.abs(v))}</span>
        <span className={s.soldeUnite}>{ECRAN.jours}</span>
      </span>
      <span className={s.soldeCompteurTitre}>{titre}</span>
      {(v < 0 || note) && <span className="texte-2">{v < 0 ? ECRAN.soldeNegatif : note}</span>}
    </div>
  );
  const corps = (
      <div className={s.soldeDetail}>
        <h2 id="titre-soldes" className="sr-only">{ECRAN.soldesTitre}</h2>
        <div className={s.soldeGrille}>
          {compteur(LIBELLES_TYPES.CP, cp, false)}
          {compteur("RTT", rtt, true)}
          {cpN1 !== 0 && compteur(ECRAN.soldeN1, cpN1, true, ECRAN.soldeN1Note)}
        </div>
        {aujourdhui && <div>
          <Bouton type="button" variante="secondaire" compact aria-expanded={detail} aria-controls="solde-detail" onClick={() => setDetail((o) => !o)}>{detail ? ECRAN.masquerDetail : ECRAN.comprendreSolde}</Bouton>
        </div>}
        {aujourdhui && detail && (
          <div id="solde-detail" className={s.pileSerree}>
            {mouvements && (
              <dl className={s.feuilleDetail} aria-label={ECRAN.mouvementsTitre}>
                {([["CP", LIBELLES_TYPES.CP, cp, mouvements.cp], ["RTT", "RTT", rtt, mouvements.rtt]] as const).map(([k, nom, solde, m]) => (
                  <div key={k} className={s.feuilleLigne}>
                    <dt>{nom}</dt>
                    <dd>{ECRAN.mouvementsLigne(soldeTexte(solde), soldeTexte(m.pris), soldeTexte(m.reserve))}</dd>
                  </div>
                ))}
              </dl>
            )}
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
