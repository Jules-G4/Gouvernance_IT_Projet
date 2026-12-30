"use client";
/**
 * Calendrier de « Mes absences » (retour d'Elsa, D-099) : mes absences validées, en attente et brouillons, les fériés et les week-ends, avec la légende.
 * Le composant Calendrier existant est réutilisé tel quel. Choisir un jour libre (ou une plage) propose « Faire une demande d'absence » : le lien ouvre le formulaire
 * existant avec les dates en valeurs de départ ; aucun calcul ici (durée, solde et chevauchements restent ceux du serveur).
 * Vues Semaine / Mois (par défaut) / Année (RG-GTA-160, D-150) : le choix n'est qu'un affichage, rien n'est envoyé au serveur.
 * Maquette de Marie-Lou (16/12/2026, RG-GTA-198) : carte blanche, onglets Semaine / Mois / Année, « Aller à une date » et « Aujourd'hui », un seul mois,
 * légende repliée. Rien de tout cela n'est envoyé au serveur (affichage seulement).
 * Il ne reçoit que les absences de la personne connectée (déjà lues par le serveur pour elle) : jamais de données de l'équipe.
 */
import { useRef, useState, type ReactNode } from "react";
import { Carte, LienBouton } from "@/components/ui/base";
import PanneauDemande, { type DonneesPanneau } from "./PanneauDemande";
import { ECRAN, dateFr } from "@/lib/absences/ecrans";
import { DATE_MAX, DATE_MIN, type DateIso } from "@/lib/absences/calendrier";
import { decalerAnnee, decalerSemaine, VUE_PAR_DEFAUT, VUES, type MarqueAbsence, type VueCalendrier } from "@/lib/absences/vues";
import PanneauDetailAbsence from "./PanneauDetailAbsence";
import ChampDateFr from "./ChampDateFr";
import Calendrier from "./Calendrier";
import { VueAnnee, VueSemaine } from "./VuesCalendrier";
import s from "./absences.module.css";

export type { MarqueAbsence };

export default function CalendrierMesAbsences({ marques, aujourdhui, peutPoser, panneau, soldes, demandeOuverte = false, onDemandeFermee }: { marques: MarqueAbsence[]; aujourdhui: DateIso; peutPoser: boolean; /** Données du panneau latéral (RG-GTA-185) ; absentes : lien vers le formulaire complet. */ panneau?: DonneesPanneau; /** Bloc « Mes soldes », rangé au-dessus du panneau dans la colonne de droite (RG-GTA-196). */ soldes?: ReactNode; /** Ouvre le panneau sans jour choisi (bouton « Faire une demande d'absence »). */ demandeOuverte?: boolean; onDemandeFermee?: (envoyee: boolean, texte?: string) => void }) {
  const [debut, setDebut] = useState<DateIso | "">("");
  const [fin, setFin] = useState<DateIso | "">("");
  const [detail, setDetail] = useState<MarqueAbsence | null>(null); // RG-GTA-200 : absence touchée dans le calendrier
  const ouvrirDetail = (m: MarqueAbsence) => { setDebut(""); setFin(""); setDetail(m); };
  const f = fin || debut;
  const [vue, setVue] = useState<VueCalendrier>(VUE_PAR_DEFAUT);
  const [jourSemaine, setJourSemaine] = useState<DateIso>(aujourdhui);
  const [annee, setAnnee] = useState(() => Number(aujourdhui.slice(0, 4)));
  const [moisDepart, setMoisDepart] = useState<DateIso | undefined>(undefined);
  const [cleMois, setCleMois] = useState(0);
  // « Aller à une date » et « Aujourd'hui » : un simple déplacement d'affichage, jamais une sélection de jours
  // RG-GTA-219 : le champ suit le jour cliqué ; une date saisie ou choisie amène au bon mois et sélectionne le jour (si la personne peut poser)
  const [dateChamp, setDateChamp] = useState<DateIso>(aujourdhui);
  const allerA = (d: DateIso | "", selectionner = false) => {
    if (!d || d < DATE_MIN || d > DATE_MAX) return;
    setDateChamp(d);
    if (selectionner && peutPoser && d >= ((panneau ? DATE_MIN : aujourdhui) as string)) { setDetail(null); setDebut(d); setFin(""); }
    setMoisDepart(d); setCleMois((n) => n + 1); setJourSemaine(d); setAnnee(Number(d.slice(0, 4)));
  };
  const onglets = useRef<(HTMLButtonElement | null)[]>([]);
  const LIBELLE: Record<VueCalendrier, string> = { semaine: ECRAN.vueSemaine, mois: ECRAN.vueMois, annee: ECRAN.vueAnnee };
  const panneauVisible = Boolean(panneau && peutPoser && (debut || demandeOuverte) && !detail);
  const fermerPanneau = (envoyee = false, texte?: string) => { setDebut(""); setFin(""); onDemandeFermee?.(envoyee, texte); };
  const choisir = (j: DateIso) => {
    if (!peutPoser) return;
    setDetail(null);
    setDateChamp(j);
    if (!debut || (debut && fin) || j < debut) { setDebut(j); setFin(""); } else setFin(j);
  };
  const clavier = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const k = (i + d + VUES.length) % VUES.length;
    setVue(VUES[k]);
    onglets.current[k]?.focus();
  };
  return (
    <Carte as="section" className={`${s.pile} ${s.calGta}`} aria-labelledby="titre-calendrier" id="calendrier">
      <h2 id="titre-calendrier">{ECRAN.calendrierTitre}</h2>
      <div className={s.barreCalendrier}>
      <div className={s.vues} role="tablist" aria-label={ECRAN.vueEtiquette}>
        {VUES.map((v, i) => (
          <button
            key={v} type="button" role="tab" id={`vue-${v}`} ref={(el) => { onglets.current[i] = el; }} className={s.vueOnglet}
            aria-selected={vue === v} tabIndex={vue === v ? 0 : -1} onClick={() => setVue(v)} onKeyDown={(e) => clavier(e, i)}
          >{LIBELLE[v]}</button>
        ))}
      </div>
      <div className={s.allerA}>
        <div className={s.champDate} role="group" aria-label={ECRAN.allerADate}>
          <ChampDateFr valeur={dateChamp} onDate={(d) => allerA(d, true)} />
        </div>
        <button type="button" className={s.boutonAujourdhui} onClick={() => { allerA(aujourdhui); setDebut(""); setFin(""); setDetail(null); }}>{ECRAN.aujourdhuiBouton}</button>
      </div>
      </div>
      <div className={soldes || panneauVisible || detail ? s.avecPanneau : undefined}>
      <div role="tabpanel" aria-labelledby={`vue-${vue}`}>
        {vue === "mois" && (
          <Calendrier
            key={`${moisDepart ?? "mois"}-${cleMois}`} unSeulMois debut={debut} fin={fin} premierJour={peutPoser && panneau ? DATE_MIN as DateIso : aujourdhui} aujourdhui={aujourdhui} marques={marques} moisDepart={moisDepart}
            onAbsence={ouvrirDetail} onChange={(a, b) => { if (peutPoser) { setDetail(null); setDebut(a); setFin(b); if (a) setDateChamp(a as DateIso); } }}
          />
        )}
        {vue === "semaine" && (
          <VueSemaine
            jour={jourSemaine} debut={debut} fin={fin} premierJour={peutPoser && panneau ? DATE_MIN as DateIso : aujourdhui} marques={marques} peutChoisir={peutPoser}
            onChoisir={choisir} onAbsence={ouvrirDetail} onSemaine={(n) => setJourSemaine((j) => decalerSemaine(j, n))}
          />
        )}
        {vue === "annee" && (
          <VueAnnee annee={annee} marques={marques} debut={debut} fin={fin} premierJour={peutPoser && panneau ? DATE_MIN as DateIso : aujourdhui} peutChoisir={peutPoser} onChoisir={choisir} onAbsence={ouvrirDetail} onAnnee={(n) => setAnnee((a) => decalerAnnee(a, n))} onMois={(premier) => { setMoisDepart(premier); setVue("mois"); }} />
        )}
      </div>
      {(soldes || panneauVisible || detail) && (
        <div className={s.colonneDroite}>
          {soldes}
          {detail && <PanneauDetailAbsence marque={detail} onFermer={() => setDetail(null)} />}
          {panneauVisible && panneau && (
            <PanneauDemande debut={debut} fin={f as DateIso | ""} donnees={panneau} aujourdhui={aujourdhui} onFermer={() => fermerPanneau()} onFait={(texte) => fermerPanneau(true, texte)} onPeriode={(a, b) => { setDetail(null); setDebut(a); setFin(b); if (a) setDateChamp(a); }} />
          )}
        </div>
      )}
      </div>
      {peutPoser && debut && !panneau && (
        <div className={s.actionPoser} role="status">
          <LienBouton href={`/absences/nouvelle?debut=${debut}&fin=${f}`} icone="ajouter">{ECRAN.poserCes(dateFr(debut), dateFr(f as string))}</LienBouton>
        </div>
      )}
      <details className={s.legendeRepliee}>
        <summary>{ECRAN.afficherLegende}</summary>
        <ul className={s.legendeListeGta}>
          <li><span className={`${s.echGta} ${s.jourValidee}`} aria-hidden="true" />{ECRAN.legendeValidee}</li>
          <li><span className={`${s.echGta} ${s.jourAttente}`} aria-hidden="true" />{ECRAN.legendeAttente}</li>
          <li><span className={`${s.echGta} ${s.jourBrouillon}`} aria-hidden="true" />{ECRAN.legendeBrouillon}</li>
          <li><span className={`${s.echGta} ${s.jourTeletravail}`} aria-hidden="true" />{ECRAN.marqueTeletravail.charAt(0).toUpperCase() + ECRAN.marqueTeletravail.slice(1)}</li>
          <li><span className={`${s.echGta} ${s.jourFerie}`} aria-hidden="true" />{ECRAN.legendeFerie}</li>
          <li><span className={`${s.echGta} ${s.jourWeekEnd}`} aria-hidden="true" />{ECRAN.legendeWeekEnd}</li>
        </ul>
      </details>
    </Carte>
  );
}
