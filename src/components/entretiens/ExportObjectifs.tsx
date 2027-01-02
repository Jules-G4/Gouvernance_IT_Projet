"use client";
/**
 * Bouton « Exporter le suivi des objectifs » (RG-ENT-95, D-673 ; matrice 11.16) : même mécanique que l'export des entretiens. Le navigateur n'envoie AUCUN
 * paramètre : vue, rôle, périmètre (ligne hiérarchique ou entreprise) et colonnes sont relus et recalculés sur le serveur. `nb` ne sert qu'à l'affichage.
 */
import BoutonExport from "@/components/ui/BoutonExport";
import { CLES_OBJECTIFS } from "@/lib/entretiens/export-objectifs-colonnes";
import { EXPORT } from "@/lib/libelles";
import s from "./entretiens.module.css";

export default function ExportObjectifs({ nb, rh = false }: { nb: number; rh?: boolean }) {
  return (
    <div className={s.pile} data-testid="export-objectifs-equipe">
      <BoutonExport
        e={{ tableau: "objectifs", titre: "suivi des objectifs", libelleVisible: "Exporter les objectifs", messagePret: "nombre", libelleAccessible: rh ? EXPORT.accessibleObjectifsRh : EXPORT.accessibleObjectifs, texteVide: rh ? EXPORT.videObjectifsRh : EXPORT.videObjectifs, avertissements: rh ? [EXPORT.objectifs] : [EXPORT.objectifs, EXPORT.sansToi] }}
        colonnes={CLES_OBJECTIFS} filtres={{}} tri={null} nbLignes={nb}
      />
    </div>
  );
}
