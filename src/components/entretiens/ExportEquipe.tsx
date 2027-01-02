"use client";
/**
 * « Mon équipe » : export des entretiens d'UNE campagne à la fois (RG-EXP-07). La campagne choisie ne sert que de désignation : le serveur recalcule
 * la ligne hiérarchique du manager (sans sa propre ligne) et refuse une campagne dont aucun membre de sa ligne n'est ciblé. Aucun contenu d'entretien.
 */
import { useState } from "react";
import { Selecteur } from "@/components/ui/base";
import BoutonExport from "@/components/ui/BoutonExport";
import { CLES_ENTRETIENS } from "@/lib/entretiens/export-colonnes";
import type { LigneListe } from "@/lib/entretiens/entretien";
import { EXPORT } from "@/lib/libelles";
import s from "./entretiens.module.css";

export default function ExportEquipe({ lignes }: { lignes: LigneListe[] }) {
  const campagnes = [...new Map(lignes.filter((l) => l.campagneId).map((l) => [l.campagneId!, l.campagne])).entries()].sort((a, b) => a[1].localeCompare(b[1], "fr", { numeric: true }));
  const [choisie, setChoisie] = useState(campagnes[0]?.[0] ?? "");
  if (campagnes.length === 0) return null;
  const nb = lignes.filter((l) => l.campagneId === choisie).length;
  return (
    <div className={s.pile}>
      <Selecteur id="export-campagne" libelle="Exporter les entretiens de la campagne" value={choisie} onChange={(e) => setChoisie(e.target.value)}>
        {campagnes.map(([id, nom]) => <option key={id} value={id}>{nom}</option>)}
      </Selecteur>
      <BoutonExport
        e={{ tableau: "entretiens", titre: "entretiens de la campagne", libelleVisible: "Exporter les entretiens", campagneId: choisie, messagePret: "nombre", libelleAccessible: EXPORT.accessibleEntretiens, texteVide: EXPORT.videEntretiens, avertissements: [EXPORT.jamais, EXPORT.entretiens, EXPORT.sansToi] }}
        colonnes={CLES_ENTRETIENS} filtres={{}} tri={null} nbLignes={nb}
      />
    </div>
  );
}
