"use client";
/**
 * Bouton « Postuler » à 5 états et fenêtre de candidature (RI-01, RI-02 ; RG-INT-01 à 07 ; D-115). Présentation seule : l'état arrive calculé par le serveur,
 * qui relit tout à l'envoi. Aucune case à cocher (information, pas consentement, art. 6.1.b). D-161 : CV en PDF OBLIGATOIRE, fenêtre aérée en sections. Dans « Offres ouvertes », l'état de la candidature n'est JAMAIS
 * affiché (NC-4) : seulement « Candidature envoyée ». Le manager actuel n'est pas prévenu : aucun envoi vers lui.
 */
import ReponseChoixMultiple from "./ReponseChoixMultiple";
import { detecterCompetences } from "@/lib/cv/competences-cv";
import { extraireTextePdf } from "@/lib/cv/extraction-pdf";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionFormulaireInterne, actionPostuler } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, ChampFichier, Selecteur, ZoneTexte } from "@/components/ui/base";
import { CONSIGNE_REPONSES, MAX_REPONSE } from "@/lib/recrutement/questions-offre";
import { CHAMP_DOCUMENT, CONSIGNE_DOCUMENTS, GENRES_DOCUMENT, LIBELLE_DOCUMENT, type GenreDocument } from "@/lib/recrutement/documents-regles";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import { Icone } from "@/components/ui/Icone";
import type { EtatBouton, FormulairePostuler } from "@/lib/recrutement/interne";
import { INFO_INTERNE, MESSAGE_INTERNE_MAX } from "@/lib/recrutement/libelles-interne";
import { texteCode } from "@/lib/recrutement/messages";
import s from "./recrutement.module.css";

const RAISONS: Record<string, string> = { salaries: texteCode("INT_NON_ELIGIBLE"), vue_manager: texteCode("INT_VUE_MANAGER"), rh: texteCode("INT_RH") };

/** Présentation de l'état (sans accès au serveur) : utilisée par la page et par les tests de rendu. */
export function ZonePostuler({ etat, onPostuler }: { etat: EtatBouton | null; onPostuler: () => void }) {
  if (!etat) return null;
  if (etat.genre === "disponible") return <Bouton onClick={onPostuler} pleineLargeurMobile>Postuler</Bouton>;
  if (etat.genre === "deja") {
    return (
      <div className={s.zonePostuler}>
        <Badge statut="information" icone="coche">Candidature envoyée</Badge>
        <Link href="/recrutement/mes-candidatures" className="lien-autonome">Voir mes candidatures</Link>
      </div>
    );
  }
  if (etat.genre === "close") return <div className={s.zonePostuler}><Badge statut="inactif">Clôturée</Badge><p className="legende">{texteCode("INT_CLOTURE")}</p></div>;
  const texte = etat.genre === "conflit" ? texteCode("INT_CONFLIT") : RAISONS[etat.raison];
  return <p className={`legende ${s.raisonPostuler}`}><Icone nom="info" taille={16} /> {texte}</p>;
}

export default function PostulerClient({ offreId, intitule, etat }: { offreId: string; intitule: string; etat: EtatBouton | null }) {
  const routeur = useRouter();
  const [ouvert, setOuvert] = useState(false);
  const [form, setForm] = useState<FormulairePostuler | null>(null);
  const [chargement, setChargement] = useState(false);
  const [competences, setCompetences] = useState<string[]>([]);
  const [nouvelle, setNouvelle] = useState("");
  const [message, setMessage] = useState("");
  const [cv, setCv] = useState<File | null>(null);
  const [docs, setDocs] = useState<Partial<Record<GenreDocument, File>>>({});
  const [reperees, setReperees] = useState<string[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  // D-204 : réponses aux questions du recruteur et erreurs par question
  const [rep, setRep] = useState<Record<string, string>>({});
  const [erreursQ, setErreursQ] = useState<Record<string, string>>({});
  const [occupe, setOccupe] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  async function ouvrir() {
    setOuvert(true); setErreur(null); setChargement(true);
    try {
      const r = await actionFormulaireInterne(offreId);
      if (r.statut === "ok" && "formulaire" in r) { setForm(r.formulaire); setCompetences(r.formulaire.competences); }
      else setErreur("message" in r && typeof r.message === "string" ? r.message : texteCode("INT_ENVOI"));
    } catch { setErreur(texteCode("INT_ENVOI")); } finally { setChargement(false); }
  }
  async function envoyer() {
    if (occupe || !form) return; // double clic : une seule candidature
    if (!cv) { setErreur(texteCode("INT_CV_MANQUANT")); return; }
    setOccupe(true); setErreur(null);
    try {
      const fd = new FormData();
      fd.set("competences", JSON.stringify(competences));
      fd.set("message", message);
      fd.set("confirmeLigne", form.avertissement !== null ? "1" : "0");
      fd.set("cv", cv);
      for (const g of GENRES_DOCUMENT) { const f = docs[g]; if (f) fd.set(CHAMP_DOCUMENT[g], f); }
      fd.set("reponses", JSON.stringify(rep));
      setErreursQ({});
      const r = await actionPostuler(offreId, fd);
      if (r.statut === "ok") { setOuvert(false); setToast(`C'est envoyé ! Ta candidature à « ${intitule} » est reçue. Tu peux la suivre dans « Mes candidatures ».`); routeur.refresh(); }
      else {
        if ("champs" in r && r.champs) setErreursQ(r.champs);
        setErreur("message" in r && typeof r.message === "string" ? r.message : texteCode("INT_ENVOI"));
      }
    } catch { setErreur(texteCode("INT_ENVOI")); } finally { setOccupe(false); }
  }
  /** D-185 : le texte du CV est lu DANS LE NAVIGATEUR (le fichier ne part qu'à l'envoi) ; les compétences repérées s'ajoutent à la liste, à corriger. */
  async function preremplir(f: File) {
    try {
      if (f.size > 2 * 1024 * 1024) return;
      const texte = await extraireTextePdf(new Uint8Array(await f.arrayBuffer()));
      const trouvees = detecterCompetences(texte);
      setReperees(trouvees);
      setCompetences((actuelles) => {
        const res = [...actuelles];
        for (const c of trouvees) if (res.length < 20 && !res.some((x) => x.toLowerCase() === c.toLowerCase())) res.push(c);
        return res;
      });
    } catch { setReperees([]); }
  }
  const trop = message.length - MESSAGE_INTERNE_MAX;
  const ajouter = () => {
    const c = nouvelle.trim();
    if (c && competences.length < 20 && !competences.some((x) => x.toLowerCase() === c.toLowerCase())) setCompetences([...competences, c.slice(0, 50)]);
    setNouvelle("");
  };

  return (
    <>
      <ZonePostuler etat={etat} onPostuler={ouvrir} />
      {toast && <Toast type="succes" onFermer={() => setToast(null)}>{toast} <Link href="/recrutement/mes-candidatures">Mes candidatures</Link></Toast>}
      {ouvert && (
        <FenetreConfirmation
          titre={`Postuler : ${intitule}`}
          libelleConfirmer={occupe ? "Envoi…" : form?.avertissement ? "Je continue et j'envoie" : "Envoyer ma candidature"}
          libelleAnnuler="Annuler"
          enCours={occupe || chargement || !form}
          onAnnuler={() => setOuvert(false)}
          onConfirmer={envoyer}
        >
          <div className={s.postulerSections}>
            {chargement && <p role="status">Chargement…</p>}
            {erreur && <Banniere statut="erreur"><p role="alert">{erreur}</p></Banniere>}
            {form && (
              <>
                <Banniere statut="info"><p>{texteCode("INT_AVERTISSEMENT_MANAGER_ACTUEL")}</p></Banniere>
                {form.avertissement && <Banniere statut="attention" icone="attention"><p>{form.avertissement}</p></Banniere>}
                <section className={s.postulerSection} aria-labelledby="int-infos">
                  <h3 id="int-infos">Tes informations</h3>
                  <p className="legende">Ces informations viennent de ta fiche.</p>
                  <dl className={s.identiteInterne}>
                    <div><dt>Nom</dt><dd>{form.nom}</dd></div>
                    <div><dt>Prénom</dt><dd>{form.prenom}</dd></div>
                    <div><dt>E-mail</dt><dd>{form.email}</dd></div>
                  </dl>
                </section>
                <section className={s.postulerSection} aria-labelledby="int-cv">
                  <h3 id="int-cv">Ton CV <span aria-hidden="true">*</span></h3>
                  <p className="legende">Un seul fichier PDF, 2 Mo au plus. Le CV est obligatoire pour postuler.</p>
                  <div className={s.fichierCv}>
                    <ChampFichier id="int-cv-fichier" libelle={cv ? "Changer de fichier" : "Choisir un PDF"} accept="application/pdf" aria-required="true"
                      onChange={(e) => { const f = e.target.files?.[0] ?? null; setCv(f); setErreur(null); setReperees(null); if (f) void preremplir(f); }} />
                    <span aria-live="polite">{cv ? `${cv.name} (${cv.size >= 1024 * 1024 ? `${(cv.size / 1024 / 1024).toFixed(1).replace(".", ",")} Mo` : `${Math.max(1, Math.round(cv.size / 1024))} Ko`})` : "Aucun fichier choisi"}</span>
                  </div>
                </section>
                <section className={s.postulerSection} aria-labelledby="int-docs">
                  <h3 id="int-docs">Documents complémentaires (facultatif)</h3>
                  <p className="legende">{CONSIGNE_DOCUMENTS}</p>
                  {GENRES_DOCUMENT.map((g) => (
                    <div key={g} className={s.fichierCv}>
                      <ChampFichier id={`int-${CHAMP_DOCUMENT[g]}`} libelle={docs[g] ? `Changer : ${LIBELLE_DOCUMENT[g]}` : `Ajouter une ${LIBELLE_DOCUMENT[g].toLowerCase()}`} accept="application/pdf"
                        onChange={(e) => { const f = e.target.files?.[0]; setDocs((d) => { const n = { ...d }; if (f) n[g] = f; else delete n[g]; return n; }); setErreur(null); }} />
                      <span aria-live="polite">{docs[g] ? docs[g]!.name : "Aucun fichier choisi"}</span>
                      {docs[g] && <Bouton variante="discret" compact onClick={() => setDocs((d) => { const n = { ...d }; delete n[g]; return n; })}>Retirer</Bouton>}
                    </div>
                  ))}
                </section>
                <section className={s.postulerSection} aria-labelledby="int-comp">
                  <h3 id="int-comp">Tes compétences</h3>
                  {reperees !== null && (
                    <p className="legende" role="status">{reperees.length ? `Pré-remplies depuis ton CV (${reperees.length}) : retire celles qui ne te correspondent pas et ajoute les autres.` : "Je n'ai pas pu lire de compétence dans ce CV : ajoute-les toi-même."}</p>
                  )}
                  <ul className={s.pastillesInterne}>
                    {competences.map((c) => (
                      <li key={c}><Bouton variante="secondaire" compact onClick={() => setCompetences(competences.filter((x) => x !== c))} aria-label={`Retirer la compétence ${c}`}>{c} <Icone nom="croix" taille={14} /></Bouton></li>
                    ))}
                  </ul>
                  <div className={s.ajoutCompetence}>
                    <label htmlFor="int-nouvelle" className="sr-only">Ajouter une compétence</label>
                    <input id="int-nouvelle" type="text" maxLength={50} value={nouvelle} onChange={(e) => setNouvelle(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); ajouter(); } }} placeholder="Ajouter une compétence" />
                    <Bouton variante="secondaire" compact onClick={ajouter}>Ajouter</Bouton>
                  </div>
                  <p className="legende">Indique des compétences professionnelles uniquement : pas d&apos;information de santé, familiale ou syndicale.</p>
                </section>
                {form.questions.length > 0 && (
                  <section className={s.postulerSection} aria-labelledby="int-questions">
                    <h3 id="int-questions">Questions du recruteur</h3>
                    <p className="legende">{CONSIGNE_REPONSES}</p>
                    {form.questions.map((q) => {
                      const k = String(q.rang);
                      const libelle = `${q.libelle}${q.obligatoire ? "" : " (facultatif)"}`;
                      return q.genre === "choix_multiple" ? (
                        <ReponseChoixMultiple key={q.rang} id={`int-q-${q.rang}`} libelle={libelle} obligatoire={q.obligatoire} options={q.options} valeur={rep[k] ?? ""} onChange={(v) => setRep((x) => ({ ...x, [k]: v }))} erreur={erreursQ[`q${q.rang}`]} />
                      ) : q.genre === "choix" ? (
                        <Selecteur key={q.rang} id={`int-q-${q.rang}`} libelle={libelle} obligatoire={q.obligatoire} value={rep[k] ?? ""} onChange={(e) => setRep((x) => ({ ...x, [k]: e.target.value }))} erreur={erreursQ[`q${q.rang}`]}>
                          <option value="">À choisir</option>
                          {q.options.map((o) => <option key={o} value={o}>{o}</option>)}
                        </Selecteur>
                      ) : (
                        <ZoneTexte key={q.rang} id={`int-q-${q.rang}`} libelle={libelle} obligatoire={q.obligatoire} value={rep[k] ?? ""} onChange={(e) => setRep((x) => ({ ...x, [k]: e.target.value }))} erreur={erreursQ[`q${q.rang}`]} aide={`${(rep[k] ?? "").length} / ${MAX_REPONSE} caractères`} />
                      );
                    })}
                  </section>
                )}
                <section className={s.postulerSection} aria-labelledby="int-msg">
                  <h3 id="int-msg">Ton message</h3>
                  <ZoneTexte
                    id="int-message" libelle="Message (facultatif)" value={message} rows={5} onChange={(e) => setMessage(e.target.value)}
                    aide={`Parle de ton intérêt pour le poste. N'indique pas d'information de santé, familiale ou syndicale. ${message.length} / ${MESSAGE_INTERNE_MAX}`}
                    erreur={trop > 0 ? `Ton message fait ${message.length} caractères : ${trop} de trop. Raccourcis-le (${MESSAGE_INTERNE_MAX} au plus).` : undefined}
                  />
                </section>
                <details className={s.infoInterne}>
                  <summary>Avant d&apos;envoyer ta candidature : qui verra quoi</summary>
                  <p><strong>Ce qui est transmis</strong> : {INFO_INTERNE.transmis}</p>
                  <p><strong>Qui la voit</strong> : {INFO_INTERNE.quiVoit}</p>
                  <p><strong>Pourquoi</strong> : {INFO_INTERNE.pourquoi}</p>
                  <p><strong>Combien de temps</strong> : {INFO_INTERNE.duree}</p>
                  <p><strong>Tes droits</strong> : {INFO_INTERNE.droits}</p>
                </details>
              </>
            )}
          </div>
        </FenetreConfirmation>
      )}
    </>
  );
}
