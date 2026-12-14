"use client";
/**
 * SC-03 : formulaire de candidature (RG-CAR-05 à 08, 11). Rien n'est conservé avant l'envoi (ni brouillon, ni stockage du navigateur) : les valeurs saisies
 * restent à l'écran en cas d'erreur. Le serveur refait TOUS les contrôles (l'écran ne protège rien). Les erreurs viennent de la liste unique de messages.
 */
import ReponseChoixMultiple from "@/components/recrutement/ReponseChoixMultiple";
import { useRef, useState } from "react";
import { actionDeposer, type ReponseDepot } from "@/app/carrieres/actions";
import { Banniere, Bouton, Champ, Choix, LienBouton, MessageErreurChamp, Selecteur, ZoneTexte } from "@/components/ui/base";
import { CONSIGNE_REPONSES, MAX_REPONSE, type QuestionOffre } from "@/lib/recrutement/questions-offre";
import { CHAMP_DOCUMENT, CONSIGNE_DOCUMENTS, GENRES_DOCUMENT, LIBELLE_DOCUMENT, type GenreDocument } from "@/lib/recrutement/documents-regles";
import { MSG_CAR } from "@/lib/carriere/messages";
import { LIMITES, messageCv, resumeErreurs, type ErreursDepot } from "@/lib/carriere/regles";
import CompetencesDetectees from "./CompetencesDetectees";
import AccuseReception from "./AccuseReception";
import ContactCv, { estCvManquant } from "./ContactCv";
import DepotFerme from "./DepotFerme";
import s from "./carriere.module.css";

interface Props {
  /** D-417 : compétences de l'offre (publiques), cherchées dans le CV en plus du référentiel. */ competencesOffre?: string[];
  jeton: string; intitule: string; reference: string; emailRh: string | null; demo: boolean; texteInformation: React.ReactNode;
  /** Résumé de l'offre en tête (RG-CAR-05 point 6) */ resume: string;
  /** D-204 : questions du recruteur (facultatives, 5 au plus). */ questions?: QuestionOffre[];
}
type Erreurs = ErreursDepot & { cv?: string } & Record<string, string | undefined>;
const ORDRE: { cle: keyof Erreurs; libelle: string; champ: string }[] = [
  { cle: "nom", libelle: "Nom", champ: "nom" }, { cle: "prenom", libelle: "Prénom", champ: "prenom" }, { cle: "email", libelle: "Adresse e-mail", champ: "email" },
  { cle: "telephone", libelle: "Téléphone", champ: "telephone" }, { cle: "cv", libelle: "Votre CV", champ: "cv" }, { cle: "message", libelle: "Message", champ: "message" },
  { cle: "case", libelle: "Case à cocher", champ: "case" },
];
const taille = (o: number) => (o >= 1024 * 1024 ? `${(o / 1024 / 1024).toFixed(1).replace(".", ",")} Mo` : `${Math.max(1, Math.round(o / 1024))} Ko`);

export default function FormulaireCandidature({ jeton, intitule, reference, emailRh, demo, texteInformation, resume, questions = [], competencesOffre = [] }: Props) {
  const [rep, setRep] = useState<Record<string, string>>({});
  const [docs, setDocs] = useState<Partial<Record<GenreDocument, File>>>({});
  const [v, setV] = useState({ nom: "", prenom: "", email: "", telephone: "", message: "" });
  const [accepte, setAccepte] = useState(false);
  const [fichier, setFichier] = useState<File | null>(null);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [bandeau, setBandeau] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [recu, setRecu] = useState<Extract<ReponseDepot, { statut: "recu" }> | null>(null);
  const [fermee, setFermee] = useState(false);
  // Le dépôt s'est fermé pendant l'envoi (M-CAR-82)
  const [depotFerme, setDepotFerme] = useState(false);
  const [competences, setCompetences] = useState<string[] | null>(null);
  const [fichierRetire, setFichierRetire] = useState(false);
  const resumeRef = useRef<HTMLDivElement>(null);
  const piege = useRef<HTMLInputElement>(null);
  const maj = (k: keyof typeof v, val: string) => setV((x) => ({ ...x, [k]: val }));

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    if (occupe) return; // un double clic ne crée qu'une candidature
    setBandeau(null); setErreurs({}); setFichierRetire(false);
    // Confort : un fichier trop lourd n'est pas envoyé (le serveur refait de toute façon le contrôle sur le contenu reçu)
    if (fichier && fichier.size > LIMITES.cvOctets) {
      setErreurs({ cv: messageCv("taille", fichier.size) }); setFichier(null); setFichierRetire(true);
      setTimeout(() => resumeRef.current?.focus(), 0);
      return;
    }
    setOccupe(true);
    const fd = new FormData();
    for (const [k, val] of Object.entries(v)) fd.set(k, val);
    for (const [k, val] of Object.entries(rep)) fd.set(`q${k}`, val);
    for (const g of GENRES_DOCUMENT) { const f = docs[g]; if (f) fd.set(CHAMP_DOCUMENT[g], f); }
    if (accepte) fd.set("case", "on");
    if (fichier) fd.set("cv", fichier);
    if (fichier && competences) fd.set("competences", JSON.stringify(competences));
    fd.set("jeton", jeton);
    fd.set("site_web", piege.current?.value ?? "");
    let r: ReponseDepot;
    try { r = await actionDeposer(fd); } catch { r = { statut: "probleme" }; }
    setOccupe(false);
    if (r.statut === "recu") { setRecu(r); window.history.replaceState(null, "", "/carrieres/candidature-recue"); window.scrollTo(0, 0); return; }
    if (r.statut === "offre_fermee") { setFermee(true); return; }
    if (r.statut === "champs") {
      setErreurs(r.erreurs);
      if (r.retireCv) { setFichier(null); setFichierRetire(true); }
    } else if (r.statut === "limite") setBandeau(MSG_CAR.TROP_DE_DEMANDES);
    else if (r.statut === "indisponible") { setDepotFerme(true); window.scrollTo(0, 0); return; }
    else setBandeau(MSG_CAR.PROBLEME);
    setTimeout(() => resumeRef.current?.focus(), 0);
  }

  if (recu) return <AccuseReception intitule={recu.intitule} quand={recu.quand} reference={recu.reference} emailRh={emailRh} />;
  if (depotFerme) return <DepotFerme intitule={intitule} reference={reference} apresEnvoi />;
  if (fermee) {
    return (
      <div className={s.vide}>
        <h1>{MSG_CAR.OFFRE_FERMEE_ENVOI}</h1>
        <LienBouton href="/carrieres">Voir les autres offres</LienBouton>
      </div>
    );
  }
  const liste = [...ORDRE.filter((o) => erreurs[o.cle]), ...GENRES_DOCUMENT.filter((g) => erreurs[CHAMP_DOCUMENT[g]]).map((g) => ({ cle: CHAMP_DOCUMENT[g], libelle: LIBELLE_DOCUMENT[g], champ: CHAMP_DOCUMENT[g] })), ...questions.filter((q) => erreurs[`q${q.rang}`]).map((q) => ({ cle: `q${q.rang}`, libelle: `Question ${q.rang}`, champ: `question-${q.rang}` }))];
  const err = (k: keyof Erreurs) => erreurs[k] ?? null;
  const contactCv = estCvManquant(erreurs.cv) && !!emailRh;
  return (
    <form className={s.formulaire} onSubmit={envoyer} noValidate aria-busy={occupe}>
      <LienBouton href={`/carrieres/${reference}`} variante="secondaire" icone="retour" className={s.retour}>Revenir à l&apos;offre</LienBouton>
      <div className={s.titre}>
        <h1>Postuler : {intitule}</h1>
        <p className={s.meta}>{resume}</p>
        <p className="legende">{MSG_CAR.OBLIGATOIRES}</p>
      </div>
      <div ref={resumeRef} tabIndex={-1}>
        {bandeau && <Banniere statut="erreur" role="alert"><p>{bandeau}</p></Banniere>}
        {liste.length > 0 && (
          <div className={s.resume} role="alert">
            <p><strong>{resumeErreurs(liste.length)}</strong></p>
            <ul>{liste.map((o) => <li key={o.cle}><a href={`#${o.champ}`}>{o.libelle}</a> : {erreurs[o.cle as string]}</li>)}</ul>
          </div>
        )}
      </div>
      <fieldset className={s.section} style={{ border: 0, padding: 0, margin: 0 }}>
        <legend><h2>1. Vos coordonnées</h2></legend>
        <div className={s.grille2}>
          <Champ id="nom" libelle="Nom" obligatoire autoComplete="family-name" aria-required="true" value={v.nom} onChange={(e) => maj("nom", e.target.value)} erreur={err("nom")} />
          <Champ id="prenom" libelle="Prénom" obligatoire autoComplete="given-name" aria-required="true" value={v.prenom} onChange={(e) => maj("prenom", e.target.value)} erreur={err("prenom")} />
        </div>
        <Champ id="email" type="email" libelle="Adresse e-mail" obligatoire autoComplete="email" aria-required="true" value={v.email} onChange={(e) => maj("email", e.target.value)} erreur={err("email")}
          aide="Utilisez une adresse que vous consultez : c'est avec elle que vous pourrez faire valoir vos droits sur vos données." />
        <Champ id="telephone" type="tel" libelle="Téléphone (facultatif)" autoComplete="tel" value={v.telephone} onChange={(e) => maj("telephone", e.target.value)} erreur={err("telephone")}
          aide="Chiffres, espaces, points ou tirets. Le + est accepté au début (exemple : 06 00 00 00 00)." />
      </fieldset>
      <section className={s.section}>
        <h2>2. Votre CV</h2>
        <div className={s.fichierChoisi}>
          <label htmlFor="cv" className="sous-titre">Votre CV <span aria-hidden="true">*</span></label>
          <input id="cv" name="cv" type="file" accept="application/pdf" required aria-required="true" aria-invalid={err("cv") ? true : undefined}
            aria-describedby={err("cv") ? `cv-erreur cv-aide${contactCv ? " cv-contact" : ""}` : "cv-aide"}
            onChange={(e) => { setFichier(e.target.files?.[0] ?? null); setFichierRetire(false); }} key={fichier ? "avec" : "sans"} />
        </div>
        <p id="cv-aide" className="legende">Obligatoire. Un seul fichier PDF, 2 Mo au plus. N&apos;y joignez ni photo ni pièce d&apos;identité.</p>
        <p role="status" className="legende">
          {fichier ? <>Fichier choisi : {fichier.name} ({taille(fichier.size)}). <Bouton variante="discret" compact onClick={() => { setFichier(null); setFichierRetire(false); }}>Retirer le fichier</Bouton></> : fichierRetire ? MSG_CAR.CV_RETIRE : "Aucun fichier choisi"}
        </p>
        <CompetencesDetectees fichier={fichier} competencesOffre={competencesOffre} onChange={setCompetences} />
        {err("cv") && <MessageErreurChamp id="cv-erreur">{err("cv")!}</MessageErreurChamp>}
        {/* M-CAR-80 : contact RH sous le message « CV manquant » (variante a seulement), absent du résumé ; aucune voie de candidature alternative */}
        {contactCv && <ContactCv emailRh={emailRh} />}
      </section>
      {questions.length > 0 && (
        <section className={s.section}>
          <h2>Questions du recruteur</h2>
          <p className="legende">{CONSIGNE_REPONSES}</p>
          {questions.map((q) => {
            const k = String(q.rang);
            const e = erreurs[`q${q.rang}`] ?? undefined;
            const libelle = `${q.libelle}${q.obligatoire ? "" : " (facultatif)"}`;
            return q.genre === "choix_multiple" ? (
              <ReponseChoixMultiple key={q.rang} id={`question-${q.rang}`} libelle={libelle} obligatoire={q.obligatoire} options={q.options} valeur={rep[k] ?? ""} onChange={(v) => setRep((x) => ({ ...x, [k]: v }))} erreur={e} />
            ) : q.genre === "choix" ? (
              <Selecteur key={q.rang} id={`question-${q.rang}`} libelle={libelle} obligatoire={q.obligatoire} value={rep[k] ?? ""} onChange={(ev) => setRep((x) => ({ ...x, [k]: ev.target.value }))} erreur={e}>
                <option value="">À choisir</option>
                {q.options.map((o) => <option key={o} value={o}>{o}</option>)}
              </Selecteur>
            ) : (
              <ZoneTexte key={q.rang} id={`question-${q.rang}`} libelle={libelle} obligatoire={q.obligatoire} value={rep[k] ?? ""} onChange={(ev) => setRep((x) => ({ ...x, [k]: ev.target.value }))} erreur={e} aide={`${(rep[k] ?? "").length} / ${MAX_REPONSE} caractères`} />
            );
          })}
        </section>
      )}
      <section className={s.section}>
        <h2>Documents complémentaires (facultatif)</h2>
        <p className="legende">{CONSIGNE_DOCUMENTS}</p>
        {GENRES_DOCUMENT.map((g) => {
          const e = erreurs[CHAMP_DOCUMENT[g]];
          const f = docs[g];
          return (
            <div key={g} className={s.fichierChoisi}>
              <label htmlFor={CHAMP_DOCUMENT[g]} className="sous-titre">{LIBELLE_DOCUMENT[g]} (facultatif)</label>
              <input id={CHAMP_DOCUMENT[g]} name={CHAMP_DOCUMENT[g]} type="file" accept="application/pdf" aria-invalid={e ? true : undefined} aria-describedby={e ? `${CHAMP_DOCUMENT[g]}-erreur` : undefined}
                onChange={(ev) => { const x = ev.target.files?.[0]; setDocs((d) => { const n = { ...d }; if (x) n[g] = x; else delete n[g]; return n; }); }} key={f ? `avec-${g}` : `sans-${g}`} />
              {f && <p className="legende">Fichier choisi : {f.name} ({taille(f.size)}). <Bouton variante="discret" compact onClick={() => setDocs((d) => { const n = { ...d }; delete n[g]; return n; })}>Retirer le fichier</Bouton></p>}
              {e && <MessageErreurChamp id={`${CHAMP_DOCUMENT[g]}-erreur`}>{e}</MessageErreurChamp>}
            </div>
          );
        })}
      </section>
      <section className={s.section}>
        <h2>3. Votre message (facultatif)</h2>
        <ZoneTexte id="message" libelle="Parlez de votre intérêt pour le poste. N'indiquez aucune information de santé, familiale, religieuse, politique ou syndicale." rows={6}
          value={v.message} onChange={(e) => maj("message", e.target.value)} erreur={err("message")} />
        <p className={s.compteur} aria-live={v.message.length >= 900 ? "polite" : "off"}>{Array.from(v.message).length} / 1 000 caractères</p>
      </section>
      <section className={s.section}>
        <h2>4. Conditions générales</h2>
        {/* D-160 : tout le texte d'information (RG-CAR-08) est regroupé dans les conditions générales, lisibles en un clic ; le candidat n'a plus qu'à cocher */}
        <details className={s.conditions}>
          <summary>{MSG_CAR.CONDITIONS_RESUME}</summary>
          <div className={s.conditionsTexte}>
            {texteInformation}
            <p><a href="/carrieres/mentions-legales" target="_blank" rel="noopener">{MSG_CAR.MENTIONS} (s&apos;ouvre dans un nouvel onglet)</a></p>
          </div>
        </details>
        <div>
          <Choix id="case" checked={accepte} onChange={(e) => setAccepte(e.target.checked)} aria-required="true" aria-invalid={err("case") ? true : undefined} aria-describedby={err("case") ? "case-erreur" : undefined}>
            {MSG_CAR.CASE_LIBELLE} <span aria-hidden="true">*</span>
          </Choix>
          {err("case") && <MessageErreurChamp id="case-erreur">{err("case")!}</MessageErreurChamp>}
        </div>
      </section>
      {/* Champ-piège : hors écran, hors clavier, hors lecteur d'écran, sans libellé qui le décrive ; aucun message ne le mentionne */}
      <div className={s.piege} aria-hidden="true"><input ref={piege} type="text" name="site_web" tabIndex={-1} autoComplete="off" defaultValue="" /></div>
      {demo && <Banniere statut="attention"><p>{MSG_CAR.BANDEAU_DEMO}</p></Banniere>}
      <p className="legende">{MSG_CAR.SOUS_BOUTON}</p>
      <div className={s.actionsForm}>
        <Bouton type="submit" enCours={occupe} aria-busy={occupe}>{occupe ? "Envoi en cours…" : "Envoyer ma candidature"}</Bouton>
        <LienBouton href={`/carrieres/${reference}`} variante="danger">Annuler et revenir à l&apos;offre</LienBouton>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{occupe ? "Envoi en cours" : ""}</p>
    </form>
  );
}
