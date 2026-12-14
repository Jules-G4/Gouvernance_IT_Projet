"use client";
/**
 * D-417, RG-CAR-22 : « Compétences détectées » sur le formulaire public. Le PDF est lu DANS LE NAVIGATEUR (rien n'est envoyé avant « Envoyer ma candidature »),
 * le candidat vérifie la liste, retire ou ajoute des compétences ; seule la liste confirmée est enregistrée. Aucune règle métier ici : détection et nettoyage sont dans lib/.
 */
import { useEffect, useRef, useState } from "react";
import { extraireTextePdf } from "@/lib/cv/extraction-pdf";
import { detecterCompetences } from "@/lib/cv/competences-cv";
import { libelleCompetenceValide, MAX_COMPETENCES_DEPOT } from "@/lib/carriere/competences-depot";
import { normaliser } from "@/lib/recherche";
import { Bouton, Champ } from "@/components/ui/base";
import s from "./carriere.module.css";

type Etat = "analyse" | "lu" | "aucune" | "illisible";
interface Props {
  fichier: File | null;
  /** Compétences de l'offre, cherchées en plus du référentiel (déjà publiques sur la page de l'offre). */ competencesOffre?: string[];
  /** Liste confirmée, ou null tant que le candidat n'a rien à vérifier (aucun PDF, analyse en cours). */ onChange: (liste: string[] | null) => void;
}

export default function CompetencesDetectees({ fichier, competencesOffre = [], onChange }: Props) {
  const [etat, setEtat] = useState<Etat>("analyse");
  const [liste, setListe] = useState<string[]>([]);
  const [saisie, setSaisie] = useState("");
  const [refus, setRefus] = useState<string | null>(null);
  const surChangement = useRef(onChange);
  surChangement.current = onChange;

  useEffect(() => {
    setListe([]); setSaisie(""); setRefus(null);
    if (!fichier) { setEtat("analyse"); surChangement.current(null); return; }
    let annule = false;
    setEtat("analyse"); surChangement.current(null);
    (async () => {
      try {
        const texte = await extraireTextePdf(new Uint8Array(await fichier.arrayBuffer()));
        if (annule) return;
        if (texte.replace(/\s+/g, "").length < 20) { setEtat("illisible"); setListe([]); surChangement.current([]); return; }
        const trouvees = detecterCompetences(texte, competencesOffre);
        setEtat(trouvees.length > 0 ? "lu" : "aucune"); setListe(trouvees); surChangement.current(trouvees);
      } catch {
        if (!annule) { setEtat("illisible"); setListe([]); surChangement.current([]); }
      }
    })();
    return () => { annule = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fichier]);

  if (!fichier) return null;
  const maj = (l: string[]) => { setListe(l); surChangement.current(l); };
  function ajouter() {
    const l = libelleCompetenceValide(saisie);
    if (!l) { setRefus(saisie.trim() === "" ? null : "Saisissez une compétence professionnelle courte (40 caractères au plus, sans symbole inhabituel)."); return; }
    if (liste.some((x) => normaliser(x) === normaliser(l))) { setRefus("Cette compétence est déjà dans la liste."); return; }
    if (liste.length >= MAX_COMPETENCES_DEPOT) { setRefus(`${MAX_COMPETENCES_DEPOT} compétences au plus.`); return; }
    setRefus(null); setSaisie(""); maj([...liste, l]);
  }
  const phrase: Record<Etat, string> = {
    analyse: "Lecture de votre CV en cours…",
    lu: "Voici les compétences repérées dans votre CV. Retirez celles qui ne vous correspondent pas, ajoutez celles qui manquent.",
    aucune: "Aucune compétence connue n'a été repérée. Vous pouvez en ajouter vous-même.",
    illisible: "Votre CV n'a pas pu être lu automatiquement (image ou PDF protégé). Vous pouvez saisir vos compétences vous-même.",
  };
  return (
    <div className={s.competencesDetectees} data-competences-detectees={etat}>
      <h3>Compétences détectées</h3>
      <p role="status" className="legende">{phrase[etat]}</p>
      {etat !== "analyse" && (
        <>
          {liste.length > 0 && (
            <ul className={s.puces} aria-label="Compétences retenues pour votre candidature">
              {liste.map((c) => (
                <li key={c}>
                  <span>{c}</span>
                  <button type="button" className={s.retirerPuce} aria-label={`Retirer la compétence ${c}`} onClick={() => maj(liste.filter((x) => x !== c))}>×</button>
                </li>
              ))}
            </ul>
          )}
          <div className={s.ajoutCompetence}>
            <Champ id="competence-ajout" libelle="Ajouter une compétence" value={saisie} maxLength={MAX_LIBELLE} erreur={refus}
              onChange={(e) => { setSaisie(e.target.value); setRefus(null); }}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); ajouter(); } }} />
            <Bouton type="button" variante="secondaire" onClick={ajouter}>Ajouter</Bouton>
          </div>
          <p className="legende">Lecture faite sur votre appareil, uniquement pour vous proposer ces compétences. Seule cette liste est enregistrée avec votre candidature (aucune donnée de santé, d&apos;origine ou d&apos;opinion).</p>
        </>
      )}
    </div>
  );
}
const MAX_LIBELLE = 40;
