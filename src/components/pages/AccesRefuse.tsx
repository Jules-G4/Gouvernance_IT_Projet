"use client";
/**
 * E-12 / R-09 « Accès refusé » : même page et même texte quelle que soit l'adresse refusée,
 * sans dire si la ressource existe (P-07). Aucun « 403 » (QJ-02). Focus placé sur le titre.
 */
import { useEffect } from "react";
import { JulesState } from "@/components/jules/Jules";
import { LienBouton } from "@/components/ui/base";
import { ACCES_REFUSE } from "@/lib/libelles";
import s from "./pages.module.css";

export default function AccesRefuse() {
  useEffect(() => {
    document.title = `${ACCES_REFUSE.titreOnglet} — jules.`;
    document.getElementById("titre-acces-refuse")?.focus();
  }, []);
  return (
    <JulesState
      etat="erreur"
      titre={ACCES_REFUSE.titre}
      texte={ACCES_REFUSE.texte}
      alt={ACCES_REFUSE.alt}
      niveauTitre={1}
      idTitre="titre-acces-refuse"
      focusTitre
      pleinePage
      action={
        <>
          <LienBouton href="/" pleineLargeurMobile>{ACCES_REFUSE.bouton}</LienBouton>
          <p className={s.mention}>{ACCES_REFUSE.mention}</p>
        </>
      }
    />
  );
}
