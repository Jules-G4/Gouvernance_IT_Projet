"use client";
/**
 * Visite guidée de l'accueil (D-094, D-095) : 3 cartes, passable, relançable par « Revoir la visite ».
 * Dialogue natif (focus piégé dans la carte, Échap = passer). Mémoire : un indicateur dans le localStorage du navigateur, sans donnée
 * personnelle, rien envoyé au serveur. Stockage indisponible : la visite se propose à chaque connexion et se passe en un clic.
 * Le rendu serveur est vide : aucun écart possible à l'hydratation, la visite s'ouvre après l'affichage de l'accueil.
 */
import { useEffect, useId, useState } from "react";
import { Bouton } from "@/components/ui/base";
import { VISITE } from "@/lib/libelles-accueil";
import { EVENEMENT_REVOIR_VISITE, marquerVisiteVue, stockageNavigateur, visiteDejaVue } from "@/lib/visite-guidee";
import type { CarteVisite } from "@/lib/accueil-phrases";
import st from "./visite.module.css";

export default function VisiteGuidee({ cartes }: { cartes: CarteVisite[] }) {
  const id = useId();
  const [ouverte, setOuverte] = useState(false);
  const [rang, setRang] = useState(0);

  useEffect(() => {
    if (!visiteDejaVue(stockageNavigateur())) setOuverte(true);
    const relancer = () => { setRang(0); setOuverte(true); };
    window.addEventListener(EVENEMENT_REVOIR_VISITE, relancer);
    return () => window.removeEventListener(EVENEMENT_REVOIR_VISITE, relancer);
  }, []);

  if (!ouverte || cartes.length === 0) return null;
  const fermer = () => { marquerVisiteVue(stockageNavigateur()); setOuverte(false); };
  const derniere = rang >= cartes.length - 1;
  const carte = cartes[Math.min(rang, cartes.length - 1)];
  return (
    <dialog
      className={st.visite} aria-labelledby={`${id}-titre`} aria-describedby={`${id}-texte`}
      ref={(el) => { if (el && !el.open) el.showModal(); }}
      onCancel={(e) => { e.preventDefault(); fermer(); }}
    >
      <p className={st.compteur}>{VISITE.carte(rang + 1, cartes.length)}</p>
      <h2 id={`${id}-titre`} className={st.titre}>{carte.titre}</h2>
      <p id={`${id}-texte`}>{carte.texte}</p>
      <div className={st.actions}>
        {derniere ? <Bouton onClick={fermer} autoFocus>{VISITE.terminer}</Bouton> : <Bouton onClick={() => setRang(rang + 1)} autoFocus>{VISITE.suivant}</Bouton>}
        {!derniere && <Bouton variante="discret" onClick={fermer}>{VISITE.passer}</Bouton>}
      </div>
    </dialog>
  );
}

/** Lien « Revoir la visite » du pied d'accueil : prévient la visite (même page) sans rien enregistrer. */
export function LienRevoirVisite() {
  return (
    <Bouton variante="discret" onClick={() => window.dispatchEvent(new Event(EVENEMENT_REVOIR_VISITE))}>{VISITE.revoir}</Bouton>
  );
}
