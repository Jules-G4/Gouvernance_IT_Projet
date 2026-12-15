"use client";
/**
 * D-440 : une « story » du bandeau « Entretien prévu » de l'accueil. Le clic ouvre la fiche du candidat en panneau, sur la grille d'évaluation de l'entretien
 * (même panneau que le calendrier, D-178). Les droits sont relus par le serveur à l'ouverture (RG-GTA-187) ; le navigateur n'envoie que l'identifiant.
 */
import { useState } from "react";
import type { CarteVue } from "@/lib/recrutement/candidats";
import type { CreneauVue } from "@/lib/recrutement/entretiens";
import PanneauCandidat from "@/components/recrutement/PanneauCandidat";
import st from "./accueil.module.css";

export default function StoryEntretien({ x, quand, etat }: { x: CreneauVue; quand: string; etat: "en_cours" | "a_venir" }) {
  const [ouvert, setOuvert] = useState(false);
  const [nom, ...reste] = x.candidat.split(" ");
  const carte = { id: x.candidatureId, prenom: nom, nom: reste.join(" "), colonne: "Entretien planifié", dateCandidature: "", source: "" } as unknown as CarteVue;
  return (
    <>
      <button type="button" className={st.storyLien} onClick={() => setOuvert(true)}
        aria-label={`Entretien prévu, ${quand} à ${x.heure} : ${x.candidat}, ${x.poste}. Ouvrir la fiche et la grille d'évaluation`}>
        <span className={st.storyRond} data-etat={etat} aria-hidden="true">{x.heure}</span>
        <span className={st.storyEtat} data-etat={etat} aria-hidden="true">{quand}</span>
        <span className={st.storyPrenom}>{x.candidat}</span>
        <span className={st.storyDates}>{x.poste}</span>
      </button>
      {ouvert && <PanneauCandidat carte={carte} ouverte onFermer={() => setOuvert(false)} poste={x.poste} grilleInitiale={x.id} />}
    </>
  );
}
