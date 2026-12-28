"use client";
/**
 * Vues Semaine et Année du calendrier de « Mes absences » (RG-GTA-160, D-150). Affichage seulement : elles reçoivent les absences
 * de la personne connectée (déjà lues par le serveur pour elle), jamais celles d'une autre ; aucun calcul de durée ni de solde ici.
 * La vue Semaine permet de choisir une plage comme la vue Mois ; la vue Année est en lecture (QGR-01) : toucher un jour ouvre le mois.
 */
import { Icone } from "@/components/ui/Icone";
import ui from "@/components/ui/ui.module.css";
import { estFerie, estWeekEnd, JOURS_FERIES, type DateIso } from "@/lib/absences/calendrier";
import { ECRAN, dateFr, jourEnToutesLettres, nomMois } from "@/lib/absences/ecrans";
import { cellulesDuMois, codeDuJour, decalerAnnee, joursDeLaSemaine, marqueComplete, marqueDuJour, teletravailLeJour, type MarqueAbsence, type StatutMarque } from "@/lib/absences/vues";
import s from "./absences.module.css";

const CLASSE: Record<StatutMarque, string> = { validee: s.jourValidee, en_attente: s.jourAttente, brouillon: s.jourBrouillon };
const MARQUE_TEXTE: Record<StatutMarque, "marqueValidee" | "marqueAttente" | "marqueBrouillon"> = { validee: "marqueValidee", en_attente: "marqueAttente", brouillon: "marqueBrouillon" };
const LEGENDE: Record<StatutMarque, "legendeValidee" | "legendeAttente" | "legendeBrouillon"> = { validee: "legendeValidee", en_attente: "legendeAttente", brouillon: "legendeBrouillon" };

export function VueSemaine({ jour, debut, fin, premierJour, marques, peutChoisir, onChoisir, onSemaine, onAbsence }: {
  jour: DateIso; debut: DateIso | ""; fin: DateIso | ""; premierJour: DateIso; marques: MarqueAbsence[]; peutChoisir: boolean; onAbsence?: (m: MarqueAbsence) => void;
  onChoisir: (j: DateIso) => void; onSemaine: (n: number) => void;
}) {
  const jours = joursDeLaSemaine(jour);
  return (
    <div className={s.calendrier}>
      <div className={s.vueNav}>
        <button type="button" className={ui.boutonIcone} onClick={() => onSemaine(-1)} aria-label={ECRAN.semainePrecedente}><Icone nom="retour" /></button>
        <h3 aria-live="polite">{ECRAN.periodeSemaine(dateFr(jours[0]), dateFr(jours[6]))}</h3>
        <button type="button" className={ui.boutonIcone} onClick={() => onSemaine(1)} aria-label={ECRAN.semaineSuivante}><span className={s.flecheSuivante}><Icone nom="retour" /></span></button>
      </div>
      <div className={s.semaineJours} role="group" aria-label={ECRAN.vueSemaine}>
        {jours.map((j) => {
          const ferie = estFerie(j);
          const we = estWeekEnd(j);
          const marque = ferie || we ? undefined : marqueDuJour(j, marques);
          const borne = j === debut || j === fin;
          const inclus = Boolean(debut && fin && j > debut && j < fin);
          const tt = Boolean(marque) && teletravailLeJour(j, marques);
          const classes = [s.jour, marque && CLASSE[marque], tt && s.jourTeletravail, tt && marque === "en_attente" && s.jourTeletravailAttente, we && s.jourWeekEnd, ferie && s.jourFerie, inclus && s.jourInclus, borne && s.jourBorne].filter(Boolean).join(" ");
          const ouvrable = marque ? Boolean(onAbsence) : peutChoisir && j >= premierJour;
          return (
            <button
              key={j} type="button" className={classes} disabled={!ouvrable} aria-pressed={borne || inclus}
              aria-label={`${jourEnToutesLettres(j)}${ferie ? `, férié, ${JOURS_FERIES[j]}` : ""}${marque ? `, ${tt ? ECRAN.marqueTeletravail + ", " : ""}${ECRAN[LEGENDE[marque]].toLowerCase()}` : ""}`}
              onClick={() => { const m = marque ? marqueComplete(j, marques) : undefined; if (m && onAbsence) onAbsence(m); else onChoisir(j); }}
            >
              <span className={s.nomJour}>{jourEnToutesLettres(j).split(" ")[0]}</span>
              <span className={s.numero}>{Number(j.slice(8, 10))}</span>
              {marque && !tt && codeDuJour(j, marques) && <span className={s.codeType}>{codeDuJour(j, marques)}</span>}
              {ferie ? <span className={s.petit}>{ECRAN.jourFerie}</span> : marque ? <span className={s.petit}>{tt ? ECRAN.marqueTeletravail : ECRAN[MARQUE_TEXTE[marque]]}</span> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function VueAnnee({ annee, marques, onAnnee, onMois, debut = "", fin = "", premierJour = "2026-01-01" as DateIso, peutChoisir = false, onChoisir = () => {}, onAbsence }: { annee: number; marques: MarqueAbsence[]; onAnnee: (n: number) => void; onMois: (premierDuMois: DateIso) => void; debut?: DateIso | ""; fin?: DateIso | ""; premierJour?: DateIso; peutChoisir?: boolean; onChoisir?: (j: DateIso) => void; onAbsence?: (m: MarqueAbsence) => void }) {
  return (
    <div className={s.calendrier}>
      <div className={s.vueNav}>
        <button type="button" className={ui.boutonIcone} onClick={() => onAnnee(-1)} aria-label={ECRAN.anneePrecedente}><Icone nom="retour" /></button>
        <h3 aria-live="polite">{annee}</h3>
        <button type="button" className={ui.boutonIcone} onClick={() => onAnnee(1)} aria-label={ECRAN.anneeSuivante}><span className={s.flecheSuivante}><Icone nom="retour" /></span></button>
      </div>
      <p className={s.legende}>{ECRAN.vueAnneeAide}</p>
      <div className={s.anneeGrille}>
        {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
          const premier: DateIso = `${annee}-${String(m).padStart(2, "0")}-01`;
          return (
            <div key={m} className={s.miniMois}>
              <h3><button type="button" className={s.lienMois} onClick={() => onMois(premier)} aria-label={ECRAN.voirCeMois(nomMois(annee, m))}>{nomMois(annee, m)}</button></h3>
              <div className={s.grilleMois}>
                {cellulesDuMois(annee, m).map((j, i) => {
                  if (!j) return <span key={`v${i}`} />;
                  const ferie = estFerie(j);
                  const we = estWeekEnd(j);
                  const marque = ferie || we ? undefined : marqueDuJour(j, marques);
                  const tt = Boolean(marque) && teletravailLeJour(j, marques);
                  const borne = j === debut || j === fin;
                  const inclus = Boolean(debut && fin && j > debut && j < fin);
                  const classes = [s.miniJour, marque && CLASSE[marque], tt && s.jourTeletravail, tt && marque === "en_attente" && s.jourTeletravailAttente, ferie && s.miniFerie, we && s.miniWeekEnd, inclus && s.jourInclus, borne && s.jourBorne].filter(Boolean).join(" ");
                  const libelle = `${jourEnToutesLettres(j)}${ferie ? ", férié" : ""}${marque ? `, ${codeDuJour(j, marques) ?? ""} ${ECRAN[LEGENDE[marque]].toLowerCase()}` : ""}`;
                  // RG-GTA-200 : en vue Année aussi, on touche un jour libre pour le choisir (comme en vue Mois) et une absence pour son détail
                  const actif = marque ? Boolean(onAbsence) : peutChoisir && !ferie && !we && j >= premierJour;
                  if (!actif) return <span key={j} className={classes} aria-label={libelle}>{Number(j.slice(8, 10))}</span>;
                  return (
                    <button key={j} type="button" className={`${classes} ${s.miniJourBouton}`} aria-label={libelle} aria-pressed={borne || inclus}
                      onClick={() => { const m = marque ? marqueComplete(j, marques) : undefined; if (m && onAbsence) onAbsence(m); else onChoisir(j); }}>{Number(j.slice(8, 10))}</button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
