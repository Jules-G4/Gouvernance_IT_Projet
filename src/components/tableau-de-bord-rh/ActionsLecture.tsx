"use client";
/**
 * D-671 : boutons de « Lecture de Jules » (copier pour le CODIR) et d'export du rapport (CSV de la vue courante). Le texte et les lignes sont
 * calculés par le serveur (mêmes chiffres que la page) ; ce composant ne fait que copier ou télécharger. Aucune donnée nominative.
 */
import { useState } from "react";
import { Bouton } from "@/components/ui/base";

export function BoutonCopier({ texte }: { texte: string }) {
  const [etat, setEtat] = useState<"" | "ok" | "echec">("");
  return (
    <>
      <Bouton variante="secondaire" compact onClick={async () => { try { await navigator.clipboard.writeText(texte); setEtat("ok"); } catch { setEtat("echec"); } }}>Copier pour le CODIR</Bouton>
      <span role="status" className="legende">{etat === "ok" ? "Texte copié, avec ses chiffres." : etat === "echec" ? "La copie n'a pas fonctionné : sélectionne le texte à la main." : ""}</span>
    </>
  );
}

const cellule = (v: string) => `"${v.replace(/"/g, '""')}"`;
export function BoutonExportRapport({ lignes, nomFichier }: { lignes: string[][]; nomFichier: string }) {
  return (
    <Bouton variante="secondaire" compact onClick={() => {
      const csv = "\uFEFF" + lignes.map((l) => l.map(cellule).join(";")).join("\r\n");
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const a = document.createElement("a"); a.href = url; a.download = nomFichier; a.click(); URL.revokeObjectURL(url);
    }}>Exporter le rapport</Bouton>
  );
}
