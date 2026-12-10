"use client";
/**
 * VIV-04 : fiche vivier en panneau (plein écran sous 1024 px). Fiche MINIMALE : jamais de motif de refus, de commentaire, de note ni d'historique
 * (RG-VIV-05, 14) ; aucun champ de texte libre. Actions : proposer une offre, renouveler (dès « Expire bientôt »), modifier les étiquettes, retirer.
 */
import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  actionEtiquettesVivier, actionFicheVivier, actionReactiverVivier, actionRenouvelerVivier, actionRetirerVivier,
} from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Definitions } from "@/components/ui/base";
import { FenetreConfirmation, PanneauLateral } from "@/components/ui/interactifs";
import type { FicheVivierVue } from "@/lib/recrutement/vivier";
import { dateFr } from "@/lib/recrutement/regles";
import { libelleEtiquette, libelleMode } from "@/lib/recrutement/vivier-regles";
import { FenetreConsentement, FenetreEtiquettes, FenetreReactivation, lireReponse } from "./FormulairesVivier";
import MenuActions from "@/components/ui/MenuActions";
import r from "./recrutement.module.css";
import s from "./vivier.module.css";

type Fenetre = "etiquettes" | "renouveler" | "offre" | "retrait" | null;

export function BadgeEtat({ etat, bientot }: { etat: FicheVivierVue["etat"]; bientot?: boolean }) {
  return (
    <>
      {etat.genre === "disponible" ? <Badge statut="succes">Disponible</Badge> : <Badge statut="information" icone="suivant">En cours sur l'offre {etat.offre}</Badge>}
      {bientot && <Badge statut="attention" icone="historique">Expire bientôt</Badge>}
    </>
  );
}

export default function PanneauVivier({ ficheId, onFermer, onMessage, onChange, ficheInitiale }: {
  ficheId: string; onFermer: () => void; onMessage: (texte: ReactNode) => void; /** La liste doit être relue (modification, retrait). */ onChange: () => void;
  /** Fiche déjà connue (pages d'exemple et tests d'écran) : le panneau ne la redemande pas au serveur à l'ouverture. */ ficheInitiale?: FicheVivierVue;
}) {
  const [fiche, setFiche] = useState<FicheVivierVue | null>(ficheInitiale ?? null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [fenetre, setFenetre] = useState<Fenetre>(null);
  const [enCours, setEnCours] = useState(false);
  const [erreurRetrait, setErreurRetrait] = useState<string | null>(null);

  const charger = useCallback(async () => {
    try {
      const r = await actionFicheVivier(ficheId);
      if ("fiche" in r) { setFiche(r.fiche); setErreur(null); }
      else setErreur("Cette fiche n'a pas pu être ouverte. Elle a peut-être été supprimée du vivier.");
    } catch { setErreur("Cette fiche n'a pas pu être ouverte. Vérifie ta connexion, puis réessaie."); }
  }, [ficheId]);
  useEffect(() => { if (!ficheInitiale) charger(); }, [charger, ficheInitiale]);

  const nom = fiche ? `${fiche.prenom} ${fiche.nom}` : "";
  const fermerFenetre = () => setFenetre(null);

  async function retirer() {
    setEnCours(true); setErreurRetrait(null);
    const rep = lireReponse(await actionRetirerVivier(ficheId).catch(() => null));
    setEnCours(false);
    if (rep.statut === "ok") { onMessage("La fiche a été supprimée du vivier."); onChange(); onFermer(); }
    else setErreurRetrait("Le retrait n'a pas pu être fait. La fiche est toujours dans le vivier ; réessaie.");
  }

  return (
    <PanneauLateral
      titre={fiche ? `${fiche.prenom} ${fiche.nom}` : "Fiche du vivier"} libelleFermer="Fermer" onFermer={onFermer} fermerSurVoile centre
      etiquette={fiche ? <span className={s.etiquettes}><BadgeEtat etat={fiche.etat} bientot={fiche.bientot} /></span> : undefined}
      actionsEntete={fiche ? (
        <>
          <Bouton compact onClick={() => setFenetre("offre")}>Proposer une offre</Bouton>
          <MenuActions entrees={[
            ...(fiche.bientot ? [{ libelle: "Renouveler le consentement", onSelect: () => setFenetre("renouveler") }] : []),
            { libelle: "Modifier les étiquettes", onSelect: () => setFenetre("etiquettes") },
            { libelle: "Retirer du vivier", danger: true, onSelect: () => { setErreurRetrait(null); setFenetre("retrait"); } },
          ]} />
        </>
      ) : undefined}
    >
      <div className={r.pile}>
        {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
        {!fiche && !erreur && <p role="status">Je prépare la fiche…</p>}
        {fiche && (
          <>
            <section aria-labelledby="hv-resume" className={r.blocFiche}>
              <h3 id="hv-resume">Résumé</h3>
              <p className={r.contactLigne}><a className="lien-autonome" href={`mailto:${fiche.email}`}>{fiche.email}</a>{fiche.telephone ? <> · <a className="lien-autonome" href={`tel:${fiche.telephone.replace(/\s/g, "")}`}>{fiche.telephone}</a></> : null} · {fiche.offreOrigine} (réf. {fiche.reference})</p>
              <div role="group" aria-labelledby="hv-comp">
                <h4 id="hv-comp">Compétences déclarées</h4>
                {fiche.competences.length ? <ul className={r.pastilles}>{fiche.competences.map((x) => <li key={x}><Badge statut="neutre">{x}</Badge></li>)}</ul> : <p className="vide">Aucune compétence déclarée.</p>}
              </div>
              <div role="group" aria-labelledby="hv-etq">
                <h4 id="hv-etq">Étiquettes</h4>
                {fiche.etiquettes.length ? <ul className={r.pastilles}>{fiche.etiquettes.map((e) => <li key={e}><Badge statut="neutre">{libelleEtiquette(e)}</Badge></li>)}</ul> : <p className="vide">Aucune étiquette.</p>}
              </div>
            </section>
            <section aria-labelledby="hv-cv" className={r.blocFiche}>
              <h3 id="hv-cv">CV</h3>
              {fiche.cv === null ? <p className="vide">Aucun CV n'a été joint.</p> : fiche.cv.type === "pdf"
                ? <a className={`lien-autonome ${s.lienCv}`} href={`/recrutement/vivier/cv/${fiche.id}`} target="_blank" rel="noopener noreferrer">Ouvrir le CV ({fiche.cv.nom ?? "PDF"})</a>
                : <a className={`lien-autonome ${s.lienCv}`} href={fiche.cv.lien ?? "#"} target="_blank" rel="noopener noreferrer">Ouvrir le CV (lien)</a>}
              {fiche.cv?.type === "pdf" && <p className="legende">Le CV s'ouvre dans un nouvel onglet, par une adresse valable une minute seulement.</p>}
            </section>
            <section aria-labelledby="hv-cons" className={r.blocFiche}>
              <h3 id="hv-cons">Consentement et conservation</h3>
              <Definitions elements={[
                { cle: "cons", terme: "Consentement", valeur: `${dateFr(fiche.consentement.le)} · ${libelleMode(fiche.consentement.mode)} · enregistré par ${fiche.consentement.par}` },
                { cle: "exp", terme: "Conservation", valeur: `Dans le vivier jusqu'au ${dateFr(fiche.expireLe)}` },
              ]} />
            </section>
          </>
        )}
      </div>

      {fiche && fenetre === "etiquettes" && (
        <FenetreEtiquettes nomComplet={nom} actuelles={fiche.etiquettes} onFermer={fermerFenetre} onValider={async (e) => {
          const rep = lireReponse(await actionEtiquettesVivier(ficheId, e).catch(() => null));
          if (rep.statut === "ok") { fermerFenetre(); onMessage("Les étiquettes ont été enregistrées."); await charger(); onChange(); }
          return rep;
        }} />
      )}
      {fiche && fenetre === "renouveler" && (
        <FenetreConsentement genre="renouvellement" nomComplet={nom} onFermer={fermerFenetre} onValider={async (saisie) => {
          const brut = await actionRenouvelerVivier(ficheId, { accord: saisie.accord, mode: saisie.mode }).catch(() => null);
          const rep = lireReponse(brut);
          if (rep.statut === "ok") {
            const fin = (brut as { expireLe?: string }).expireLe;
            fermerFenetre(); onMessage(`${nom} est gardé jusqu'au ${fin ? dateFr(fin) : "…"}.`); await charger(); onChange();
          }
          return rep;
        }} />
      )}
      {fiche && fenetre === "offre" && (
        <FenetreReactivation nomComplet={nom} expireLe={fiche.expireLe} onFermer={fermerFenetre} onValider={async (saisie) => {
          const brut = await actionReactiverVivier(ficheId, saisie).catch(() => null);
          const rep = lireReponse(brut);
          if (rep.statut === "ok") {
            const { offreId } = brut as { offreId: string };
            fermerFenetre();
            onMessage(<>Candidature créée dans la colonne « Nouveau ». <Link className="lien-autonome" href={`/recrutement/offres/${offreId}`}>Voir le tableau</Link></>);
            await charger(); onChange();
          }
          return rep;
        }} />
      )}
      {fiche && fenetre === "retrait" && (
        <FenetreConfirmation titre={`Retirer ${nom} du vivier ?`} libelleConfirmer="Retirer du vivier" libelleAnnuler="Annuler" danger onConfirmer={retirer} onAnnuler={fermerFenetre} enCours={enCours}>
          <div className={s.pile}>
            {erreurRetrait && <Banniere statut="erreur" role="alert"><p>{erreurRetrait}</p></Banniere>}
            <p><strong>La fiche sera supprimée définitivement.</strong> Sa candidature d'origine reste telle quelle.</p>
            {fiche.etat.genre === "en_cours" && <p>Sa candidature en cours sur cette offre continue.</p>}
          </div>
        </FenetreConfirmation>
      )}
    </PanneauLateral>
  );
}
