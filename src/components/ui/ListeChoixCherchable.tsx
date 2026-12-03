"use client";
/** D-222 : liste de choix d'un filtre : rangée par ordre alphabétique, avec un champ « Rechercher » dès que la liste dépasse 5 choix (accents et majuscules ignorés). */
import { useState, type ReactNode } from "react";
import { normaliser } from "@/lib/recherche";
import { trierAlphabetique } from "@/lib/tri-alphabetique";

export const SEUIL_RECHERCHE_CHOIX = 5;

export default function ListeChoixCherchable<T extends { libelle: string }>({ options, titre, children }: { options: readonly T[]; titre: string; children: (visibles: T[]) => ReactNode }) {
  const [mot, setMot] = useState("");
  const triees = trierAlphabetique(options, (o) => o.libelle);
  const cherche = normaliser(mot.trim());
  const visibles = cherche ? triees.filter((o) => normaliser(o.libelle).includes(cherche)) : triees;
  return (
    <>
      {options.length > SEUIL_RECHERCHE_CHOIX && (
        <input type="search" value={mot} onChange={(e) => setMot(e.target.value)} placeholder="Rechercher" aria-label={`Rechercher dans « ${titre} »`} autoComplete="off" maxLength={60} style={{ width: "100%", boxSizing: "border-box", minHeight: 36, padding: "4px 10px", borderRadius: 8, border: "1px solid var(--jules-bordure-champ, #b9aea4)", font: "inherit" }} />
      )}
      {children(visibles)}
      {cherche && visibles.length === 0 && <p className="legende">Aucun résultat.</p>}
    </>
  );
}
