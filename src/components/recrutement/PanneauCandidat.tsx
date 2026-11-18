"use client";
/** Fiche candidat en panneau superposé (étape suivante). */
import type { CarteVue } from "@/lib/recrutement/candidats";

export default function PanneauCandidat({ carte, onFermer }: { carte: CarteVue; estRh: boolean; ouverte: boolean; onFermer: () => void }) {
  return <button type="button" onClick={onFermer}>{carte.nom}</button>;
}
