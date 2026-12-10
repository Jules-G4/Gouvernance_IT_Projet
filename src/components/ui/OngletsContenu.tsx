"use client";
/**
 * D-387 : onglets de contenu (un seul bloc visible à la fois), à la place de tout lien d'ancre servant de navigation interne.
 * Les contenus sont rendus par le serveur et passés en ReactNode ; le client ne fait que choisir lequel afficher.
 */
import { useState, type ReactNode } from "react";
import { OngletsEtat } from "@/components/ui/interactifs";

export interface OngletContenu { id: string; libelle: string; contenu: ReactNode }

export default function OngletsContenu({ etiquette, onglets, initial, prefixe = "oc-" }: { etiquette: string; onglets: OngletContenu[]; initial?: string; prefixe?: string }) {
  const [actif, setActif] = useState(initial && onglets.some((o) => o.id === initial) ? initial : onglets[0]?.id);
  if (onglets.length === 0) return null;
  const courant = onglets.find((o) => o.id === actif) ?? onglets[0];
  return (
    <>
      <OngletsEtat etiquette={etiquette} prefixe={prefixe} actif={courant.id} onChoisir={setActif} onglets={onglets.map(({ id, libelle }) => ({ id, libelle }))} />
      <div role="tabpanel" id={`${prefixe}panneau-${courant.id}`} aria-labelledby={`${prefixe}onglet-${courant.id}`}>{courant.contenu}</div>
    </>
  );
}
