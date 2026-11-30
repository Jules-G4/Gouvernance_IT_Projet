"use client";
/**
 * SC-10a : rectifier les coordonnées d'une candidature du site carrière (D-124, RG-CAR-18 point 5). RH_ADMIN seulement : le panneau n'est proposé qu'à lui ET le
 * serveur refuse tout autre appel. Mêmes contrôles que le formulaire public (une seule source, `validerCoordonnees`), refaits par le serveur : l'écran ne protège rien.
 * Les anciennes valeurs ne sont pas conservées : une fenêtre de confirmation montre « ancienne valeur → nouvelle valeur » avant l'enregistrement.
 * Tutoiement (écran interne). Aucune valeur n'est écrite ailleurs qu'ici : ni dans un journal, ni dans l'historique.
 */
import { useRef, useState } from "react";
import { actionRectifierCarriere } from "@/app/(app)/recrutement/actions-carriere";
import { Banniere, Bouton, Champ } from "@/components/ui/base";
import { FenetreConfirmation } from "@/components/ui/interactifs";
import {
  MESSAGES_RH, MSG_RH, resumeRectification, succesRectification, titreConfirmation,
} from "@/lib/carriere/messages-rh";
import { validerCoordonnees, type Coordonnees, type ErreursCoordonnees } from "@/lib/carriere/regles";
import type { FicheVue } from "@/lib/recrutement/fiche";
import s from "./recrutement.module.css";

const CHAMPS: { cle: keyof Coordonnees; libelle: string; type?: string; autocompletion?: string }[] = [
  { cle: "nom", libelle: MSG_RH.LIBELLE_NOM }, { cle: "prenom", libelle: MSG_RH.LIBELLE_PRENOM },
  { cle: "email", libelle: MSG_RH.LIBELLE_EMAIL, type: "email" }, { cle: "telephone", libelle: MSG_RH.LIBELLE_TELEPHONE, type: "tel" },
];
const NOMS_CHAMPS: Record<keyof Coordonnees, string> = { nom: "Nom", prenom: "Prénom", email: "Adresse e-mail", telephone: "Téléphone" };

/** Mêmes normalisations que le serveur : espaces de début et de fin supprimés, e-mail en minuscules. */
const normaliser = (v: Coordonnees): Coordonnees => ({ nom: v.nom.trim(), prenom: v.prenom.trim(), email: v.email.trim().toLowerCase(), telephone: v.telephone.trim() });

export default function RectificationCoordonnees({ fiche, onRetour, onSucces, onFermer }: { fiche: FicheVue; onRetour: () => void; onSucces: (message: string) => Promise<void>; onFermer: () => void }) {
  const initiales: Coordonnees = { nom: fiche.nom, prenom: fiche.prenom, email: fiche.email, telephone: fiche.telephone ?? "" };
  const [v, setV] = useState<Coordonnees>(initiales);
  const [erreurs, setErreurs] = useState<ErreursCoordonnees>({});
  const [bandeau, setBandeau] = useState<{ statut: "info" | "erreur"; texte: string; reessayer?: boolean; fermer?: boolean } | null>(null);
  const [confirmation, setConfirmation] = useState<Coordonnees | null>(null);
  const [occupe, setOccupe] = useState(false);
  const resume = useRef<HTMLDivElement>(null);
  const maj = (k: keyof Coordonnees, val: string) => setV((x) => ({ ...x, [k]: val }));
  const versResume = () => setTimeout(() => resume.current?.focus(), 0);

  function controler(e: React.FormEvent) {
    e.preventDefault();
    if (occupe) return;
    setBandeau(null);
    const nouveau = normaliser(v);
    const err = validerCoordonnees(nouveau, MESSAGES_RH);
    setErreurs(err);
    if (Object.keys(err).length) { versResume(); return; }
    const ancien = normaliser(initiales);
    if (CHAMPS.every((c) => ancien[c.cle] === nouveau[c.cle])) { setBandeau({ statut: "info", texte: MSG_RH.RIEN_CHANGE }); versResume(); return; }
    setConfirmation(nouveau);
  }

  async function enregistrer() {
    if (!confirmation || occupe) return; // un double clic ne fait qu'une correction
    setOccupe(true);
    const nouveau = confirmation;
    try {
      const r = await actionRectifierCarriere(fiche.id, nouveau);
      if (r.statut === "ok" && "champs" in r) { setConfirmation(null); await onSucces(succesRectification(r.prenom, r.nom, r.champs)); return; }
      setConfirmation(null);
      if (r.statut === "champs" && "erreurs" in r) { setErreurs(r.erreurs); }
      else if (r.statut === "inchange") setBandeau({ statut: "info", texte: MSG_RH.RIEN_CHANGE });
      else if (r.statut === "introuvable") setBandeau({ statut: "erreur", texte: MSG_RH.RECT_DISPARUE, fermer: true });
      else if (r.statut === "refuse") setBandeau({ statut: "erreur", texte: MSG_RH.RECT_REFUSEE, fermer: true });
      else setBandeau({ statut: "erreur", texte: MSG_RH.RECT_PROBLEME, reessayer: true });
    } catch {
      setConfirmation(null);
      setBandeau({ statut: "erreur", texte: MSG_RH.RECT_PROBLEME, reessayer: true });
    }
    setOccupe(false);
    versResume();
  }

  const liste = CHAMPS.filter((c) => erreurs[c.cle]);
  const modifies = confirmation ? CHAMPS.filter((c) => normaliser(initiales)[c.cle] !== confirmation[c.cle]) : [];
  return (
    <form className={s.pile} onSubmit={controler} noValidate aria-busy={occupe}>
      <div><Bouton variante="discret" compact onClick={onRetour} disabled={occupe}>{MSG_RH.RETOUR_FICHE}</Bouton></div>
      <Banniere statut="info"><p>{MSG_RH.RECT_CONSIGNE}</p></Banniere>
      {fiche.colonne === "Intégré" && <Banniere statut="attention"><p>{MSG_RH.RECT_INTEGRE}</p></Banniere>}
      <div ref={resume} tabIndex={-1}>
        {bandeau && (
          <Banniere statut={bandeau.statut} role={bandeau.statut === "erreur" ? "alert" : "status"}>
            <p>{bandeau.texte}</p>
            {bandeau.reessayer && <Bouton compact variante="secondaire" onClick={() => { setBandeau(null); setConfirmation(normaliser(v)); }}>{MSG_RH.REESSAYER}</Bouton>}
            {bandeau.fermer && <Bouton compact variante="secondaire" onClick={onFermer}>{MSG_RH.FERMER}</Bouton>}
          </Banniere>
        )}
        {liste.length > 0 && (
          <Banniere statut="erreur" role="alert">
            <p><strong>{resumeRectification(liste.length)}</strong></p>
            <ul>{liste.map((c) => <li key={c.cle}><a href={`#rect-${c.cle}`}>{NOMS_CHAMPS[c.cle]}</a> : {erreurs[c.cle]}</li>)}</ul>
          </Banniere>
        )}
      </div>
      {CHAMPS.map((c) => (
        <Champ key={c.cle} id={`rect-${c.cle}`} type={c.type} libelle={c.libelle} obligatoire={c.cle !== "telephone"} aria-required={c.cle !== "telephone" ? "true" : undefined}
          autoComplete="off" value={v[c.cle]} onChange={(e) => maj(c.cle, e.target.value)} erreur={erreurs[c.cle] ?? null}
          aide={c.cle === "email" ? MSG_RH.AIDE_EMAIL : c.cle === "telephone" ? MSG_RH.AIDE_TELEPHONE : undefined} />
      ))}
      <div className={s.actionsPanneau}>
        <Bouton type="submit" disabled={occupe} aria-busy={occupe}>{occupe ? MSG_RH.ENREGISTREMENT : MSG_RH.ENREGISTRER}</Bouton>
        <Bouton variante="discret" onClick={onRetour} disabled={occupe}>{MSG_RH.ANNULER}</Bouton>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{occupe ? "Enregistrement en cours" : ""}</p>
      {confirmation && (
        <FenetreConfirmation titre={titreConfirmation(fiche.prenom, fiche.nom)} libelleConfirmer={occupe ? MSG_RH.ENREGISTREMENT : MSG_RH.ENREGISTRER} libelleAnnuler={MSG_RH.REVENIR_FORMULAIRE}
          enCours={occupe} onConfirmer={enregistrer} onAnnuler={() => { if (!occupe) setConfirmation(null); }}>
          <ul>
            {modifies.map((c) => {
              const avant = normaliser(initiales)[c.cle];
              const apres = confirmation[c.cle];
              return <li key={c.cle}>{NOMS_CHAMPS[c.cle]} : {avant || MSG_RH.VIDE} → {apres || MSG_RH.VIDE}</li>;
            })}
          </ul>
          <p>{MSG_RH.CONFIRMER_ANCIENNES}{modifies.some((c) => c.cle === "email") ? ` ${MSG_RH.CONFIRMER_EMAIL}` : ""}</p>
        </FenetreConfirmation>
      )}
    </form>
  );
}
