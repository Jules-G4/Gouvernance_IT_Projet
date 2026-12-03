"use client";
/**
 * D-178 : un rendez-vous du calendrier. Survol ou focus : détails (infobulle) ; clic : fiche du candidat en panneau, sur la grille d'entretien.
 * Les droits sont relus par le serveur à l'ouverture de la fiche (le calendrier ne montre déjà que les entretiens permis).
 */
import { useRef, useState, type CSSProperties } from "react";
import type { CarteVue } from "@/lib/recrutement/candidats";
import type { CreneauVue } from "@/lib/recrutement/entretiens";
import { lienVisioAffichage } from "@/lib/recrutement/visio";
import PanneauCandidat from "./PanneauCandidat";
import c from "./calendrier.module.css";

const LIBELLE = { planifie: "Planifié", realise: "Réalisé", a_renseigner: "À renseigner" } as const;

export default function CreneauCalendrier({ x, statut, style, forme, cote = "droite", children }: {
  x: CreneauVue; statut: keyof typeof LIBELLE; style?: CSSProperties; forme: "bloc" | "puce"; cote?: "droite" | "gauche"; children: React.ReactNode;
}) {
  const [ouvert, setOuvert] = useState(false);
  // D-226 : infobulle en position FIXE (calculée au survol) : le cadre du calendrier défile et la rognait
  const bouton = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const montrer = () => {
    const r = bouton.current?.getBoundingClientRect();
    if (!r) return;
    const L = 260, vw = window.innerWidth, vh = window.innerHeight;
    let left = cote === "gauche" ? r.left - L - 6 : r.right + 6;
    if (left + L > vw - 8) left = Math.max(8, r.left - L - 6);
    if (left < 8) left = Math.min(Math.max(8, r.right + 6), Math.max(8, vw - L - 8));
    setPos({ top: Math.max(8, Math.min(r.top, vh - 200)), left });
  };
  const [nom, ...reste] = x.candidat.split(" ");
  // La fiche relit tout côté serveur : seules l'identité et l'étape servent à l'ouverture du panneau
  const carte = { id: x.candidatureId, prenom: nom, nom: reste.join(" "), colonne: "Entretien planifié", dateCandidature: "", source: "" } as unknown as CarteVue;
  const visio = lienVisioAffichage(x.lienVisio);
  return (
    <>
      <span className={forme === "bloc" ? c.creneauEnveloppe : c.puceEnveloppe} style={style}>
        <button
          ref={bouton} onMouseEnter={montrer} onMouseLeave={() => setPos(null)} onFocus={montrer} onBlur={() => setPos(null)}
          type="button" className={forme === "bloc" ? c.creneau : c.puce} data-statut={statut} onClick={() => setOuvert(true)}
          aria-label={`${x.heure}, ${x.type} avec ${x.candidat}, ${x.poste}, ${x.dureeMinutes} minutes, ${LIBELLE[statut]}. Ouvrir la fiche du candidat.`}
        >
          {children}
        </button>
        <span className={c.infobulle} data-cote={cote} role="tooltip" data-visible={pos ? "oui" : undefined} style={pos ? { position: "fixed", top: pos.top, left: pos.left, right: "auto", display: "flex", pointerEvents: "none" } : undefined}>
          <strong>{x.candidat}</strong>
          <span>{x.poste}</span>
          <span>{x.heure} · {x.dureeMinutes} min · {x.type}</span>
          <span>Avec {x.interlocuteurs.filter(Boolean).join(", ") || "—"}</span>
          <span>{LIBELLE[statut]}</span>
          {visio && <span>Visio : {visio}</span>}
          <em>Clique pour ouvrir la fiche et la grille d&apos;entretien.</em>
        </span>
      </span>
      {ouvert && <PanneauCandidat carte={carte} ouverte onFermer={() => setOuvert(false)} poste={x.poste} grilleInitiale={x.id} />}
    </>
  );
}
