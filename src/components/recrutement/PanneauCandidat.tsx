"use client";
/**
 * RB-10 : fiche candidat en panneau superposé (CDC §7.3). Les données arrivent à l'OUVERTURE ; les notes à l'ouverture de leur onglet.
 * Aucun score, aucun pourcentage, aucun classement (RG-REC-27). Textes affichés comme du texte (aucun HTML interprété).
 */
import LienCreneaux from "./LienCreneaux";
import { useCallback, useEffect, useRef, useState } from "react";
import { actionAjouterNote, actionAjouterVivier, actionAnalyserCv, actionFiche, actionFichierCv, actionLienCv, actionNotes } from "@/app/(app)/recrutement/actions";
import { BoutonIcone, Badge, Banniere, Bouton, Champ, ChampFichier, Definitions, LienBouton, Repliable, ZoneTexte } from "@/components/ui/base";
import RegistreDroits from "@/components/recrutement/RegistreDroits";
import { actionEffacerCarriere, actionSupprimerCvCarriere } from "@/app/(app)/recrutement/actions-carriere";
import MenuActions from "@/components/ui/MenuActions";
import { FenetreConfirmation, OngletsEtat, PanneauLateral } from "@/components/ui/interactifs";
import {
  cvEfface, HISTORIQUE_CV_EFFACE, historiqueCoordonnees, MSG_RH, succesSuppressionCv, titreRectification, titreSuppressionCv,
} from "@/lib/carriere/messages-rh";
import { messageAnalyseCv } from "@/lib/recrutement/analyse-cv-regles";
import { LIBELLE_NIVEAU, niveauCorrespondance } from "@/lib/recrutement/correspondance";
import type { CarteVue } from "@/lib/recrutement/candidats";
import type { EchangeVue, FicheVue, NoteVue } from "@/lib/recrutement/fiche";
import EchangesCandidat from "./EchangesCandidat";
import SuiviOffre from "./SuiviOffre";
import { dateFr, utcVersParis } from "@/lib/recrutement/regles";
import { dateHeure } from "@/lib/format";
import { FenetreConsentement, lireReponse } from "./FormulairesVivier";
import HistoriqueMails from "./HistoriqueMails";

import ApercuCv from "./ApercuCv";
import AnalyseIaCv from "./AnalyseIaCv";
import { prechargerFiche, prendreFichePrechargee } from "./prechargement-fiche";
import PreciserMotif from "./PreciserMotif";
import RetirerRefus from "./RetirerRefus";
import { etiquetteCandidat } from "@/lib/recrutement/regles";
import PlanificationEntretien, { FormulaireEntretien } from "./PlanificationEntretien";
import GrilleEntretien, { APPRECIATION_LIBELLE } from "./GrilleEntretien";
import type { Appreciation, SyntheseAvis } from "@/lib/recrutement/avis-regles";
import RectificationCoordonnees from "./RectificationCoordonnees";
import { prochaineEtape } from "@/lib/recrutement/prochaine-etape";
import s from "./recrutement.module.css";

type Onglet = "candidature" | "entretiens" | "suivi";
const LIBELLE_EVENEMENT: Record<string, string> = { motif_precise: "Motif précisé", creation: "Candidature créée", creation_vivier: "Candidature créée depuis le vivier", avance: "Avancée", retour: "Retour en arrière", refus: "Refus", integration: "Intégration", cloture_auto: "Clôture automatique" };

export default function PanneauCandidat({ carte, estRh, ouverte, onFermer, poste, onRefuser, grilleInitiale, barre, pied, navigation }: { /** D-279 : candidat précédent / suivant du tableau (ordre des colonnes), touches ← et → ; absent = pas de navigation. */ navigation?: { position: number; total: number; precedent: (() => void) | null; suivant: (() => void) | null; /** D-288 : ids des fiches voisines, préchargées. */ voisins?: string[] }; /** D-184 : barre collée en bas à droite de la fenêtre (boutons du tri pour qui préfère cliquer). */ pied?: React.ReactNode; /** D-179 : barre d'actions du mode tri (compteur, Présélectionner, Refuser, Passer). */ barre?: React.ReactNode; /** D-178 : ouvre directement la grille de cet entretien (depuis le calendrier). */ grilleInitiale?: string; carte: CarteVue; estRh?: boolean; ouverte: boolean; onFermer: () => void; /** Ouvre le dialogue de refus (motif obligatoire) de l'écran appelant ; absent = pas de bouton. */ onRefuser?: () => void; /** Intitulé de l'offre, pour les modèles de refus. */ poste?: string }) {
  const [fiche, setFiche] = useState<FicheVue | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [onglet, setOnglet] = useState<Onglet>("candidature");
  // D-124 : la rectification des coordonnées REMPLACE le contenu du panneau (pas de second panneau) ; la bannière de succès reste en haut de la fiche
  const [mode, setMode] = useState<"fiche" | "rectifier">("fiche");
  const [succes, setSucces] = useState<string | null>(null);
  const [versionMails, setVersionMails] = useState(0);
  const banniereSucces = useRef<HTMLDivElement>(null);
  // D-199 : « Planifier un entretien » à côté de la croix, toujours visible
  const [planifier, setPlanifier] = useState<false | "avenir" | "passe">(false);
  // D-201 : la grille d'entretien s'ouvre À CÔTÉ de la fiche (colonne de droite), pour mener l'entretien sans perdre le profil de vue
  const [grille, setGrille] = useState<string | null>(grilleInitiale ?? null);

  const charger = useCallback(async () => {
    try {
      const r = await actionFiche(carte.id);
      if (r.statut === "ok") { setFiche(r.fiche); setErreur(null); }
      else setErreur("Oups, cette fiche n'a pas pu être ouverte. Vérifie ta connexion, puis réessaie.");
    } catch { setErreur("Oups, cette fiche n'a pas pu être ouverte. Vérifie ta connexion, puis réessaie."); }
  }, [carte.id]);
  // D-288 : affichage immédiat si la fiche a été préchargée (survol, voisine), puis relecture complète en arrière-plan (repère « Non consultée », fraîcheur)
  useEffect(() => {
    let actif = true;
    const pre = prendreFichePrechargee(carte.id);
    if (pre) pre.then((r) => { if (actif && r.statut === "ok") setFiche((f) => f ?? r.fiche); }).catch(() => {});
    charger();
    return () => { actif = false; };
  }, [carte.id, charger]);
  // D-288 : les fiches précédente et suivante sont préchargées pour que ← et → soient instantanés
  const voisins = navigation?.voisins?.join("|") ?? "";
  useEffect(() => { if (fiche) for (const id of voisins.split("|")) if (id) prechargerFiche(id); }, [fiche, voisins]);
  /** Retour à la fiche après une demande traitée : fiche relue, bannière Succès persistante, focus sur la bannière. */
  const apresDemande = useCallback(async (message: string) => {
    await charger();
    setMode("fiche"); setOnglet("candidature"); setSucces(message);
    setTimeout(() => banniereSucces.current?.focus(), 0);
  }, [charger]);
  const rectification = mode === "rectifier" && fiche?.site?.peutEffacer === true;
  // D-279 : ← et → passent au candidat précédent ou suivant, sauf pendant une saisie ou une fenêtre ouverte au-dessus de la fiche
  useEffect(() => {
    if (!navigation) return;
    const touche = (e: KeyboardEvent) => {
      const cible = e.target as HTMLElement | null;
      if (e.altKey || e.ctrlKey || e.metaKey || planifier || grille !== null || rectification) return;
      if (cible && (cible.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(cible.tagName))) return;
      if (e.key === "ArrowLeft" && navigation.precedent) { e.preventDefault(); navigation.precedent(); }
      if (e.key === "ArrowRight" && navigation.suivant) { e.preventDefault(); navigation.suivant(); }
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [navigation, planifier, grille, rectification]);
  const boutonsNavigation = navigation && navigation.total > 1 ? (
    <span className={s.navFiche}>
      <BoutonIcone icone="flecheRetour" libelle="Candidat précédent (touche ←)" discret disabled={!navigation.precedent} onClick={() => navigation.precedent?.()} />
      <span className={s.navFicheTexte} aria-live="polite">{navigation.position} / {navigation.total}</span>
      <BoutonIcone icone="suivant" libelle="Candidat suivant (touche →)" discret disabled={!navigation.suivant} onClick={() => navigation.suivant?.()} />
    </span>
  ) : null;

  return (
    <PanneauLateral
      titre={rectification && fiche ? titreRectification(fiche.prenom, fiche.nom) : fiche ? `${fiche.prenom} ${fiche.nom}` : `${carte.prenom} ${carte.nom}`}
      libelleFermer="Fermer" onFermer={onFermer} fermerSurVoile centre tresLarge={grille !== null && !rectification}
      etiquette={fiche && !rectification ? (() => { const e = etiquetteCandidat(fiche.colonne, fiche.entretiens); return <><span className={s.etiquette} data-ton={e.ton}>{e.texte}</span>{fiche.numero && <span className={s.meta} title="Numéro de la candidature"> · N° {fiche.numero}</span>}</>; })() : undefined}
      actionsEntete={fiche && !rectification && !fiche.lectureSeule && ouverte ? (
        <>
          {boutonsNavigation}
          {/* D-253 : une action principale (planifier) ; « Remplir une grille » (entretien déjà passé, D-246) et « Refuser » (D-230, avec confirmation et motif) sont dans « ⋯ » */}
          {/* Action principale selon l'étape : planifier n'a plus de sens une fois l'offre envoyée (reste dans « ⋯ ») */}
          {/* D-630 : plus aucun bouton d'envoi dans l'en-tête, les mails partent seuls à chaque étape (historique dans la fiche) */}
          {fiche.colonne !== "Offre envoyée" && <Bouton variante="secondaire" compact onClick={() => setPlanifier("avenir")}>Planifier un entretien</Bouton>}
          <MenuActions entrees={[
            ...(fiche.colonne === "Offre envoyée" ? [{ libelle: "Planifier un entretien", onSelect: () => setPlanifier("avenir") }] : []),
            { libelle: "Remplir une grille (entretien déjà passé)", onSelect: () => setPlanifier("passe") },
            ...(onRefuser && fiche.colonne !== "Refusé" && fiche.colonne !== "Intégré" ? [{ libelle: "Refuser la candidature", danger: true, onSelect: onRefuser }] : []),
          ]} />
        </>
      ) : boutonsNavigation ?? undefined}
    >
      {planifier && fiche && <FormulaireEntretien carteId={fiche.id} dejaPasse={planifier === "passe"} onFermer={() => setPlanifier(false)} onFait={async (idEntretien) => { const passe = planifier === "passe"; setPlanifier(false); await charger(); if (passe && idEntretien) setGrille(idEntretien); }} />}
      <div className={grille !== null && !rectification ? s.ficheEtGrille : undefined}>
      {rectification && fiche ? (
        <RectificationCoordonnees fiche={fiche} onRetour={() => setMode("fiche")} onSucces={apresDemande} onFermer={onFermer} />
      ) : (
      <div className={s.pile}>
        {barre}
        {succes && (
          <Banniere statut="succes" role="status" ref={banniereSucces} tabIndex={-1}
            action={<Bouton compact variante="discret" onClick={() => setSucces(null)}>{MSG_RH.FERMER}</Bouton>}>
            <p>{succes}</p>
          </Banniere>
        )}
        {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
        {/* D-279 : squelette de chargement au lieu d'une phrase seule (la fiche garde sa forme pendant la lecture) */}
        {!fiche && !erreur && (
          <div className={s.squeletteFiche} aria-busy="true" aria-label="Chargement de la fiche">
            <span /><span /><span /><span className="sr-only">Chargement de la fiche</span>
          </div>
        )}
        {/* D-411 : fiche en deux colonnes (identité et décision à gauche, qui ne défilent pas ; dossier à droite en trois onglets). Grille d'entretien ouverte : la colonne d'identité cède la place à la grille. */}
        <div className={fiche && grille === null ? s.ficheDeuxColonnes : s.pile}>
          {fiche && grille === null && <ColonneIdentite fiche={fiche} ouverte={ouverte} rh={estRh === true} />}
          <div className={s.pile}>
            <OngletsEtat
              etiquette="Sections de la fiche" actif={onglet} onChoisir={setOnglet}
              onglets={[{ id: "candidature", libelle: "Dossier" }, { id: "entretiens", libelle: fiche?.avis ? "Entretiens et avis" : "Entretiens" }, { id: "suivi", libelle: "Échanges et historique" }]}
            />
            {fiche && onglet === "candidature" && <OngletCandidature fiche={fiche} ouverte={ouverte} recharger={charger} versionMails={versionMails} poste={poste} onRefuser={onRefuser} rh={estRh === true} grille={grille} onGrille={setGrille} onRectifier={() => { setSucces(null); setMode("rectifier"); }} onCvSupprime={apresDemande} />}
            {fiche && onglet === "entretiens" && <OngletEntretiens fiche={fiche} ouverte={ouverte} recharger={charger} grille={grille} onGrille={setGrille} />}
            {fiche && onglet === "suivi" && <><OngletNotes fiche={fiche} /><h3 className={s.titreSection}>Historique</h3><OngletHistorique fiche={fiche} /></>}
          </div>
          {fiche && grille === null && <ColonneEvaluation fiche={fiche} onNotes={() => setOnglet("suivi")} onEntretiens={() => setOnglet("entretiens")} />}
        </div>
      </div>
      )}
      {grille !== null && !rectification && (
        <aside className={s.grilleCol}><GrilleEntretien key={grille} integre entretienId={grille} candidat={fiche ? `${fiche.prenom} ${fiche.nom}` : `${carte.prenom} ${carte.nom}`} onFermer={() => setGrille(null)} onChange={charger} /></aside>
      )}
      </div>
      {pied && <div className={s.pieds}>{pied}</div>}
    </PanneauLateral>
  );
}

export function OngletCandidature({ fiche, ouverte, recharger, poste, onRectifier, onCvSupprime, onRefuser, rh, grille = null, onGrille = () => {}, versionMails = 0 }: { versionMails?: number; rh?: boolean; grille?: string | null; onGrille?: (id: string | null) => void; onRefuser?: () => void; fiche: FicheVue; ouverte: boolean; recharger: () => Promise<void>; poste?: string; onRectifier: () => void; onCvSupprime: (message: string) => Promise<void> }) {
  const [message, setMessage] = useState<string | null>(null);
  const [lien, setLien] = useState("");
  const [occupe, setOccupe] = useState(false);
  const [fenetreVivier, setFenetreVivier] = useState(false);
  const [messageVivier, setMessageVivier] = useState<string | null>(null);
  const [apercuCv, setApercuCv] = useState(false);
  const [pageCv, setPageCv] = useState<number | null>(null);
  const [effacement, setEffacement] = useState(false);
  const [messageEffacement, setMessageEffacement] = useState<string | null>(null);
  // D-124 : suppression du CV seul à la demande du candidat
  const [suppressionCv, setSuppressionCv] = useState(false);
  const [messageCv, setMessageCv] = useState<{ statut: "erreur" | "info"; texte: string; reessayer?: boolean } | null>(null);
  const explicationIntegre = useRef<HTMLParagraphElement>(null);
  const modifiable = !fiche.lectureSeule && ouverte;
  async function televerser(f: File | undefined) {
    if (!f) return;
    setOccupe(true); setMessage(null);
    try {
      const fd = new FormData();
      fd.set("carteId", fiche.id); fd.set("fichier", f);
      const r = await actionFichierCv(fd);
      if ("statut" in r && r.statut === "ok") { setMessage("CV enregistré."); await recharger(); }
      else setMessage("message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché : rien n'a été enregistré.");
    } catch { setMessage("Oups, ça n'a pas marché : rien n'a été enregistré. Vérifie ta connexion, puis réessaie."); }
    setOccupe(false);
  }
  async function enregistrerLien() {
    setOccupe(true); setMessage(null);
    try {
      const r = await actionLienCv(fiche.id, lien);
      if ("statut" in r && r.statut === "ok") { setMessage("CV enregistré."); setLien(""); await recharger(); }
      else setMessage("message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché.");
    } catch { setMessage("Oups, ça n'a pas marché."); }
    setOccupe(false);
  }
  const c = fiche.conservation;
  async function supprimerCv() {
    if (occupe) return; // un double clic ne supprime qu'une fois
    setOccupe(true);
    try {
      const r = await actionSupprimerCvCarriere(fiche.id);
      setSuppressionCv(false);
      if (r.statut === "ok") { setOccupe(false); await onCvSupprime(succesSuppressionCv(fiche.prenom, fiche.nom)); return; }
      if (r.statut === "deja") { setMessageCv({ statut: "info", texte: MSG_RH.CV_DEJA }); await recharger(); }
      else if (r.statut === "introuvable") setMessageCv({ statut: "erreur", texte: MSG_RH.CV_DISPARUE });
      else if (r.statut === "integre") setMessageCv({ statut: "erreur", texte: MSG_RH.CV_INTEGRE });
      else if (r.statut === "refuse") setMessageCv({ statut: "erreur", texte: MSG_RH.CV_REFUSE });
      else setMessageCv({ statut: "erreur", texte: MSG_RH.CV_PROBLEME, reessayer: true }); // la section CV reste inchangée
    } catch {
      setSuppressionCv(false);
      setMessageCv({ statut: "erreur", texte: MSG_RH.CV_PROBLEME, reessayer: true });
    }
    setOccupe(false);
  }
  const dateCvEfface = fiche.historique.filter((l) => l.evenement === "cv_efface").map((l) => dateFr(utcVersParis(l.quand).date)).pop();
  const estRh = fiche.site?.peutEffacer === true;
  async function effacer() {
    setOccupe(true);
    try {
      const r = await actionEffacerCarriere(fiche.id);
      if ("statut" in r && r.statut === "ok") { window.location.reload(); return; }
      setMessageEffacement("message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché : rien n'a été supprimé. Vérifie ta connexion, puis réessaie.");
    } catch { setMessageEffacement("Oups, ça n'a pas marché : rien n'a été supprimé. Vérifie ta connexion, puis réessaie."); }
    setOccupe(false);
    setEffacement(false);
  }
  return (
    <div id="panneau-candidature" role="tabpanel" aria-labelledby="onglet-candidature" className={`${s.pile} ${s.candidatureGrille}`}>
      {/* D-174 : refuser depuis la fiche (même dialogue, même motif obligatoire que le menu « Déplacer » ; le serveur relit les droits) */}
      {fiche.motifAPreciser && <PreciserMotif carteId={fiche.id} onFait={recharger} />}
      {rh && ouverte && fiche.colonne === "Refusé" && <RetirerRefus carteId={fiche.id} onFait={recharger} />}
      {/* D-420 : les compétences sont l'information principale de la fiche (correspondance avec l'offre, puis compétences repérées dans le CV) ; le résumé automatique a été retiré */}
      <section aria-labelledby="h-resume" className={s.blocFiche}>
        <h3 id="h-resume">Compétences</h3>
      {/* D-179 : correspondance des compétences avec l'offre : aide à la lecture, jamais une décision (la personne décide et justifie le refus) */}
      {fiche.correspondance && (
        <div aria-labelledby="h-match" role="group">
          <h4 id="h-match">Correspondance avec l&apos;offre</h4>
          {fiche.correspondance.pourcentage === null ? (
            <p className="vide">Non calculable : {fiche.correspondance.demandees === 0 ? "l'offre n'a pas de compétences renseignées." : "aucune compétence n'a été repérée dans le CV ni déclarée."}</p>
          ) : (
            <p className={s.correspondance}>
              <strong className={s.pourcentage} data-niveau={niveauCorrespondance(fiche.correspondance.pourcentage)}>{fiche.correspondance.pourcentage} %</strong>
              <span className={s.niveauMatch} data-niveau={niveauCorrespondance(fiche.correspondance.pourcentage)}>{LIBELLE_NIVEAU[niveauCorrespondance(fiche.correspondance.pourcentage)]}</span>
              <span>{fiche.correspondance.couvertes.length} compétence{fiche.correspondance.couvertes.length > 1 ? "s" : ""} sur {fiche.correspondance.demandees} demandée{fiche.correspondance.demandees > 1 ? "s" : ""} par l&apos;offre</span>
            </p>
          )}
          {fiche.correspondance.pourcentage !== null && (
            <div className={s.lignesMatch}>
              <div data-ton="vert"><strong>Couvertes</strong>{pastilles(fiche.correspondance.couvertes, "succes")}</div>
              <div data-ton="rouge"><strong>Non repérées, à vérifier</strong>{pastilles(fiche.correspondance.manquantes, "erreur")}</div>
              <div data-ton="bleu"><strong>En plus</strong>{pastilles(fiche.correspondance.enPlus, "information")}</div>
            </div>
          )}
          <p className="legende">Aide à la lecture : calculée sur le CV (à défaut, les compétences déclarées), elle ne décide de rien.</p>
        </div>
      )}
      <div aria-labelledby="h-comp" role="group">
        <h4 id="h-comp">{fiche.competencesCv?.length ? "Compétences repérées dans le CV" : "Compétences déclarées"}</h4>
        {fiche.competencesCv?.length ? <ul className={s.pastilles}>{fiche.competencesCv.map((x) => <li key={x}><Badge statut="neutre">{x}</Badge></li>)}</ul> : fiche.competences.length ? <ul className={s.pastilles}>{fiche.competences.map((x) => <li key={x}><Badge statut="neutre">{x}</Badge></li>)}</ul> : <p className="vide">Aucune compétence déclarée.</p>}
        {(() => { const m = messageAnalyseCv(fiche.analyseCv); return m ? <p className="legende" data-analyse-cv={fiche.analyseCv}>{m.texte}{!fiche.lectureSeule && m.relancer && !fiche.analyseIa && <> <Bouton variante="discret" type="button" onClick={async () => { await actionAnalyserCv(fiche.id); await recharger(); }}>Analyser le CV</Bouton></>}</p> : null; })()}
      </div>
      {/* D-662 : analyse du CV par IA (aide à la lecture, extraits vérifiés, jamais une décision) */}
      {fiche.analyseIa && (
        <AnalyseIaCv analyse={fiche.analyseIa} lectureSeule={fiche.lectureSeule} relancer={async () => { await actionAnalyserCv(fiche.id); await recharger(); }} voirPage={(n) => { setPageCv(n); setTimeout(() => document.getElementById("cv-integre")?.scrollIntoView({ behavior: "smooth", block: "center" }), 50); }} />
      )}
      </section>
      {fiche.criteres && fiche.criteres.length > 0 && (
        <Banniere statut="attention" role="status">
          <div>
            <p><strong>Critère indispensable non rempli</strong> (aide au tri : la décision reste la tienne, aucun refus n&apos;est automatique)</p>
            <ul>{fiche.criteres.map((c) => <li key={c.question}>{c.question} : attendu « {c.attendue} », réponse « {c.reponse} »</li>)}</ul>
          </div>
        </Banniere>
      )}
      {/* D-403 : le profil se lit d'abord : le CV (à gauche) et les réponses aux questions du recruteur (à droite) viennent juste après le résumé ; les actions viennent après */}
      <div className={s.profilDeuxColonnes}>
      {/* D-256 : le CV vient après le résumé (contact, correspondance) et avant les entretiens */}
      <section aria-labelledby="h-cv" className={s.blocFiche}>
        <h3 id="h-cv">CV</h3>
        {/* D-420 : le CV se télécharge sans l'ouvrir (lien direct, sans dépendre du lecteur PDF du navigateur) */}
        {fiche.cv?.type === "pdf" && <p className={s.actions}><LienBouton variante="secondaire" compact href={`/recrutement/cv/${fiche.id}?telecharger=1`}>Télécharger le CV</LienBouton><Bouton variante="secondaire" compact onClick={() => setApercuCv(true)}>Agrandir</Bouton></p>}
        {/* D-196 : le CV s affiche directement dans la fiche (aperçu intégré) ; le bouton à côté l agrandit en sur-couche */}
        {fiche.cv?.type === "pdf" && <iframe className={s.cvIntegre} title={`CV : ${fiche.cv.nom ?? "PDF"}`} key={pageCv ?? 0} id="cv-integre" src={`/recrutement/cv/${fiche.id}#${pageCv ? `page=${pageCv}&` : ""}view=FitH`} />}
        {apercuCv && fiche.cv?.type === "pdf" && <ApercuCv carteId={fiche.id} nom={fiche.cv.nom ?? "CV"} onFermer={() => setApercuCv(false)} />}
        {fiche.cv?.type === "lien" && fiche.cv.lien && <p><a className="lien-autonome" href={fiche.cv.lien} target="_blank" rel="noopener noreferrer">Ouvrir le CV ({new URL(fiche.cv.lien).hostname})</a></p>}
                {/* M-CAR-75 : carte du site sans CV (effacé à la demande du candidat) : état « Aucun CV », la carte n'est pas bloquée */}
        {!fiche.cv && fiche.site && (
          <div className={s.pile}>
            <p className="vide"><strong>{MSG_RH.AUCUN_CV}</strong></p>
            {dateCvEfface && <p>{cvEfface(dateCvEfface)}</p>}
            {estRh && <p className="legende">{MSG_RH.CV_PAS_BLOQUEE}</p>}
          </div>
        )}
        {!fiche.cv && !fiche.site && <p className="vide">Aucun CV.</p>}
        {modifiable && (!fiche.site || fiche.cv || estRh) && (
          <Repliable bouton resume={fiche.cv ? "Remplacer le CV ou ajouter un lien" : "Ajouter un CV"}>
          <div className={s.pile}>
            {fiche.cv && <p className="legende">Le CV actuel sera supprimé.</p>}
            {/* Carte du site sans CV : seul le dépôt d'un nouveau PDF est proposé, au RH_ADMIN seulement (jamais de lien, jamais de « retirer le CV ») */}
            <ChampFichier id="cv-fichier" libelle={!fiche.cv && fiche.site ? MSG_RH.AJOUTER_CV : "Joindre un PDF (2 Mo au plus)"} accept="application/pdf,.pdf" disabled={occupe} onChange={(e) => { televerser(e.target.files?.[0]); e.target.value = ""; }} />
            {(fiche.cv || !fiche.site) && <Champ id="cv-lien" libelle="… ou un lien https://" value={lien} onChange={(e) => setLien(e.target.value)} placeholder="https://" />}
            {(fiche.cv || !fiche.site) && <Bouton variante="secondaire" compact disabled={occupe || !lien.trim()} onClick={enregistrerLien}>Enregistrer le lien</Bouton>}
          </div>
          </Repliable>
        )}
        {message && <Banniere statut="info"><p>{message}</p></Banniere>}
      </section>
        <div className={s.pile}>
      {fiche.reponses && fiche.reponses.length > 0 && (
        <section aria-labelledby="h-reponses" className={s.blocFiche}>
          <h3 id="h-reponses">Réponses aux questions du recruteur ({fiche.reponses.length})</h3>
          <ul className={s.reponsesQuestions}>
            {fiche.reponses.map((r) => <li key={r.rang}><span className={s.questionPosee}>{r.question}</span>{r.reponse.includes("\n") ? <ul className={s.reponseDonnee}>{r.reponse.split("\n").map((x) => <li key={x}>{x}</li>)}</ul> : <p className={s.reponseDonnee}>{r.reponse}</p>}</li>)}
          </ul>
        </section>
      )}
      {fiche.documents && fiche.documents.length > 0 && (
        <section aria-labelledby="h-documents" className={s.blocFiche}>
          <h3 id="h-documents">Documents complémentaires</h3>
          <ul className={s.reponsesQuestions}>
            {fiche.documents.map((d) => (
              <li key={d.id}>
                <strong>{d.libelle}</strong>
                <p>
                  <a className="lien-autonome" href={`/recrutement/documents/${d.id}`} target="_blank" rel="noopener noreferrer">Ouvrir (nouvel onglet)</a>
                  {" · "}
                  <a className="lien-autonome" href={`/recrutement/documents/${d.id}?telecharger=1`}>Télécharger</a>
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
        </div>
      </div>
      {/* D-188 : tout ce qui n'aide pas à décider est regroupé et masqué (demande d'Elsa PAYAN) */}
      {/* D-351 : deux repliables au lieu d'un fourre-tout : coordonnées et message, puis données personnelles */}
      {/* D-420 : un seul petit bouton discret rassemble coordonnées, messagerie, offre et données personnelles */}
      <Repliable bouton resume="Plus : coordonnées, messagerie, données personnelles">
      <div className={s.pile}>
      {rh && (
        <Repliable bouton resume="Historique des mails">
          <div className={s.pile}>
            {ouverte && fiche.colonne === "Présélectionné" && <LienCreneaux key={`lc-${fiche.id}`} carteId={fiche.id} onFait={recharger} />}
            <HistoriqueMails key={versionMails} carteId={fiche.id} />
          </div>
        </Repliable>
      )}
      {fiche.suiviOffre && (
        <Repliable bouton resume="Offre : conditions, signature, réponse du candidat">
          <SuiviOffre fiche={fiche} modifiable={modifiable} apres={recharger} />
        </Repliable>
      )}
      <Repliable bouton resume="Coordonnées et message du candidat">
        <div className={s.pile}>
          <section aria-label="Coordonnées" className={s.blocFiche}>
            <Definitions elements={[
              { cle: "email", terme: "E-mail", valeur: fiche.email },
              { cle: "tel", terme: "Téléphone", valeur: fiche.telephone ?? "Non renseigné" },
              { cle: "source", terme: "Source", valeur: fiche.source },
              { cle: "date", terme: "Candidature du", valeur: dateFr(fiche.dateCandidature) },
            ]} />
          </section>
          {fiche.interne && (
            <section aria-labelledby="h-interne" className={s.encartInterne}>
              <h3 id="h-interne">Candidature interne</h3>
              {/* Aucune donnée de la fiche collaborateur (salaire, absences, évaluations, poste actuel) : identité, e-mail, compétences et message seulement */}
              <p>{fiche.interne.message ? <>Message du candidat : « {fiche.interne.message} »</> : "Aucun message."}</p>
              {fiche.interne.identifiant !== undefined && <p className="legende">Identifiant du collaborateur (visible du service RH seulement) : {fiche.interne.identifiant}.</p>}
              {fiche.interne.identifiant !== undefined && <p className="legende">Candidat interne : sa fiche existe déjà, le poste se met à jour par l&apos;import.</p>}
            </section>
          )}
          {fiche.site && (
            <section aria-labelledby="h-site" className={s.blocFiche}>
              <h3 id="h-site">Message du candidat</h3>
              {/* Texte brut : jamais interprété (rgpd §6, XSS) */}
              {fiche.site.message ? <p style={{ whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{fiche.site.message}</p> : <p className="vide">Aucun message.</p>}
              <h3 id="h-info">Information du candidat</h3>
              <p>Information acceptée le {dateFr(utcVersParis(fiche.site.infoAcceptee.quand).date)} à {utcVersParis(fiche.site.infoAcceptee.quand).heure} (texte v{fiche.site.infoAcceptee.version})</p>
              {fiche.site.reference && <p>Référence de candidature : {fiche.site.reference}</p>}
            </section>
          )}
        </div>
      </Repliable>
      <Repliable bouton resume="Données personnelles : conservation, vivier, droits du candidat">
        <div className={s.pile}>
          <section aria-labelledby="h-cons" className={s.blocFiche}>
            <h3 id="h-cons">Conservation</h3>
            {fiche.site && c.genre === "refus" && <p>Conservation jusqu&apos;au {dateFr(c.jusqua)} (2 ans après la fin de la candidature).</p>}
            {fiche.site && c.genre === "integre" && <p>Conservation : voir la fiche d&apos;onboarding.</p>}
            {!fiche.site && c.genre === "refus" && <p>Conservation jusqu'au {dateFr(c.jusqua)} (2 ans après la fin de la candidature). En production, les candidatures non retenues seraient supprimées ou anonymisées à cette date.</p>}
            {c.genre === "en_cours" && <p>Conservation : calculée à la décision (2 ans après un refus).</p>}
            {!fiche.site && c.genre === "integre" && <p>Durée de conservation non applicable : les données sont reprises dans le dossier du salarié.</p>}
          </section>
          {fiche.vivier && (
            <section aria-labelledby="h-vivier" className={s.blocFiche}>
              <h3 id="h-vivier">Vivier</h3>
              {fiche.vivier.genre === "dedans"
                ? <p>Dans le vivier jusqu'au {dateFr(fiche.vivier.jusqua)}.</p>
                : <>
                    <p className="legende">Avec l'accord du candidat, tu peux garder sa fiche 2 ans pour de futurs postes. Sa candidature d'origine ne change pas.</p>
                    <Bouton variante="secondaire" compact onClick={() => { setMessageVivier(null); setFenetreVivier(true); }}>Ajouter au vivier</Bouton>
                  </>}
              {messageVivier && <Banniere statut="succes"><p>{messageVivier}</p></Banniere>}
              {fenetreVivier && (
                <FenetreConsentement genre="ajout" nomComplet={`${fiche.prenom} ${fiche.nom}`} onFermer={() => setFenetreVivier(false)} onValider={async (saisie) => {
                  const brut = await actionAjouterVivier(fiche.id, saisie).catch(() => null);
                  const r = lireReponse(brut);
                  if (r.statut === "ok") {
                    const fin = (brut as { expireLe: string }).expireLe;
                    setFenetreVivier(false);
                    setMessageVivier(`${fiche.prenom} ${fiche.nom} est dans le vivier jusqu'au ${dateFr(fin)}. Sa candidature d'origine n'a pas changé.`);
                    await recharger();
                  }
                  return r;
                }} />
              )}
            </section>
          )}
          {rh && <RegistreDroits carteId={fiche.id} />}
          {fiche.site?.peutEffacer && (
            <section aria-labelledby="h-droits" className={s.blocFiche}>
              <h3 id="h-droits">{MSG_RH.DEMANDES_TITRE}</h3>
              <Repliable bouton resume="Rectifier ou supprimer les données du candidat">
              <p className="legende">{MSG_RH.DEMANDES_CONSIGNE}</p>
              <div className={s.demandes}>
                <Bouton variante="secondaire" compact enCours={occupe} onClick={onRectifier}>{MSG_RH.BOUTON_RECTIFIER}</Bouton>
                {/* SC-10b : visible seulement si la carte a un CV ; candidat Intégré : bouton gardé, atteignable au clavier, avec son explication TOUJOURS écrite (le serveur refuse de toute façon) */}
                {fiche.cv && (fiche.colonne === "Intégré" ? (
                  <>
                    <Bouton variante="danger" compact aria-disabled="true" aria-describedby="cv-integre" onClick={() => explicationIntegre.current?.focus()}>{MSG_RH.BOUTON_SUPPRIMER_CV}</Bouton>
                    <p id="cv-integre" ref={explicationIntegre} tabIndex={-1} className="legende">{MSG_RH.CV_INTEGRE}</p>
                  </>
                ) : (
                  <Bouton variante="danger" compact enCours={occupe} onClick={() => { setMessageCv(null); setSuppressionCv(true); }}>{MSG_RH.BOUTON_SUPPRIMER_CV}</Bouton>
                ))}
                <Bouton variante="danger" compact enCours={occupe} onClick={() => { setMessageEffacement(null); setEffacement(true); }}>{MSG_RH.BOUTON_SUPPRIMER_CARTE}</Bouton>
              </div>
              {messageCv && (
                <Banniere statut={messageCv.statut} role={messageCv.statut === "erreur" ? "alert" : "status"}>
                  <p>{messageCv.texte}</p>
                  {messageCv.reessayer && <Bouton compact variante="secondaire" onClick={() => { setMessageCv(null); setSuppressionCv(true); }}>{MSG_RH.REESSAYER}</Bouton>}
                </Banniere>
              )}
              {messageEffacement && <Banniere statut="erreur"><p>{messageEffacement}</p></Banniere>}
              {suppressionCv && (
                <FenetreConfirmation titre={titreSuppressionCv(fiche.prenom, fiche.nom)} libelleConfirmer={occupe ? MSG_RH.CV_EN_COURS : MSG_RH.CV_CONFIRMER} libelleAnnuler={MSG_RH.ANNULER} danger enCours={occupe}
                  onConfirmer={supprimerCv} onAnnuler={() => { if (!occupe) setSuppressionCv(false); }}>
                  <p>{MSG_RH.CV_CONSIGNE}</p>
                  <p><strong>{MSG_RH.CV_CE_QUI_VA}</strong></p>
                  <ul>
                    <li>{MSG_RH.CV_PUCE_1}</li><li>{MSG_RH.CV_PUCE_2}</li><li>{MSG_RH.CV_PUCE_3}</li><li>{MSG_RH.CV_PUCE_4}</li>
                  </ul>
                </FenetreConfirmation>
              )}
              {effacement && (
                <FenetreConfirmation titre={`Supprimer la candidature de ${fiche.prenom} ${fiche.nom} ?`} libelleConfirmer="Supprimer définitivement" libelleAnnuler="Garder la candidature" danger enCours={occupe}
                  onConfirmer={effacer} onAnnuler={() => setEffacement(false)}>
                  <p>C&apos;est définitif : {fiche.colonne === "Intégré" ? "le CV, le message et les notes de cette personne seront supprimés (le reste suit son dossier de salarié)." : "la fiche, le CV, le message, les notes et l'historique de cette personne seront supprimés. Il ne restera qu'une trace anonyme (offre, source, mois)."}</p>
                </FenetreConfirmation>
              )}
              </Repliable>
            </section>
          )}
        </div>
      </Repliable>
      </div>
      </Repliable>
    </div>
  );
}

const pastilles = (l: string[], statut: "succes" | "erreur" | "information") => (l.length ? <ul className={s.pastilles}>{l.map((x) => <li key={x}><Badge statut={statut} icone={null}>{x}</Badge></li>)}</ul> : <span className="vide">Aucune</span>);
const liste = (l: string[]) => (l.length ? <ul className={s.liste}>{l.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="vide">Aucune.</p>);

/** D-411 : colonne de gauche de la fiche : étape, correspondance, prochaine étape et contact, toujours visibles (les actions sont dans l'en-tête). */
export function ColonneIdentite({ fiche, ouverte, rh }: { fiche: FicheVue; ouverte: boolean; rh: boolean }) {
  const e = etiquetteCandidat(fiche.colonne, fiche.entretiens);
  const pct = fiche.correspondance?.pourcentage ?? null;
  const t = ouverte ? prochaineEtape(fiche.colonne, { rh, entretienAVenir: fiche.entretiens.some((x) => x.statut === "planifie"), entretienRealiseSansGrille: fiche.entretiens.some((x) => x.statut === "realise") && !fiche.avis }) : null;
  return (
    <aside className={s.colIdentite} aria-label="Identité et décision">
      <div className={s.identiteTete}>
        <span className={s.avatarFiche} aria-hidden="true">{`${fiche.prenom?.[0] ?? ""}${fiche.nom?.[0] ?? ""}`.toUpperCase()}</span>
        <div><strong>{fiche.prenom} {fiche.nom}</strong><br /><span className={s.etiquette} data-ton={e.ton}>{e.texte}</span></div>
      </div>
      {/* D-670 (maquette v2) : bloc « Correspondance » avec barre ; aide à la lecture, elle ne décide de rien */}
      {pct !== null && (
        <div className={s.carteMatch}>
          <p className={s.correspondance}><strong className={s.pourcentage} data-niveau={niveauCorrespondance(pct)}>{pct} %</strong><span className={s.niveauMatch} data-niveau={niveauCorrespondance(pct)}>{LIBELLE_NIVEAU[niveauCorrespondance(pct)]}</span></p>
          <span className={s.barreMatch} aria-hidden="true"><span data-niveau={niveauCorrespondance(pct)} style={{ width: `${Math.min(100, pct)}%` }} /></span>
          {fiche.correspondance && <p className="legende">{fiche.correspondance.couvertes.length} compétence{fiche.correspondance.couvertes.length > 1 ? "s" : ""} sur {fiche.correspondance.demandees} demandée{fiche.correspondance.demandees > 1 ? "s" : ""}. Aide à la lecture : elle ne décide de rien.</p>}
        </div>
      )}
      {t && <p className={s.prochaineEtape}><strong>Prochaine étape :</strong> {t}</p>}
      <p className={s.contactLigne}>
        <a className="lien-autonome" href={`mailto:${fiche.email}`}>{fiche.email}</a>
        {fiche.telephone && <><br /><a className="lien-autonome" href={`tel:${fiche.telephone.replace(/\s/g, "")}`}>{fiche.telephone}</a></>}
        <br />{fiche.source} · reçue le {dateFr(fiche.dateCandidature)}
      </p>
    </aside>
  );
}

/**
 * D-671 (spec UX 19/12, §2.4) : colonne de droite de la fiche (grand écran) : ce qu'on pense de la candidature. Résumé en LECTURE : les avis restent
 * indépendants (chaque grille se remplit avant de voir les autres, RG-REC-118), les notes et les échanges sont dans leur onglet. Aucun score ne décide.
 */
export function ColonneEvaluation({ fiche, onNotes, onEntretiens }: { fiche: FicheVue; onNotes: () => void; onEntretiens: () => void }) {
  const avis = fiche.avis;
  const dernieres = fiche.historique.slice(0, 6);
  return (
    <aside className={s.colEvaluation} aria-label="Évaluation et activité">
      <section className={s.carteLaterale}>
        <h3>Grille d&apos;évaluation</h3>
        {!avis ? <p className="legende">Aucune grille terminée pour le moment.</p> : (
          <>
            <p className={s.avisResume}>
              <span>{avis.grillesTerminees === 1 ? "1 avis reçu" : `${avis.grillesTerminees} avis reçus`}{avis.grillesEnCours > 0 ? ` · ${avis.grillesEnCours} en cours` : ""}</span>
              {(["tres_satisfaisant", "satisfaisant", "a_approfondir"] as const).filter((a) => avis.comptes[a] > 0).map((a) => <Badge key={a} statut={a === "a_approfondir" ? "attention" : "succes"} icone={null}>{APPRECIATION_LIBELLE[a]} · {avis.comptes[a]}</Badge>)}
            </p>
            <p className="legende">Avis indépendants : chaque évaluateur note avant de voir les autres.</p>
          </>
        )}
        <Bouton variante="discret" compact onClick={onEntretiens}>Voir les entretiens</Bouton>
      </section>
      <section className={s.carteLaterale}>
        <h3>Notes</h3>
        <p className="legende">Note uniquement des éléments objectifs en lien avec le poste.</p>
        <Bouton variante="discret" compact onClick={onNotes}>Lire et ajouter des notes</Bouton>
      </section>
      <section className={s.carteLaterale}>
        <h3>Activité</h3>
        <ol className={s.activiteListe}>
          {dernieres.map((l, i) => <li key={i}><span className={s.meta}>{dateHeure(l.quand)}</span> {LIBELLE_EVENEMENT[l.evenement] ?? l.evenement}</li>)}
        </ol>
        {fiche.historique.length > dernieres.length && <Bouton variante="discret" compact onClick={onNotes}>Tout l&apos;historique</Bouton>}
      </section>
    </aside>
  );
}

/** D-411 : onglet « Entretiens et avis » : avis des entretiens (RG-REC-118) et planification, sortis du dossier. */
function OngletEntretiens({ fiche, ouverte, recharger, grille, onGrille }: { fiche: FicheVue; ouverte: boolean; recharger: () => Promise<void>; grille: string | null; onGrille: (id: string | null) => void }) {
  const modifiable = !fiche.lectureSeule && ouverte;
  return (
    <div id="panneau-entretiens" role="tabpanel" aria-labelledby="onglet-entretiens" className={s.pile}>
      {fiche.avis && <AvisEntretiens avis={fiche.avis} onGrille={onGrille} />}
      <PlanificationEntretien fiche={fiche} modifiable={modifiable} peutAnnuler={!fiche.lectureSeule} recharger={recharger} grille={grille} onGrille={onGrille} />
    </div>
  );
}

function OngletNotes({ fiche }: { fiche: FicheVue }) {
  const [notes, setNotes] = useState<NoteVue[] | null>(null);
  const [echanges, setEchanges] = useState<EchangeVue[]>([]);
  const [texte, setTexte] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const modifiable = !fiche.lectureSeule;
  const charger = useCallback(async () => {
    try {
      const r = await actionNotes(fiche.id);
      setNotes(r.statut === "ok" ? r.notes : []);
      setEchanges(r.statut === "ok" ? r.echanges : []);
      if (r.statut !== "ok") setMessage("Oups, les notes n'ont pas pu être ouvertes.");
    } catch { setMessage("Oups, les notes n'ont pas pu être ouvertes."); setNotes([]); }
  }, [fiche.id]);
  useEffect(() => { charger(); }, [charger]);
  async function ajouter() {
    setOccupe(true); setMessage(null);
    try {
      const r = await actionAjouterNote(fiche.id, texte, null);
      if ("statut" in r && r.statut === "ok") { setTexte(""); setMessage("Note ajoutée."); await charger(); }
      else setMessage("message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché.");
    } catch { setMessage("Oups, ça n'a pas marché : rien n'a été ajouté."); }
    setOccupe(false);
  }
  return (
    <div id="panneau-suivi" role="tabpanel" aria-labelledby="onglet-suivi" className={s.pile}>
      {notes === null ? <p>Je prépare les notes…</p> : notes.length === 0 ? <p className="vide">Aucune note pour le moment.</p> : (
        <ul className={s.chronologie}>
          {notes.map((n) => <li key={n.id}><span className={s.meta}>{dateHeure(n.quand)} — {n.auteur}{n.auteurInactif ? " (inactif)" : ""}</span><div className={s.note}>{n.texte}</div></li>)}
        </ul>
      )}
      {modifiable ? (
        <div className={s.pile}>
          <ZoneTexte id="note" libelle="Ajouter une note" value={texte} onChange={(e) => setTexte(e.target.value)} aide={`Note uniquement des éléments objectifs en lien avec le poste. ${texte.length} / 2 000 caractères`} />
          <div><Bouton compact disabled={occupe || !texte.trim()} onClick={ajouter}>Ajouter la note</Bouton></div>
        </div>
      ) : <p className="legende">Cette candidature est « {fiche.colonne} » : tu ne peux plus ajouter de note.</p>}
      {message && <Banniere statut="info"><p>{message}</p></Banniere>}
      <EchangesCandidat carteId={fiche.id} echanges={echanges} modifiable={modifiable} apres={charger} />
    </div>
  );
}

export function OngletHistorique({ fiche }: { fiche: FicheVue }) {
  return (
    <div id="historique-candidat">
      <ol className={s.chronologie}>
        {fiche.historique.map((l, i) => (
          <li key={i}>
            {/* D-124 : lignes de demandes du candidat : date et auteur, jamais une valeur ni un motif ; pas de « en <colonne> » (ce n'est pas un mouvement) */}
            {l.evenement === "coordonnees_corrigees" || l.evenement === "cv_efface" ? (
              <>
                <strong>{l.evenement === "cv_efface" ? HISTORIQUE_CV_EFFACE : historiqueCoordonnees(l.commentaire)}</strong>
                <br /><span className={s.meta}>{dateHeure(l.quand)} — {l.auteur}{l.auteurInactif ? " (inactif)" : ""}</span>
              </>
            ) : (
              <>
                <strong>{l.evenement === "creation" && l.auteur.startsWith("Système (site carrière)") ? "Candidature créée par le site carrière" : (LIBELLE_EVENEMENT[l.evenement] ?? l.evenement)}{l.de ? ` : ${l.de} → ${l.vers}` : ` en ${l.vers}`}</strong>
                <br /><span className={s.meta}>{dateHeure(l.quand)} — {l.auteur}{l.auteurInactif ? " (inactif)" : ""}</span>
                {l.motif && <><br /><span>Motif : {l.motif}</span></>}
                {l.commentaire && <><br /><span className={s.meta}>{l.commentaire}</span></>}
              </>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** RG-REC-118 (D-280) : bloc « Avis des entretiens ». Présentation seule : les comptes arrivent calculés par le serveur. */
export function AvisEntretiens({ avis, onGrille }: { avis: SyntheseAvis; onGrille: (id: string | null) => void }) {
  const ordre: Appreciation[] = ["tres_satisfaisant", "satisfaisant", "a_approfondir"];
  const ton: Record<Appreciation, "succes" | "neutre" | "attention"> = { tres_satisfaisant: "succes", satisfaisant: "neutre", a_approfondir: "attention" };
  return (
    <section aria-labelledby="h-avis" className={s.blocFiche}>
      <h3 id="h-avis">Avis des entretiens</h3>
      {avis.grillesTerminees === 0 ? (
        <p className="vide">{avis.grillesEnCours === 1 ? "1 grille en cours, pas encore terminée." : `${avis.grillesEnCours} grilles en cours, pas encore terminées.`}</p>
      ) : (
        <>
          <p className={s.avisResume}>
            <span>{avis.grillesTerminees === 1 ? "1 grille terminée" : `${avis.grillesTerminees} grilles terminées`}{avis.grillesEnCours > 0 ? ` · ${avis.grillesEnCours} en cours` : ""}</span>
            {ordre.filter((a) => avis.comptes[a] > 0).map((a) => <Badge key={a} statut={ton[a]} icone={null}>{APPRECIATION_LIBELLE[a]} · {avis.comptes[a]}</Badge>)}
          </p>
          {/* D-289 : avis Oui / Non des évaluateurs, comptés et jamais transformés en décision */}
          {(avis.recommandations.oui > 0 || avis.recommandations.non > 0) && (
            <p className={s.avisResume}>
              <span>Recommandations</span>
              {avis.recommandations.oui > 0 && <Badge statut="succes" icone={null}>Oui · {avis.recommandations.oui}</Badge>}
              {avis.recommandations.non > 0 && <Badge statut="attention" icone={null}>Non · {avis.recommandations.non}</Badge>}
            </p>
          )}
          <ul className={s.avisListe}>
            {avis.avis.map((x) => (
              <li key={x.entretienId}>
                <span className={s.meta}>Entretien du {dateFr(x.debut.slice(0, 10))}{x.recommandation ? ` · ${x.recommandation === "oui" ? "Recommande" : "Ne recommande pas"}` : ""}</span>
                {x.synthese ? <q>{x.synthese}</q> : <span className="vide">Pas de synthèse écrite.</span>}
                <Bouton variante="discret" compact onClick={() => onGrille(x.entretienId)}>Ouvrir la grille</Bouton>
              </li>
            ))}
          </ul>
          <p className="legende">Les appréciations aident à préparer la décision ; elles ne la prennent pas.</p>
        </>
      )}
    </section>
  );
}
