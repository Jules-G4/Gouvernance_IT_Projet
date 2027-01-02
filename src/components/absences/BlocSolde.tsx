"use client";
/**
 * Bloc « Mes soldes » (RG-GTA-182, 188 ; retour de Marie-Lou du 14/12/2026) : un seul bloc avec CP, RTT et, s'il y a lieu, le solde N+1 (RG-GTA-190).
 * « Comprendre son solde » ouvre le choix de la date (31/12 par défaut) et la prise en compte des demandes en attente.
 * Aperçu calculé par une fonction pure sur MES demandes déjà lues par le serveur ; aucune écriture, aucune donnée d'autrui.
 */
import { useState } from "react";
import { Bouton, Carte } from "@/components/ui/base";
import ChampDateFr, { enFrancais } from "./ChampDateFr";
import { ECRAN, nombreJours, soldeTexte } from "@/lib/absences/ecrans";
import { LIBELLES_TYPES } from "@/lib/absences/messages";
import { soldeALaDate, type DemandeEnAttente } from "@/lib/absences/solde-a-date";
import type { DateIso } from "@/lib/absences/calendrier";
import s from "./absences.module.css";

export default function BlocSolde({ cp, rtt, cpN1, enAttente, aujourdhui, integre = false, mouvements }: { /** RG-GTA-201 : jours validés (pris) et en attente (réservés) par type, pour « Voir le détail ». Affichage seulement. */ mouvements?: { cp: { pris: number; reserve: number }; rtt: { pris: number; reserve: number } }; /** Rangé dans le panneau « Absences et congés » : pas de carte propre (RG-GTA-197). */ integre?: boolean; cp: number; rtt: number; cpN1: number; enAttente: DemandeEnAttente[]; /** Date du jour (serveur) : sans elle, pas de « Voir le détail ». */ aujourdhui?: DateIso }) {
  const [detail, setDetail] = useState(false);
  // RG-GTA-219 : « Solde au » recalcule les compteurs (solde du fichier moins mes demandes en attente jusqu'à la date) ; sans date : solde d'aujourd'hui.
  const [dateSolde, setDateSolde] = useState<DateIso | "">("");
  const jour = aujourdhui as DateIso | undefined;
  const auDate = dateSolde !== "" && jour !== undefined && dateSolde > jour ? dateSolde : "";
  // RG-GTA-241 : sans date, le compteur affiche le DISPONIBLE (solde du fichier moins les jours réservés par mes demandes en attente)
  const reserve = (type: "CP" | "RTT") => (mouvements ? (type === "CP" ? mouvements.cp.reserve : mouvements.rtt.reserve) : 0);
  const calc = (v: number, type: "CP" | "RTT") => (auDate ? soldeALaDate(v, type, enAttente, auDate, true) : Math.round((v - reserve(type)) * 10) / 10);
  const cpAffiche = calc(cp, "CP");
  const rttAffiche = calc(rtt, "RTT");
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
          {compteur(LIBELLES_TYPES.CP, cpAffiche, false, !auDate && reserve("CP") > 0 ? ECRAN.reserveCp(nombreJours(reserve("CP")), nombreJours(cp)) : undefined)}
          {compteur("RTT", rttAffiche, true, !auDate && reserve("RTT") > 0 ? ECRAN.reserveRtt(nombreJours(reserve("RTT")), nombreJours(rtt)) : undefined)}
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
                    <dd>{ECRAN.mouvementsLigne(soldeTexte(solde + m.pris), soldeTexte(m.pris), soldeTexte(m.reserve), soldeTexte(solde))}</dd>
                  </div>
                ))}
                {/* RG-GTA-226 : compteur de congé annuel N+1, réglé par le RH */}
                <div className={s.feuilleLigne}><dt>{ECRAN.soldeN1}</dt><dd>{soldeTexte(cpN1)}</dd></div>
              </dl>
            )}
            <label className={s.champDate} style={{ alignSelf: "start" }}>
              <span>{ECRAN.soldeAuDate}</span>
              <ChampDateFr valeur={auDate} onDate={(d) => setDateSolde(d)} />
            </label>
            {auDate ? (
              <p role="status" className="texte-2">
                {ECRAN.soldeAuTexte(enFrancais(auDate))}{cpAffiche === cp && rttAffiche === rtt ? ` ${ECRAN.soldeInchange}` : ""} <button type="button" onClick={() => setDateSolde("")} style={{ border: 0, background: "none", color: "var(--jules-action)", cursor: "pointer", font: "inherit", textDecoration: "underline" }}>{ECRAN.soldeRevenir}</button>
              </p>
            ) : null}
          </div>
        )}
      </div>
  );
  return integre ? <section aria-labelledby="titre-soldes">{corps}</section> : <Carte as="section" aria-labelledby="titre-soldes">{corps}</Carte>;
}
