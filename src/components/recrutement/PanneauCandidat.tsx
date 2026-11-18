"use client";
/**
 * RB-10 : fiche candidat en panneau superposé (CDC §7.3). Les données arrivent à l'OUVERTURE ; les notes à l'ouverture de leur onglet.
 * Aucun score, aucun pourcentage, aucun classement (RG-REC-27). Textes affichés comme du texte (aucun HTML interprété).
 */
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { actionAjouterNote, actionFiche, actionFichierCv, actionLienCv, actionNotes } from "@/app/(app)/recrutement/actions";
import { Bouton } from "@/components/ui/base";
import type { CarteVue } from "@/lib/recrutement/candidats";
import type { FicheVue, NoteVue } from "@/lib/recrutement/fiche";
import { dateFr } from "@/lib/recrutement/regles";
import { dateHeure } from "@/lib/format";
import PlanificationEntretien from "./PlanificationEntretien";
import s from "./recrutement.module.css";

type Onglet = "candidature" | "notes" | "historique";
const LIBELLE_EVENEMENT: Record<string, string> = { creation: "Candidature créée", avance: "Avancée", retour: "Retour en arrière", refus: "Refus", integration: "Intégration", cloture_auto: "Clôture automatique" };

export default function PanneauCandidat({ carte, ouverte, onFermer }: { carte: CarteVue; estRh?: boolean; ouverte: boolean; onFermer: () => void }) {
  const idTitre = useId();
  const [fiche, setFiche] = useState<FicheVue | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [onglet, setOnglet] = useState<Onglet>("candidature");
  const refPanneau = useRef<HTMLDivElement>(null);

  const charger = useCallback(async () => {
    try {
      const r = await actionFiche(carte.id);
      if (r.statut === "ok") { setFiche(r.fiche); setErreur(null); }
      else setErreur("Oups, cette fiche n'a pas pu être ouverte. Vérifie ta connexion, puis réessaie.");
    } catch { setErreur("Oups, cette fiche n'a pas pu être ouverte. Vérifie ta connexion, puis réessaie."); }
  }, [carte.id]);
  useEffect(() => { charger(); }, [charger]);

  useEffect(() => {
    const precedent = document.activeElement as HTMLElement | null;
    refPanneau.current?.focus();
    const touche = (e: KeyboardEvent) => { if (e.key === "Escape") onFermer(); };
    document.addEventListener("keydown", touche);
    return () => { document.removeEventListener("keydown", touche); precedent?.focus?.(); };
  }, [onFermer]);

  return (
    <div className={s.voile} onClick={(e) => { if (e.target === e.currentTarget) onFermer(); }}>
      <div ref={refPanneau} className={s.panneau} role="dialog" aria-modal="true" aria-labelledby={idTitre} tabIndex={-1}>
        <div className={s.panneauEntete}>
          <div>
            <h2 id={idTitre}>{carte.prenom} {carte.nom}</h2>
            <p className={s.meta}>Étape : {fiche?.colonne ?? carte.colonne}</p>
          </div>
          <Bouton variante="secondaire" compact onClick={onFermer}>Fermer</Bouton>
        </div>
        <div className={s.onglets} role="tablist" aria-label="Sections de la fiche">
          {(["candidature", "notes", "historique"] as Onglet[]).map((o) => (
            <button key={o} type="button" role="tab" id={`onglet-${o}`} aria-selected={onglet === o} aria-controls={`panneau-${o}`} className={s.onglet} onClick={() => setOnglet(o)}>
              {o === "candidature" ? "Candidature" : o === "notes" ? "Notes" : "Historique"}
            </button>
          ))}
        </div>
        {erreur && <p className={s.erreurChamp} role="alert">{erreur}</p>}
        {!fiche && !erreur && <p>Je prépare la fiche…</p>}
        {fiche && onglet === "candidature" && <OngletCandidature fiche={fiche} ouverte={ouverte} recharger={charger} />}
        {fiche && onglet === "notes" && <OngletNotes fiche={fiche} />}
        {fiche && onglet === "historique" && <OngletHistorique fiche={fiche} />}
      </div>
    </div>
  );
}

function OngletCandidature({ fiche, ouverte, recharger }: { fiche: FicheVue; ouverte: boolean; recharger: () => Promise<void> }) {
  const [message, setMessage] = useState<string | null>(null);
  const [lien, setLien] = useState("");
  const [occupe, setOccupe] = useState(false);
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
  return (
    <div id="panneau-candidature" role="tabpanel" aria-labelledby="onglet-candidature" className={s.pile}>
      <dl>
        <dt>E-mail</dt><dd>{fiche.email}</dd>
        <dt>Téléphone</dt><dd>{fiche.telephone ?? "Non renseigné"}</dd>
        <dt>Source</dt><dd>{fiche.source}</dd>
        <dt>Date de candidature</dt><dd>{dateFr(fiche.dateCandidature)}</dd>
      </dl>
      <section aria-labelledby="h-comp">
        <h3 id="h-comp">Compétences déclarées</h3>
        {fiche.competences.length ? <ul className={s.pastilles}>{fiche.competences.map((x) => <li key={x} className={s.pastille}>{x}</li>)}</ul> : <p className={s.vide}>Aucune compétence déclarée.</p>}
      </section>
      <section aria-labelledby="h-cmp">
        <h3 id="h-cmp">Comparatif de compétences</h3>
        <p className={s.aide}>Aide à la lecture : le comparatif ne note personne et ne décide de rien. C'est toi qui choisis.</p>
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
        {fiche.cv?.type === "pdf" && <p><a href={`/recrutement/cv/${fiche.id}`} target="_blank" rel="noopener noreferrer">Ouvrir le CV ({fiche.cv.nom ?? "PDF"})</a></p>}
        {fiche.cv?.type === "lien" && fiche.cv.lien && <p><a href={fiche.cv.lien} target="_blank" rel="noopener noreferrer">Ouvrir le CV ({new URL(fiche.cv.lien).hostname})</a></p>}
        {!fiche.cv && <p className={s.vide}>Aucun CV.</p>}
        {modifiable && (
          <div className={s.pile}>
            {fiche.cv && <p className={s.aide}>Le CV actuel sera supprimé.</p>}
            <label className={s.libelle} htmlFor="cv-fichier">Joindre un PDF (2 Mo au plus)</label>
            <input id="cv-fichier" type="file" accept="application/pdf,.pdf" disabled={occupe} onChange={(e) => { televerser(e.target.files?.[0]); e.target.value = ""; }} />
            <label className={s.libelle} htmlFor="cv-lien">… ou un lien https://</label>
            <input id="cv-lien" className={s.choix} value={lien} onChange={(e) => setLien(e.target.value)} placeholder="https://" />
            <Bouton variante="secondaire" compact disabled={occupe || !lien.trim()} onClick={enregistrerLien}>Enregistrer le lien</Bouton>
          </div>
        )}
        {message && <p role="status">{message}</p>}
      </section>
      <section aria-labelledby="h-cons">
        <h3 id="h-cons">Conservation</h3>
        {c.genre === "refus" && <p>Conservation jusqu'au {dateFr(c.jusqua)} (2 ans après la fin de la candidature). En production, les candidatures non retenues seraient supprimées ou anonymisées à cette date.</p>}
        {c.genre === "en_cours" && <p>Conservation : calculée à la décision (2 ans après un refus).</p>}
        {c.genre === "integre" && <p>Durée de conservation non applicable : les données sont reprises dans le dossier du salarié.</p>}
      </section>
      <PlanificationEntretien fiche={fiche} modifiable={modifiable} recharger={recharger} />
    </div>
  );
}

const liste = (l: string[]) => (l.length ? <ul className={s.liste}>{l.map((x) => <li key={x}>{x}</li>)}</ul> : <p className={s.vide}>Aucune.</p>);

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
      <p className={s.aide}>Visible seulement du service RH et du manager de l'offre. Une note ne se modifie pas : pour corriger, ajoute une nouvelle note.</p>
      {notes === null ? <p>Je prépare les notes…</p> : notes.length === 0 ? <p className={s.vide}>Aucune note pour le moment.</p> : (
        <ul className={s.chronologie}>
          {notes.map((n) => <li key={n.id}><span className={s.meta}>{dateHeure(n.quand)} — {n.auteur}{n.auteurInactif ? " (inactif)" : ""}</span><div className={s.note}>{n.texte}</div></li>)}
        </ul>
      )}
      {modifiable ? (
        <div className={s.champ}>
          <label className={s.libelle} htmlFor="note">Ajouter une note</label>
          <p className={s.aide}>Note uniquement des éléments objectifs en lien avec le poste.</p>
          <textarea id="note" className={s.zone} value={texte} onChange={(e) => setTexte(e.target.value)} />
          <p className={s.aide}>{texte.length} / 2 000 caractères</p>
          <Bouton compact disabled={occupe || !texte.trim()} onClick={ajouter}>Ajouter la note</Bouton>
        </div>
      ) : <p className={s.aide}>Cette candidature est « {fiche.colonne} » : tu ne peux plus ajouter de note.</p>}
      {message && <p role="status">{message}</p>}
    </div>
  );
}

function OngletHistorique({ fiche }: { fiche: FicheVue }) {
  return (
    <div id="panneau-historique" role="tabpanel" aria-labelledby="onglet-historique">
      <ol className={s.chronologie}>
        {fiche.historique.map((l, i) => (
          <li key={i}>
            <strong>{LIBELLE_EVENEMENT[l.evenement] ?? l.evenement}{l.de ? ` : ${l.de} → ${l.vers}` : ` en ${l.vers}`}</strong>
            <br /><span className={s.meta}>{dateHeure(l.quand)} — {l.auteur}{l.auteurInactif ? " (inactif)" : ""}</span>
            {l.motif && <><br /><span>Motif : {l.motif}</span></>}
            {l.commentaire && <><br /><span className={s.meta}>{l.commentaire}</span></>}
          </li>
        ))}
      </ol>
    </div>
  );
}
