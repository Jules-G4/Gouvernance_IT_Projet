"use client";
/** Tableau des entretiens d'une campagne (suivi RH) avec son bouton « Exporter » (RG-EXP-07, 08) : l'export reprend les mêmes lignes, filtres et tri ; jamais le contenu des entretiens. */
import { Badge, type Statut } from "@/components/ui/base";
import BoutonExport, { versExport } from "@/components/ui/BoutonExport";
import { type NomIcone } from "@/components/ui/Icone";
import { TableauInteractif } from "@/components/ui/TableauInteractif";
import { CLES_ENTRETIENS } from "@/lib/entretiens/export-colonnes";
import type { LigneSuivi } from "@/lib/entretiens/campagnes";
import type { StatutEntretien } from "@/lib/entretiens/regles";
import { EXPORT } from "@/lib/libelles";

const STATUT_BADGE: Record<StatutEntretien, Statut> = { brouillon: "attention", en_cours: "information", soumis: "information", signe: "succes", non_realise_depart: "inactif", annule: "inactif" };
const ICONE_BADGE: Record<StatutEntretien, NomIcone> = { brouillon: "attention", en_cours: "info", soumis: "info", signe: "coche", non_realise_depart: "cercle", annule: "cercle" };

const DU = "Dû";
const PAS_DU = "—";

export default function TableauSuiviCampagne({
  campagneId, nomCampagne, lignes, libelles, evaluateurs, parcours = false,
}: { campagneId: string; nomCampagne: string; lignes: LigneSuivi[]; libelles: string[]; evaluateurs: string[]; parcours?: boolean }) {
  return (
    <TableauInteractif
      legende={`Entretiens de la campagne ${nomCampagne}`}
      cleStockage="suivi-campagne-entretiens"
      colonnes={[
        { cle: "evalue", titre: "Collaborateur", obligatoire: true },
        { cle: "evaluateur", titre: "Évaluateur", choix: evaluateurs },
        { cle: "statut", titre: "Statut", choix: libelles },
        // RG-ENT-29 (bonus §8.1) : campagne de parcours seulement ; le filtre « Dû » donne « Dus seulement »
        ...(parcours ? [{ cle: "parcours", titre: "Parcours", choix: [DU, PAS_DU] }] : []),
      ]}
      lignes={lignes.map((l) => ({
        cle: l.id,
        cellules: {
          evalue: <strong>{l.evalue}</strong>,
          evaluateur: l.evaluateur,
          statut: (
            <>
              <Badge statut={STATUT_BADGE[l.statut]} icone={ICONE_BADGE[l.statut]}>{l.statutLibelle}</Badge>
              {l.enRetard && <> <Badge statut="erreur">En retard</Badge></>}
            </>
          ),
          parcours: l.parcoursDu ? <span title={l.parcoursDu}><Badge statut="attention" icone="attention">{DU}</Badge> <span className="texte-2">{l.parcoursDu.replace(/^Dû — /, "")}</span></span> : PAS_DU,
        },
        textes: { evalue: l.evalue, evaluateur: l.evaluateur, statut: l.statutLibelle, parcours: l.parcoursDu ? DU : PAS_DU },
      }))}
      exporter={(et) => (
        <BoutonExport
          e={{ tableau: "entretiens", titre: "entretiens de la campagne", campagneId, messagePret: "nombre", libelleAccessible: EXPORT.accessibleEntretiens, texteVide: EXPORT.videEntretiens, avertissements: [EXPORT.jamais, EXPORT.entretiens] }}
          // Colonnes fixées par le serveur (liste fermée) ; le filtre « Collaborateur » de l'écran porte sur le nom complet = colonne « nom » de l'export
          {...versExport(et, { evalue: "nom", evaluateur: "evaluateur", statut: "statut" })}
          colonnes={CLES_ENTRETIENS}
        />
      )}
    />
  );
}
