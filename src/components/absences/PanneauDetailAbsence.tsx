"use client";
/**
 * Détail d'une absence déjà posée (RG-GTA-200, retour de Marie-Lou : « si on appuie sur une absence dans le calendrier, la fenêtre à droite s'ouvre pour voir le détail »).
 * Affichage seulement : la personne ne voit que SES absences (déjà lues par le serveur pour elle) ; le lien « Voir le détail » ouvre la page de la demande,
 * dont l'accès reste contrôlé côté serveur. Mêmes cotes que le panneau de demande (RG-GTA-199).
 */
import { LienBouton } from "@/components/ui/base";
import { ECRAN, dateFr, dureeCourte } from "@/lib/absences/ecrans";
import type { MarqueAbsence } from "@/lib/absences/vues";
import s from "./absences.module.css";

const STATUT = { validee: "legendeValidee", en_attente: "legendeAttente", brouillon: "legendeBrouillon" } as const;

export default function PanneauDetailAbsence({ marque, onFermer }: { marque: MarqueAbsence; onFermer: () => void }) {
  const periode = marque.debut === marque.fin ? dateFr(marque.debut) : ECRAN.panneauDuDebutAuFin(dateFr(marque.debut), dateFr(marque.fin));
  return (
    <aside className={s.panneau} aria-labelledby="titre-detail-absence">
      <div className={s.feuille}>
        <div className={s.feuilleContenu}>
          <div className={s.panneauEntete}>
            <h3 id="titre-detail-absence" className={s.feuilleTitre} style={{ flex: 1 }}>{ECRAN.detailTitre}</h3>
            <button type="button" className={s.feuilleFermer} onClick={onFermer} aria-label={ECRAN.panneauFermer}>
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <dl className={s.feuilleDetail}>
            {marque.libelle && <div className={s.feuilleLigne}><dt>{ECRAN.detailType}</dt><dd>{marque.libelle}</dd></div>}
            <div className={s.feuilleLigne}><dt>{ECRAN.detailPeriode}</dt><dd>{periode}</dd></div>
            {typeof marque.duree === "number" && <div className={s.feuilleLigne}><dt>{ECRAN.detailLaDuree}</dt><dd>{dureeCourte(marque.duree)}</dd></div>}
            <div className={s.feuilleLigne}><dt>{ECRAN.detailStatut}</dt><dd>{ECRAN[STATUT[marque.statut]]}</dd></div>
          </dl>
          {marque.statut === "brouillon" ? <p className="texte-2">{ECRAN.detailBrouillon}</p> : marque.id && <LienBouton href={`/absences/demande/${marque.id}`}>{ECRAN.voirDetail}</LienBouton>}
        </div>
      </div>
    </aside>
  );
}
