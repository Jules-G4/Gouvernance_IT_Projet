"use client";
/** D-231 : « Enregistrer comme motif par défaut » sous une liste de motifs de refus ; le motif enregistré est présélectionné aux refus suivants. */
import { useEffect, useState } from "react";
import { Bouton } from "@/components/ui/base";
import { ecrireMotifDefaut, lireMotifDefaut } from "@/lib/recrutement/motif-defaut";

/** Présélectionne le motif par défaut une seule fois, à l'ouverture, si rien n'est encore choisi. */
export function useMotifDefautInitial(motif: string, onMotif: (m: string) => void) {
  useEffect(() => { if (!motif) { const d = lireMotifDefaut(); if (d) onMotif(d); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

export default function MotifParDefaut({ motif }: { motif: string }) {
  const [enregistre, setEnregistre] = useState<string>("");
  useEffect(() => { setEnregistre(lireMotifDefaut()); }, []);
  if (!motif) return null;
  if (enregistre === motif) return <p className="legende" role="status">Motif par défaut.</p>;
  return <div><Bouton variante="discret" compact onClick={() => { if (ecrireMotifDefaut(motif)) setEnregistre(motif); }}>Enregistrer comme motif par défaut</Bouton></div>;
}
