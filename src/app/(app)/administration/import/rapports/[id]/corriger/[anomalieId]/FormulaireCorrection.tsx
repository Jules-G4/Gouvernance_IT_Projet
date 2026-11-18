"use client";
/** C-33 à C-37 : formulaire de correction. Les champs dépendent de l'avertissement ; le serveur revérifie tout. */
import Link from "next/link";
import { useState } from "react";
import { useFormulaireModifie } from "@/components/coquille/formulaires";
import { Banniere, Bouton, Carte } from "@/components/ui/base";
import { FenetreConfirmation } from "@/components/ui/interactifs";
import { dateCourte } from "@/lib/format";
import { COR } from "@/lib/libelles";
import { actionRevelerNaissance, actionTraiterAvertissement, type ReponseCorrection } from "../actions";
import s from "@/components/pages/pages.module.css";

export interface DonneesFormulaire {
  anomalieId: number;
  code: string;
  raison: string;
  idCollaborateur: number;
  typeContrat: string;
  service: string;
  manager: string | null;
  dateEmbauche: string;
  dateFin: string | null;
  jeton: string;
  confirmable: boolean;
  managers: { id: number; nom: string; prenom: string }[];
  retour: string;
}

export default function FormulaireCorrection({ d }: { d: DonneesFormulaire }) {
  const estAge = d.code === "M-IMP-51";
  const estFin = d.code === "M-IMP-49" || d.code === "M-IMP-50";
  const estManager = d.code === "M-IMP-45" || d.code === "M-IMP-46";
  const [naissance, setNaissance] = useState<string | null>(null); // null = masquée
  const [naissanceInitiale, setNaissanceInitiale] = useState("");
  const [embauche, setEmbauche] = useState(d.dateEmbauche);
  const [fin, setFin] = useState(d.dateFin ?? "");
  const [supprimer, setSupprimer] = useState(false);
  const [manager, setManager] = useState("");
  const [motif, setMotif] = useState("");
  const [commentaire, setCommentaire] = useState("");
  const [resultat, setResultat] = useState<ReponseCorrection | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const termine = resultat?.statut === "ok";
  useFormulaireModifie(COR.titrePage, !termine && (embauche !== d.dateEmbauche || fin !== (d.dateFin ?? "") || supprimer || manager !== "" || commentaire !== "" || (naissance !== null && naissance !== naissanceInitiale)));

  const valeurs = (): Record<string, string> => {
    const v: Record<string, string> = {};
    if (estAge) {
      if (embauche !== d.dateEmbauche) v.date_embauche = embauche;
      if (naissance !== null && naissance !== naissanceInitiale) v.date_naissance = naissance;
    }
    if (estFin) v.date_fin_contrat = supprimer ? "" : fin;
    if (estManager) v.id_manager = manager === "__aucun__" ? "" : manager;
    return v;
  };
  const envoyer = async (action: "corriger" | "confirmer", confirmerStatut = false) => {
    setEnCours(true);
    try {
      const r = await actionTraiterAvertissement({ action, anomalieId: d.anomalieId, valeurs: action === "corriger" ? valeurs() : {}, motif, commentaire, jeton: d.jeton, confirmerStatut });
      if (r.statut === "confirmation") setConfirmation(r.message);
      else setResultat(r);
    } catch {
      setResultat({ statut: "erreur" });
    }
    setEnCours(false);
  };
  const afficher = async () => {
    const r = await actionRevelerNaissance(d.anomalieId);
    if (r.statut === "ok") { setNaissance(r.valeur); setNaissanceInitiale(r.valeur); }
  };

  return (
    <Carte>
      <p>{d.raison} · {d.idCollaborateur} · {d.typeContrat} · {d.service}</p>
      <section aria-label={COR.pourAider}>
        <h2>{COR.pourAider}</h2>
        <ul>
          <li>Type de contrat : {d.typeContrat}</li>
          <li>Service : {d.service}</li>
          <li>Manager : {d.manager ?? COR.sansManager}</li>
          <li>Date d&apos;embauche : {dateCourte(d.dateEmbauche)}</li>
          {d.dateFin && <li>Date de fin de contrat : {dateCourte(d.dateFin)}</li>}
        </ul>
      </section>

      {resultat && resultat.statut !== "ok" && (
        <Banniere statut="erreur" titre={COR.titreRefus}>
          <p role="alert">{resultat.statut === "refus" ? resultat.message : resultat.statut === "acces" ? COR.droits : COR.erreurTechnique}</p>
          {resultat.statut === "refus" && <p>{COR.ficheInchangee}</p>}
          {resultat.statut === "refus" && resultat.actualiser && <p><a href="">Actualiser la page</a></p>}
        </Banniere>
      )}
      {resultat?.statut === "ok" && <Banniere statut="succes"><p role="status">{resultat.message}</p></Banniere>}

      {!termine && (
        <form onSubmit={(e) => { e.preventDefault(); void envoyer("corriger"); }} className={s.pile}>
          {estAge && (
            <>
              <div>
                <label htmlFor="naissance">{COR.nouvelleValeur} : date de naissance</label>
                {naissance === null ? (
                  <p>•••• <Bouton variante="secondaire" compact onClick={afficher}>{COR.afficher}</Bouton></p>
                ) : (
                  <input id="naissance" type="date" value={naissance} onChange={(e) => setNaissance(e.target.value)} />
                )}
              </div>
              <div>
                <label htmlFor="embauche">{COR.nouvelleValeur} : date d&apos;embauche</label>
                <input id="embauche" type="date" value={embauche} onChange={(e) => setEmbauche(e.target.value)} />
              </div>
            </>
          )}
          {estFin && (
            <div>
              <label htmlFor="fin">{COR.valeurActuelle} : {d.dateFin ? dateCourte(d.dateFin) : "—"} · {COR.nouvelleValeur} : date de fin de contrat</label>
              {d.code === "M-IMP-50" && (
                <label><input type="checkbox" checked={supprimer} onChange={(e) => setSupprimer(e.target.checked)} /> {COR.supprimerFin}</label>
              )}
              <input id="fin" type="date" value={fin} disabled={supprimer} onChange={(e) => setFin(e.target.value)} />
            </div>
          )}
          {estManager && (
            <div>
              <label htmlFor="manager">{COR.nouvelleValeur} : manager</label>
              <select id="manager" value={manager} onChange={(e) => setManager(e.target.value)} required>
                <option value="">—</option>
                <option value="__aucun__">{COR.sansManager}</option>
                {d.managers.map((m) => <option key={m.id} value={m.id}>{m.id} — {m.nom} {m.prenom}</option>)}
              </select>
              {d.managers.length < 8 && <p className="legende">{COR.aideManager1094}</p>}
            </div>
          )}
          <div>
            <label htmlFor="motif">{estManager ? COR.motif : COR.motifFacultatif}</label>
            <select id="motif" value={motif} onChange={(e) => setMotif(e.target.value)} required={estManager}>
              <option value="">—</option>
              {COR.motifs.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="commentaire">{COR.commentaire}</label>
            <textarea id="commentaire" maxLength={255} value={commentaire} onChange={(e) => setCommentaire(e.target.value)} aria-describedby="aide-commentaire" />
            <p id="aide-commentaire" className="legende">{COR.rappelCommentaire}</p>
          </div>
          <div className={s.ligneActions}>
            <Bouton type="submit" disabled={enCours}>{COR.enregistrer}</Bouton>
            {d.confirmable && <Bouton variante="secondaire" disabled={enCours} onClick={() => void envoyer("confirmer")}>{COR.confirmerSansModifier}</Bouton>}
          </div>
        </form>
      )}
      <p><Link href={d.retour}>{COR.retourRapport}</Link></p>
      {confirmation && (
        <FenetreConfirmation
          titre={COR.confirmerStatutTitre(d.idCollaborateur)} libelleAnnuler="Annuler" libelleConfirmer={COR.confirmerCorrection}
          onAnnuler={() => setConfirmation(null)} onConfirmer={() => { setConfirmation(null); void envoyer("corriger", true); }} enCours={enCours}
        >
          <p>{confirmation}</p>
        </FenetreConfirmation>
      )}
    </Carte>
  );
}
