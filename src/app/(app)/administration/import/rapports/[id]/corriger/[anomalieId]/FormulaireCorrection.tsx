"use client";
/** C-33 à C-37 : formulaire de correction. Les champs dépendent de l'avertissement ; le serveur revérifie tout. */
import Link from "next/link";
import { useState } from "react";
import { useFormulaireModifie } from "@/components/coquille/formulaires";
import { Banniere, Bouton, Carte, Champ, Choix, LienRetour, Selecteur, ZoneTexte } from "@/components/ui/base";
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
    <>
    <LienRetour href={d.retour}>{COR.retourRapport}</LienRetour>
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
              {naissance === null ? (
                <div className={s.pileSerree}>
                  <span className={s.libelleFiltre}>{COR.nouvelleValeur} : date de naissance</span>
                  <p>•••• <Bouton variante="secondaire" compact onClick={afficher}>{COR.afficher}</Bouton></p>
                </div>
              ) : (
                <Champ id="naissance" type="date" libelle={`${COR.nouvelleValeur} : date de naissance`} value={naissance} onChange={(e) => setNaissance(e.target.value)} />
              )}
              <Champ id="embauche" type="date" libelle={`${COR.nouvelleValeur} : date d'embauche`} value={embauche} onChange={(e) => setEmbauche(e.target.value)} />
            </>
          )}
          {estFin && (
            <div className={s.pileSerree}>
              <Champ id="fin" type="date" libelle={`${COR.valeurActuelle} : ${d.dateFin ? dateCourte(d.dateFin) : "—"} · ${COR.nouvelleValeur} : date de fin de contrat`} value={fin} disabled={supprimer} onChange={(e) => setFin(e.target.value)} />
              {d.code === "M-IMP-50" && (
                <Choix checked={supprimer} onChange={(e) => setSupprimer(e.target.checked)}>{COR.supprimerFin}</Choix>
              )}
            </div>
          )}
          {estManager && (
            <Selecteur id="manager" libelle={`${COR.nouvelleValeur} : manager`} value={manager} onChange={(e) => setManager(e.target.value)} required aide={d.managers.length < 8 ? COR.aideManager1094 : undefined}>
              <option value="">—</option>
              <option value="__aucun__">{COR.sansManager}</option>
              {d.managers.map((m) => <option key={m.id} value={m.id}>{m.id} — {m.nom} {m.prenom}</option>)}
            </Selecteur>
          )}
          <Selecteur id="motif" libelle={estManager ? COR.motif : COR.motifFacultatif} value={motif} onChange={(e) => setMotif(e.target.value)} required={estManager}>
            <option value="">—</option>
            {COR.motifs.map((m) => <option key={m} value={m}>{m}</option>)}
          </Selecteur>
          <ZoneTexte id="commentaire" libelle={COR.commentaire} maxLength={255} value={commentaire} onChange={(e) => setCommentaire(e.target.value)} aide={COR.rappelCommentaire} />
          <div className={s.ligneActions}>
            <Bouton type="submit" enCours={enCours}>{COR.enregistrer}</Bouton>
            {d.confirmable && <Bouton variante="secondaire" enCours={enCours} onClick={() => void envoyer("confirmer")}>{COR.confirmerSansModifier}</Bouton>}
          </div>
        </form>
      )}
      {confirmation && (
        <FenetreConfirmation
          titre={COR.confirmerStatutTitre(d.idCollaborateur)} libelleAnnuler="Annuler" libelleConfirmer={COR.confirmerCorrection}
          onAnnuler={() => setConfirmation(null)} onConfirmer={() => { setConfirmation(null); void envoyer("corriger", true); }} enCours={enCours}
        >
          <p>{confirmation}</p>
        </FenetreConfirmation>
      )}
    </Carte>
    </>
  );
}
