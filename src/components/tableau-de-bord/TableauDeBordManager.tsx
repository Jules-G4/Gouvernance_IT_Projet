/**
 * Tableau de bord manager (TB-01 à TB-13, CDC §5.4) : l'accueil de la « Vue manager ».
 * Composant d'affichage pur : toutes les données arrivent déjà calculées par le serveur (src/lib/tableau-de-bord/services.ts) ;
 * rien n'est calculé, filtré ni deviné ici. Ordre : bonjour, alertes, demandes à valider, périmètre, effectif, absents, jours, solde.
 * « Absent(e) » pour tous les types : l'écran ne reçoit aucun type d'absence (RG-GTA-123). Un seul grand Jules (le hero, ou l'équipe vide).
 */
import type { ReactNode } from "react";
import AValiderClient from "@/app/(app)/absences/a-valider/AValiderClient";
import { JulesHero, JulesState } from "@/components/jules/Jules";
import { Banniere, Bouton, LienBouton, Repliable, Tableau } from "@/components/ui/base";
import BoutonExport from "@/components/ui/BoutonExport";
import { Icone } from "@/components/ui/Icone";
import { jourEnToutesLettres } from "@/lib/absences/ecrans";
import { soldeTexte } from "@/lib/absences/messages";
import { ACCUEIL, ALT_JULES, EXPORT, TDB } from "@/lib/libelles";
import { dateComplete } from "@/lib/tableau-de-bord/calculs";
import { urlTableau } from "@/lib/tableau-de-bord/liens";
import type { BlocAbsents, BlocAlertes, BlocEffectif, BlocSolde, TableauDeBord, TableauDeBordVide } from "@/lib/tableau-de-bord/services";
import { BlocErreur, BlocJoursClient, BoutonVueCollaborateur, FiltrePerimetre, LienChiffres } from "./Interactifs";
import s from "./tdb.module.css";

const NB_SOLDES_VISIBLES = 3; // QTD-04 : 3 lignes puis « Voir les n autres »

function Alertes({ a }: { a: BlocAlertes | null }) {
  if (a === null) return <BlocErreur />;
  const visibles = a.soldesNegatifs.slice(0, NB_SOLDES_VISIBLES);
  const autres = a.soldesNegatifs.slice(NB_SOLDES_VISIBLES);
  const ligne = (x: BlocAlertes["soldesNegatifs"][number], i: number) => (
    <div key={`${i}-${x.type}`} className={s.alerteNeutre}>
      <Icone nom="info" taille={20} />
      <p>{TDB.alerteSoldeNegatif(x.prenom, x.nom, x.type, soldeTexte(x.valeur))}</p>
    </div>
  );
  // Le bloc n'existe pas quand il n'y a rien à signaler (pas de « Aucune alerte »)
  if (!a.enAttente && a.soldesNegatifs.length === 0) return null;
  return (
    <section className={s.alertes} aria-labelledby="titre-alertes" role="status">
      <h2 id="titre-alertes">{TDB.titreAlertes}</h2>
      {a.enAttente && (
        <Banniere
          statut="attention" icone="historique"
          action={<LienBouton href="#demandes-a-valider" compact variante="secondaire">{TDB.voirLesDemandes(a.enAttente.nombre).replace(/ \(\d+\)$/, "")}</LienBouton>}
        >
          <p>{TDB.alerteDemandes(a.enAttente.nombre, a.enAttente.plusAncienneLe ? dateComplete(a.enAttente.plusAncienneLe) : "—")}</p>
        </Banniere>
      )}
      {visibles.map(ligne)}
      {autres.length > 0 && (
        <Repliable resume={TDB.autresSoldesNegatifs(autres.length)}>
          <div className={s.autres}>{autres.map((x, i) => ligne(x, i + NB_SOLDES_VISIBLES))}</div>
        </Repliable>
      )}
    </section>
  );
}

function Absents({ a, ligne }: { a: BlocAbsents | null; ligne: boolean }) {
  if (a === null) return <BlocErreur />;
  const perimetre = ligne ? "ligne" : "equipes";
  return (
    <section className={s.bloc} aria-labelledby="titre-absents">
      <div className={s.enteteBloc}>
        <div>
          <h2 id="titre-absents">{TDB.titreAbsents}</h2>
          <p className={s.sousTitre}>{ligne ? TDB.toutMaLigne : TDB.mesEquipes}</p>
        </div>
        <div className={s.actionsBloc}>
          <BoutonExport
            e={{
              tableau: "absents-semaine", titre: TDB.exportAbsentsTitre, parametres: { perimetre, semaine: a.lundi },
              phrase: "simple",
              avertissements: [TDB.exportAbsentsPeriode(dateComplete(a.lundi), dateComplete(a.dimanche), ligne), TDB.exportAbsentsColonnes, EXPORT.absences],
            }}
            colonnes={["nom", "prenom", "absence", "debut", "fin", "moment"]} filtres={{}} tri={null} nbLignes={a.lignes.length}
          />
        </div>
      </div>
      <nav className={s.navSemaine} aria-label={TDB.titreAbsents}>
        {a.precedente ? <LienChiffres href={urlTableau(perimetre, a.precedente)}>{TDB.semainePrecedente}</LienChiffres> : <Bouton variante="secondaire" compact disabled aria-describedby="borne-passee">{TDB.semainePrecedente}</Bouton>}
        <strong aria-live="polite">{a.intitule}{a.semaineCourante ? ` ${TDB.semaineCourante}` : ""}</strong>
        {a.suivante ? <LienChiffres href={urlTableau(perimetre, a.suivante)}>{TDB.semaineSuivante}</LienChiffres> : <Bouton variante="secondaire" compact disabled aria-describedby="borne-future">{TDB.semaineSuivante}</Bouton>}
        {!a.semaineCourante && <LienChiffres href={urlTableau(perimetre, null)} discret>{TDB.revenirCetteSemaine}</LienChiffres>}
      </nav>
      {!a.precedente && <p id="borne-passee" className={s.borne}>{TDB.limitePassee(dateComplete(a.limitePassee))}</p>}
      {!a.suivante && <p id="borne-future" className={s.borne}>{TDB.limiteFuture}</p>}
      {a.lignes.length === 0 ? (
        <p>{a.semaineCourante ? TDB.personneAbsenteCetteSemaine : TDB.personneAbsenteDu(a.intitule)}</p>
      ) : (
        <Tableau
          legende={TDB.titreAbsents}
          colonnes={[
            { cle: "nom", titre: TDB.colCollaborateur, sansTri: true }, { cle: "absence", titre: TDB.colAbsence, sansTri: true }, { cle: "dates", titre: TDB.colDates, sansTri: true },
          ]}
          lignes={a.lignes.map((l, i) => ({
            cle: `${i}`,
            cellules: {
              nom: `${l.prenom} ${l.nom}`,
              absence: <span className={s.absent}><span aria-hidden="true">▣</span> {l.libelle}</span>, // même apparence pour tous les types
              dates: l.dates,
            },
          }))}
        />
      )}
    </section>
  );
}

function Solde({ b, ligne }: { b: BlocSolde | null; ligne: boolean }) {
  if (b === null) return <BlocErreur />;
  return (
    <section className={`${s.bloc} ${s.carteSolde}`} aria-labelledby="titre-solde">
      <h2 id="titre-solde">{TDB.titreSolde}</h2>
      <p className={s.sousTitre}>{ligne ? TDB.toutMaLigne : TDB.mesEquipes}</p>
      {b.cp === null || b.rtt === null || b.salaries === 0 ? (
        <>
          <p><strong>{TDB.soldeNonApplicable}</strong></p>
          <p className={s.sousTitre}>{TDB.soldeNonApplicableTexte}</p>
        </>
      ) : (
        <>
          <p className={s.chiffresSolde}>{TDB.soldeMoyen(soldeTexte(b.cp), soldeTexte(b.rtt))}</p>
          <p className={s.sousTitre}>{TDB.soldeSalaries(b.salaries)}</p>
        </>
      )}
    </section>
  );
}

function Effectif({ e, ligne }: { e: BlocEffectif; ligne: boolean }) {
  return <p className={s.effectif}><Icone nom="personne" taille={18} /> {TDB.effectif(ligne, e.personnes, e.salaries)}</p>;
}

export default function TableauDeBordManager({
  prenom, dateRef, donnees, semaine, recherche,
}: {
  prenom: string;
  dateRef: string;
  donnees: TableauDeBord | TableauDeBordVide;
  /** Semaine demandée dans l'adresse (pour la conserver quand on change de périmètre) ; null = semaine en cours. */
  semaine: string | null;
  /** Barre de recherche d'accueil (R-11), posée sous le bonjour. */
  recherche?: ReactNode;
}) {
  if (donnees.vide) {
    // TB-11 : un seul grand Jules (l'état vide), aucun bloc à zéro, aucune moyenne, aucun export, aucune bannière
    return (
      <JulesState
        etat="vide" titre={TDB.equipeVideTitre} texte={TDB.equipeVideTexte} alt={ALT_JULES.ordiVide} niveauTitre={1}
        action={<div className={s.actionsVide}><LienBouton href="/absences/nouvelle">{TDB.poserUnConge}</LienBouton><BoutonVueCollaborateur /></div>}
      />
    );
  }
  const ligne = donnees.perimetre === "ligne";
  const nbDemandes = donnees.demandes?.length ?? donnees.alertes?.enAttente?.nombre ?? 0;
  return (
    <div className={s.page}>
      <JulesHero
        surtitre={jourEnToutesLettres(dateRef).replace(/ \d{4}$/, "")}
        titre={ACCUEIL.salut(prenom)}
        texte={nbDemandes > 0 ? TDB.heroDemandes(nbDemandes) : TDB.heroRien}
        alt={ALT_JULES.coucou}
        actions={
          <>
            {nbDemandes > 0 && <LienBouton href="#demandes-a-valider">{TDB.voirLesDemandes(nbDemandes)}</LienBouton>}
            <LienBouton href="/absences/nouvelle" variante={nbDemandes > 0 ? "secondaire" : "principal"}>{TDB.poserUnConge}</LienBouton>
          </>
        }
      />
      {recherche}
      <Alertes a={donnees.alertes} />
      {donnees.demandes === null ? <BlocErreur /> : <AValiderClient cartes={donnees.demandes} remplacements={[]} repli={[]} rh={false} integre />}
      {donnees.selecteurPerimetre && (
        <FiltrePerimetre perimetre={donnees.perimetre} semaine={semaine} annonce={TDB.annoncePerimetre(ligne, donnees.effectif.personnes)} />
      )}
      <Effectif e={donnees.effectif} ligne={ligne} />
      <Absents a={donnees.absents} ligne={ligne} />
      <div className={s.deuxColonnes}>
        {donnees.jours === null ? (
          <BlocErreur />
        ) : (
          <BlocJoursClient key={`${donnees.perimetre}-${JSON.stringify(donnees.jours.lignes)}`} jours={donnees.jours} perimetre={donnees.perimetre} ligneHierarchique={ligne} />
        )}
        <Solde b={donnees.solde} ligne={ligne} />
      </div>
    </div>
  );
}
