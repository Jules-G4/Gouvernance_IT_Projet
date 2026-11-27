"use client";
/** SC-04 : accusé de réception (RG-CAR-16). Même page pour un envoi accepté et pour un doublon (E-02). Affiché UNE SEULE fois, jamais mis en cache. */
import { useState } from "react";
import { Banniere, Bouton, Carte, LienBouton } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { MSG_CAR } from "@/lib/carriere/messages";
import { dateFr } from "@/lib/carriere/regles";
import { A_RENSEIGNER } from "@/lib/carriere/messages";
import s from "./carriere.module.css";

export default function AccuseReception({ intitule, quand, reference, emailRh }: { intitule: string; quand: { date: string; heure: string }; reference: string; emailRh: string | null }) {
  const [copie, setCopie] = useState(false);
  async function copier() {
    try { await navigator.clipboard.writeText(reference); setCopie(true); } catch { setCopie(false); }
  }
  return (
    <div className={s.accuse}>
      <h1><Icone nom="coche" taille={28} /> {MSG_CAR.RECU_TITRE}</h1>
      <p>Nous avons bien reçu votre envoi pour l'offre « {intitule} » le {dateFr(quand.date)} à {quand.heure}.</p>
      <p>{MSG_CAR.DOUBLON_NEUTRE}</p>
      <Carte>
        <h2 className="sous-titre">Votre référence</h2>
        <div className={s.reference}>
          <span className={s.referenceTexte}>{reference}</span>
          <div className={s.boutonsRef}>
            <Bouton variante="secondaire" onClick={copier}>Copier</Bouton>
            <Bouton variante="secondaire" onClick={() => window.print()}>Imprimer</Bouton>
          </div>
        </div>
        <p className="legende">Elle vous servira si vous écrivez au service RH.</p>
        <p className="sr-only" role="status" aria-live="polite">{copie ? "Référence copiée" : ""}</p>
      </Carte>
      <Banniere statut="info"><p>{MSG_CAR.AUCUN_EMAIL}</p><p>{MSG_CAR.PAS_DE_SUIVI}</p></Banniere>
      <section>
        <h2>Combien de temps vos données sont conservées</h2>
        <p>Si votre candidature n&apos;aboutit pas, vos données sont supprimées 2 ans après la décision. Si elle reste sans réponse, elles sont supprimées 2 ans après le dernier mouvement.</p>
      </section>
      <section>
        <h2>Vos droits</h2>
        <p>Pour consulter, corriger ou faire supprimer vos données, écrivez à {emailRh ?? A_RENSEIGNER} depuis l&apos;adresse utilisée dans votre candidature, en indiquant votre référence. Si elle est introuvable, indiquez votre nom, votre prénom, l&apos;offre et la date d&apos;envoi. Réponse sous un mois. <a href="/carrieres/mentions-legales">{MSG_CAR.MENTIONS}</a></p>
      </section>
      <div className={s.noPrint}><LienBouton href="/carrieres" variante="secondaire">Voir les autres offres</LienBouton></div>
    </div>
  );
}
