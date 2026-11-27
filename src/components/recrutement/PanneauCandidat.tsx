"use client";
/**
 * RB-10 : fiche candidat en panneau superposé (CDC §7.3). Les données arrivent à l'OUVERTURE ; les notes à l'ouverture de leur onglet.
 * Aucun score, aucun pourcentage, aucun classement (RG-REC-27). Textes affichés comme du texte (aucun HTML interprété).
 */
import { useCallback, useEffect, useState } from "react";
import { actionAjouterNote, actionAjouterVivier, actionFiche, actionFichierCv, actionLienCv, actionNotes } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Champ, ChampFichier, Definitions, ZoneTexte } from "@/components/ui/base";
import { actionEffacerCarriere } from "@/app/(app)/recrutement/actions-carriere";
import { FenetreConfirmation, OngletsEtat, PanneauLateral } from "@/components/ui/interactifs";
import type { CarteVue } from "@/lib/recrutement/candidats";
import type { FicheVue, NoteVue } from "@/lib/recrutement/fiche";
import { dateFr, utcVersParis } from "@/lib/recrutement/regles";
import { dateHeure } from "@/lib/format";
import { FenetreConsentement, lireReponse } from "./FormulairesVivier";
import ModelesRefus from "./ModelesRefus";
import PlanificationEntretien from "./PlanificationEntretien";
import s from "./recrutement.module.css";

type Onglet = "candidature" | "notes" | "historique";
const LIBELLE_EVENEMENT: Record<string, string> = { creation: "Candidature créée", creation_vivier: "Candidature créée depuis le vivier", avance: "Avancée", retour: "Retour en arrière", refus: "Refus", integration: "Intégration", cloture_auto: "Clôture automatique" };

export default function PanneauCandidat({ carte, ouverte, onFermer, poste }: { carte: CarteVue; estRh?: boolean; ouverte: boolean; onFermer: () => void; /** Intitulé de l'offre, pour les modèles de refus. */ poste?: string }) {
  const [fiche, setFiche] = useState<FicheVue | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [onglet, setOnglet] = useState<Onglet>("candidature");

  const charger = useCallback(async () => {
    try {
      const r = await actionFiche(carte.id);
      if (r.statut === "ok") { setFiche(r.fiche); setErreur(null); }
      else setErreur("Oups, cette fiche n'a pas pu être ouverte. Vérifie ta connexion, puis réessaie.");
    } catch { setErreur("Oups, cette fiche n'a pas pu être ouverte. Vérifie ta connexion, puis réessaie."); }
  }, [carte.id]);
  useEffect(() => { charger(); }, [charger]);

  return (
    <PanneauLateral
      titre={`${carte.prenom} ${carte.nom}`} sousTitre={<p className={s.meta}>Étape : {fiche?.colonne ?? carte.colonne}</p>}
      libelleFermer="Fermer" onFermer={onFermer} fermerSurVoile
    >
      <div className={s.pile}>
        <OngletsEtat
          etiquette="Sections de la fiche" actif={onglet} onChoisir={setOnglet}
          onglets={[{ id: "candidature", libelle: "Candidature" }, { id: "notes", libelle: "Notes" }, { id: "historique", libelle: "Historique" }]}
        />
        {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
        {!fiche && !erreur && <p>Je prépare la fiche…</p>}
        {fiche && onglet === "candidature" && <OngletCandidature fiche={fiche} ouverte={ouverte} recharger={charger} poste={poste} />}
        {fiche && onglet === "notes" && <OngletNotes fiche={fiche} />}
        {fiche && onglet === "historique" && <OngletHistorique fiche={fiche} />}
      </div>
    </PanneauLateral>
  );
}

function OngletCandidature({ fiche, ouverte, recharger, poste }: { fiche: FicheVue; ouverte: boolean; recharger: () => Promise<void>; poste?: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [lien, setLien] = useState("");
  const [occupe, setOccupe] = useState(false);
  const [fenetreVivier, setFenetreVivier] = useState(false);
  const [messageVivier, setMessageVivier] = useState<string | null>(null);
  const [effacement, setEffacement] = useState(false);
  const [messageEffacement, setMessageEffacement] = useState<string | null>(null);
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
    <div id="panneau-candidature" role="tabpanel" aria-labelledby="onglet-candidature" className={s.pile}>
      <Definitions elements={[
        { cle: "email", terme: "E-mail", valeur: fiche.email },
        { cle: "tel", terme: "Téléphone", valeur: fiche.telephone ?? "Non renseigné" },
        { cle: "source", terme: "Source", valeur: fiche.source },
        { cle: "date", terme: "Date de candidature", valeur: dateFr(fiche.dateCandidature) },
      ]} />
      {fiche.interne && (
        <section aria-labelledby="h-interne" className={s.encartInterne}>
          <h3 id="h-interne">Candidature interne</h3>
          {/* Aucune donnée de la fiche collaborateur (salaire, absences, évaluations, poste actuel) : identité, e-mail, compétences et message seulement */}
          <p>{fiche.interne.message ? <>Message du candidat : « {fiche.interne.message} »</> : "Aucun message."}</p>
          {fiche.interne.identifiant !== undefined && <p className="legende">Identifiant du collaborateur (visible du service RH seulement) : {fiche.interne.identifiant}.</p>}
          {fiche.interne.identifiant !== undefined && <p className="legende">À la décision d&apos;embauche : pas de « Créer le collaborateur », la fiche existe déjà ; la mise à jour du poste se fait par le fichier d&apos;import.</p>}
        </section>
      )}
      {fiche.site && (
        <section aria-labelledby="h-site">
          <h3 id="h-site">Message du candidat</h3>
          {/* Texte brut : jamais interprété (rgpd §6, XSS) */}
          {fiche.site.message ? <p style={{ whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{fiche.site.message}</p> : <p className="vide">Aucun message.</p>}
          <h3 id="h-info">Information du candidat</h3>
          <p>Information acceptée le {dateFr(utcVersParis(fiche.site.infoAcceptee.quand).date)} à {utcVersParis(fiche.site.infoAcceptee.quand).heure} (texte v{fiche.site.infoAcceptee.version})</p>
          {fiche.site.reference && <p>Référence de candidature : {fiche.site.reference}</p>}
        </section>
      )}
      <section aria-labelledby="h-comp">
        <h3 id="h-comp">Compétences déclarées</h3>
        {fiche.competences.length ? <ul className={s.pastilles}>{fiche.competences.map((x) => <li key={x}><Badge statut="neutre">{x}</Badge></li>)}</ul> : <p className="vide">Aucune compétence déclarée.</p>}
      </section>
      <section aria-labelledby="h-cmp">
        <h3 id="h-cmp">Comparatif de compétences</h3>
        <p className="legende">Aide à la lecture : le comparatif ne note personne et ne décide de rien. C'est toi qui choisis.</p>
        {fiche.comparatif === null ? <p>Aucun collaborateur actif n'occupe ce poste : comparatif impossible.</p> : (
          <div className={s.trois}>
            <div><h4>En commun</h4>{liste(fiche.comparatif.communes)}</div>
            <div><h4>Manquantes pour le poste</h4>{liste(fiche.comparatif.manquantes)}</div>
            <div><h4>En plus chez le candidat</h4>{liste(fiche.comparatif.supplementaires)}</div>
          </div>
        )}
      </section>
      <section aria-labelledby="h-cv">
        <h3 id="h-cv">CV</h3>
        {fiche.cv?.type === "pdf" && <p><a className="lien-autonome" href={`/recrutement/cv/${fiche.id}`} target="_blank" rel="noopener noreferrer">Ouvrir le CV ({fiche.cv.nom ?? "PDF"})</a></p>}
        {fiche.cv?.type === "lien" && fiche.cv.lien && <p><a className="lien-autonome" href={fiche.cv.lien} target="_blank" rel="noopener noreferrer">Ouvrir le CV ({new URL(fiche.cv.lien).hostname})</a></p>}
        {fiche.site && fiche.cv?.type === "pdf" && <p className="legende">Ce fichier vient d&apos;un inconnu : ouvrez-le avec un lecteur à jour.</p>}
        {!fiche.cv && <p className="vide">Aucun CV.</p>}
        {modifiable && (
          <div className={s.pile}>
            {fiche.cv && <p className="legende">Le CV actuel sera supprimé.</p>}
            <ChampFichier id="cv-fichier" libelle="Joindre un PDF (2 Mo au plus)" accept="application/pdf,.pdf" disabled={occupe} onChange={(e) => { televerser(e.target.files?.[0]); e.target.value = ""; }} />
            <Champ id="cv-lien" libelle="… ou un lien https://" value={lien} onChange={(e) => setLien(e.target.value)} placeholder="https://" />
            <Bouton variante="secondaire" compact disabled={occupe || !lien.trim()} onClick={enregistrerLien}>Enregistrer le lien</Bouton>
          </div>
        )}
        {message && <Banniere statut="info"><p>{message}</p></Banniere>}
      </section>
      <section aria-labelledby="h-cons">
        <h3 id="h-cons">Conservation</h3>
        {fiche.site && c.genre === "refus" && <p>Conservation jusqu&apos;au {dateFr(c.jusqua)} (2 ans après la fin de la candidature).</p>}
        {fiche.site && c.genre === "integre" && <p>Conservation : voir la fiche d&apos;onboarding.</p>}
        {!fiche.site && c.genre === "refus" && <p>Conservation jusqu'au {dateFr(c.jusqua)} (2 ans après la fin de la candidature). En production, les candidatures non retenues seraient supprimées ou anonymisées à cette date.</p>}
        {c.genre === "en_cours" && <p>Conservation : calculée à la décision (2 ans après un refus).</p>}
        {!fiche.site && c.genre === "integre" && <p>Durée de conservation non applicable : les données sont reprises dans le dossier du salarié.</p>}
      </section>
      {fiche.vivier && (
        <section aria-labelledby="h-vivier">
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
      {fiche.site?.peutEffacer && (
        <section aria-labelledby="h-droits">
          <h3 id="h-droits">Droits du candidat</h3>
          <p className="legende">Sur demande écrite du candidat (accès, effacement, opposition), depuis l&apos;adresse de sa candidature. Réponse sous un mois.</p>
          <Bouton variante="danger" compact disabled={occupe} onClick={() => { setMessageEffacement(null); setEffacement(true); }}>Supprimer à la demande du candidat</Bouton>
          {messageEffacement && <Banniere statut="erreur"><p>{messageEffacement}</p></Banniere>}
          {effacement && (
            <FenetreConfirmation titre={`Supprimer la candidature de ${fiche.prenom} ${fiche.nom} ?`} libelleConfirmer="Supprimer définitivement" libelleAnnuler="Garder la candidature" danger enCours={occupe}
              onConfirmer={effacer} onAnnuler={() => setEffacement(false)}>
              <p>C&apos;est définitif : {fiche.colonne === "Intégré" ? "le CV, le message et les notes de cette personne seront supprimés (le reste suit son dossier de salarié)." : "la fiche, le CV, le message, les notes et l'historique de cette personne seront supprimés. Il ne restera qu'une trace anonyme (offre, source, mois)."}</p>
            </FenetreConfirmation>
          )}
        </section>
      )}
      {fiche.colonne === "Refusé" && poste && <ModelesRefus prenom={fiche.prenom} nom={fiche.nom} poste={poste} />}
      <PlanificationEntretien fiche={fiche} modifiable={modifiable} recharger={recharger} />
    </div>
  );
}

const liste = (l: string[]) => (l.length ? <ul className={s.liste}>{l.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="vide">Aucune.</p>);

function OngletNotes({ fiche }: { fiche: FicheVue }) {
  const [notes, setNotes] = useState<NoteVue[] | null>(null);
  const [texte, setTexte] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const modifiable = !fiche.lectureSeule;
  const charger = useCallback(async () => {
    try {
      const r = await actionNotes(fiche.id);
      setNotes(r.statut === "ok" ? r.notes : []);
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
    <div id="panneau-notes" role="tabpanel" aria-labelledby="onglet-notes" className={s.pile}>
      <p className="legende">Visible seulement du service RH et du manager de l'offre. Une note ne se modifie pas : pour corriger, ajoute une nouvelle note.</p>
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
    </div>
  );
}

function OngletHistorique({ fiche }: { fiche: FicheVue }) {
  return (
    <div id="panneau-historique" role="tabpanel" aria-labelledby="onglet-historique">
      <ol className={s.chronologie}>
        {fiche.historique.map((l, i) => (
          <li key={i}>
            <strong>{l.evenement === "creation" && l.auteur.startsWith("Système (site carrière)") ? "Candidature créée par le site carrière" : (LIBELLE_EVENEMENT[l.evenement] ?? l.evenement)}{l.de ? ` : ${l.de} → ${l.vers}` : ` en ${l.vers}`}</strong>
            <br /><span className={s.meta}>{dateHeure(l.quand)} — {l.auteur}{l.auteurInactif ? " (inactif)" : ""}</span>
            {l.motif && <><br /><span>Motif : {l.motif}</span></>}
            {l.commentaire && <><br /><span className={s.meta}>{l.commentaire}</span></>}
          </li>
        ))}
      </ol>
    </div>
  );
}
