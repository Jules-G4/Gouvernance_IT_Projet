/**
 * Tableau de bord manager (TB-01 à TB-13, CDC §5.4) : l'accueil de la « Vue manager ».
 * Composant d'affichage pur : toutes les données arrivent déjà calculées par le serveur (src/lib/tableau-de-bord/services.ts) ;
 * rien n'est calculé, filtré ni deviné ici. Ordre : bonjour, alertes, demandes à valider, périmètre, effectif, absents, jours, solde.
 * Le type de l'absence est affiché (D-151, RG-GTA-123 modifiée) ; jamais de commentaire ni de pièce jointe. Un seul grand Jules (le hero, ou l'équipe vide).
 */
import type { ReactNode } from "react";
import AValiderClient from "@/app/(app)/absences/a-valider/AValiderClient";
import { JulesHero, JulesState } from "@/components/jules/Jules";
import { Banniere, Carte, LienBouton, Repliable } from "@/components/ui/base";
import BoutonExport from "@/components/ui/BoutonExport";
import { Icone } from "@/components/ui/Icone";
import { jourEnToutesLettres } from "@/lib/absences/ecrans";
import { soldeTexte } from "@/lib/absences/messages";
import { ACCUEIL, ALT_JULES, EXPORT, TDB } from "@/lib/libelles";
import { dateComplete, dernierDuMois, premierDuMois } from "@/lib/tableau-de-bord/calculs";
import { urlTableau } from "@/lib/tableau-de-bord/liens";
import type { BlocAbsents, BlocAlertes, BlocEffectif, BlocSolde, TableauDeBord, TableauDeBordVide } from "@/lib/tableau-de-bord/services";
import { BlocErreur, BlocJoursClient, FiltrePerimetre, LienChiffres } from "./Interactifs";
import s from "./tdb.module.css";

const NB_SOLDES_VISIBLES = 3; // QTD-04 : 3 lignes puis « Voir les n autres »

function Alertes({ a }: { a: BlocAlertes | null }) {
  if (a === null) return <BlocErreur />;
  const visibles = a.soldesNegatifs.slice(0, NB_SOLDES_VISIBLES);
  const autres = a.soldesNegatifs.slice(NB_SOLDES_VISIBLES);
  const ligne = (x: BlocAlertes["soldesNegatifs"][number], i: number) => (
    <Banniere key={`${i}-${x.type}`} statut="info" icone="info">
      <p>{TDB.alerteSoldeNegatif(x.prenom, x.nom, x.type, soldeTexte(x.valeur))}</p>
    </Banniere>
  );
  // Le bloc n'existe pas quand il n'y a rien à signaler (pas de « Aucune alerte »). D-091 : les demandes en attente sont
  // dans la carte « À faire maintenant » ; ici restent les soldes négatifs nominatifs (RG-GTA-118).
  if (a.soldesNegatifs.length === 0) return null;
  return (
    <section className={s.alertes} aria-labelledby="titre-alertes" role="status">
      <h2 id="titre-alertes">{TDB.titreAlertes}</h2>
      {visibles.map(ligne)}
      {autres.length > 0 && (
        <Repliable resume={TDB.autresSoldesNegatifs(autres.length)}>
          <div className={s.autres}>{autres.map((x, i) => ligne(x, i + NB_SOLDES_VISIBLES))}</div>
        </Repliable>
      )}
    </section>
  );
}

/**
 * D-144 (retour d'Elsa PAYAN : retirer le bandeau « Ton équipe », redessiner) : une ligne de chiffres compacts.
 * Équipe (effectif du périmètre) et solde moyen CP / RTT de l'équipe (CDC §5.4, obligatoire, RG-GTA-117 inchangée).
 */
function Chiffres({ e, b, ligne, demandes }: { e: BlocEffectif; b: BlocSolde | null; ligne: boolean; demandes: number | null }) {
  const nonApplicable = b !== null && (b.cp === null || b.rtt === null || b.salaries === 0);
  return (
    <section className={s.chiffresEquipe} aria-labelledby="titre-solde">
      <h2 id="titre-solde" className="sr-only">{TDB.titreSolde}</h2>
      <ul className={s.tuilesEquipe}>
        {/* D-144 (retour d'Elsa PAYAN) : « Demandes à valider » (CDC §5.4) toujours présente, en tuile ; la liste Valider / Refuser suit dès qu'il y a une demande */}
        {demandes !== null && (
          <li className={demandes > 0 ? s.tuileAction : undefined} aria-labelledby="tuile-demandes">
            <span className={s.tuileValeur}>{demandes}</span>
            <span id="tuile-demandes" className={s.tuileLibelle}>{demandes > 1 ? "demandes à valider" : "demande à valider"}</span>
            {demandes > 0 ? <a href="#demandes-a-valider" className={s.tuileLien}>Voir les demandes</a> : <span className={s.tuileLibelle}>Rien en attente pour l&apos;instant</span>}
          </li>
        )}
        <li><span className={s.tuileValeur}>{e.personnes}</span><span className={s.tuileLibelle}>{e.personnes > 1 ? "personnes" : "personne"} · {ligne ? TDB.toutMaLigne : TDB.mesEquipes}</span></li>
        {b === null ? <li><BlocErreur /></li> : nonApplicable ? (
          <li><span className={s.tuileValeur}>—</span><span className={s.tuileLibelle}>{TDB.soldeNonApplicable}</span></li>
        ) : (
          <>
            <li><span className={s.tuileValeur}>{soldeTexte(b.cp!)}</span><span className={s.tuileLibelle}>solde moyen de CP</span></li>
            <li><span className={s.tuileValeur}>{soldeTexte(b.rtt!)}</span><span className={s.tuileLibelle}>solde moyen de RTT</span></li>
          </>
        )}
      </ul>
    </section>
  );
}

/** Le tableau lui-même (alertes de soldes, demandes à valider, périmètre, effectif, jours d'absence, solde). `agenda` : ancien emplacement du widget. */
function CorpsTableau({ donnees, semaine, agenda }: { donnees: TableauDeBord; semaine: string | null; agenda?: ReactNode }) {
  const ligne = donnees.perimetre === "ligne";
  return (
    <>
      <Alertes a={donnees.alertes} />
      {donnees.selecteurPerimetre && (
        <FiltrePerimetre perimetre={donnees.perimetre} semaine={semaine} annonce={TDB.annoncePerimetre(ligne, donnees.effectif.personnes)} />
      )}
      <Chiffres e={donnees.effectif} b={donnees.solde} ligne={ligne} demandes={donnees.demandes === null ? null : donnees.demandes.length} />
      {/* D-144 : la liste « Demandes à valider » (Valider / Refuser) suit la tuile dès qu'il y a une demande ; à 0, la tuile « 0 demande à valider » suffit */}
      {/* D-146 : encart identique à « Jours d'absence » */}
      {donnees.demandes === null ? <BlocErreur /> : donnees.demandes.length > 0 && <div className={s.carteJours}><AValiderClient cartes={donnees.demandes} remplacements={[]} repli={[]} rh={false} integre /></div>}
      {agenda}
      <div>
        {donnees.jours === null ? (
          <BlocErreur />
        ) : (
          <BlocJoursClient
            key={`${donnees.perimetre}-${donnees.jours.du}-${donnees.jours.au}-${JSON.stringify(donnees.jours.lignes)}`} jours={donnees.jours} perimetre={donnees.perimetre} ligneHierarchique={ligne}
            semaine={semaine} parDefaut={donnees.jours.du === premierDuMois(donnees.jours.du) && donnees.jours.au === dernierDuMois(donnees.jours.du)}
          />
        )}
      </div>
    </>
  );
}

export default function TableauDeBordManager({
  prenom, dateRef, donnees, semaine, recherche, agenda, carte, integre,
}: {
  prenom: string;
  dateRef: string;
  donnees: TableauDeBord | TableauDeBordVide;
  /** Semaine demandée dans l'adresse (pour la conserver quand on change de périmètre) ; null = semaine en cours. */
  semaine: string | null;
  /** Barre de recherche d'accueil (R-11), posée AVANT le bonjour (point d'entrée principal, D-083 point 3). */
  recherche?: ReactNode;
  /** Widget Agenda de l'accueil (D-078) : remplace l'ancien bloc « Absents de la semaine ». */
  agenda?: ReactNode;
  /** Carte « À faire maintenant » (D-091) : juste sous le bonjour ; remplace la ligne « demandes en attente » des alertes. */
  carte?: ReactNode;
  /**
   * Accueil copilote (D-094) : le bonjour, la recherche, la carte et l'agenda sont posés par l'accueil au-dessus ; ce composant ne montre plus
   * que le tableau (alertes de soldes, demandes à valider, périmètre, effectif, jours d'absence, solde), replié par l'accueil.
   */
  integre?: boolean;
}) {
  if (integre) {
    if (donnees.vide) return <Carte as="div"><h3>{TDB.equipeVideTitre}</h3><p>{TDB.equipeVideTexte}</p></Carte>; // TB-11, sans second grand Jules
    return <div className={s.page}><CorpsTableau donnees={donnees} semaine={semaine} /></div>;
  }
  if (donnees.vide) {
    // TB-11 : un seul grand Jules (l'état vide), aucun bloc à zéro, aucune moyenne, aucun export, aucune bannière
    return (
      <>
        <JulesState
          etat="vide" titre={TDB.equipeVideTitre} texte={TDB.equipeVideTexte} alt={ALT_JULES.ordiVide} niveauTitre={1}
        />
        {carte}
      </>
    );
  }
  const ligne = donnees.perimetre === "ligne";
  const nbDemandes = donnees.demandes?.length ?? donnees.alertes?.enAttente?.nombre ?? 0;
  return (
    <div className={s.page}>
      {recherche}
      <JulesHero
        surtitre={jourEnToutesLettres(dateRef).replace(/ \d{4}$/, "")}
        titre={ACCUEIL.salut(prenom)}
        texte={nbDemandes > 0 ? TDB.heroDemandes(nbDemandes) : TDB.heroRien}
        alt={ALT_JULES.coucou}
        actions={
          <>
            {nbDemandes > 0 && <LienBouton href="#demandes-a-valider">{TDB.voirLesDemandes(nbDemandes)}</LienBouton>}
          </>
        }
      />
      {carte}
      <CorpsTableau donnees={donnees} semaine={semaine} agenda={agenda} />
    </div>
  );
}
