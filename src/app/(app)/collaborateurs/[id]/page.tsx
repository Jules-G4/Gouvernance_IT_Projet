/**
 * R-15 / R-16 : fiche collaborateur (« Profil »). Le chargement et les contrôles sont dans FichePersonne (partagé avec la page « Moi », D-163).
 */
import type { Metadata } from "next";
import { FICHE } from "@/lib/libelles";
import FichePersonne from "./FichePersonne";

export const metadata: Metadata = { title: FICHE.titreOnglet }; // jamais le nom de la personne dans le titre (RJ-10)

export default async function PageFiche({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FichePersonne id={id} />;
}
