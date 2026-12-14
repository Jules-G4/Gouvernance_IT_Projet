"use client";
/** Tableau des entretiens d'une campagne (suivi RH) avec son bouton « Exporter » (RG-EXP-07, 08) : l'export reprend les mêmes lignes, filtres et tri ; jamais le contenu des entretiens. */
import { Badge } from "@/components/ui/base";
import BoutonExport, { versExport } from "@/components/ui/BoutonExport";
import { TableauInteractif } from "@/components/ui/TableauInteractif";
import { CLES_ENTRETIENS } from "@/lib/entretiens/export-colonnes";
import type { LigneSuivi } from "@/lib/entretiens/campagnes";
import { dateFr } from "@/lib/entretiens/regles";
import { EXPORT } from "@/lib/libelles";
import PastilleStatut from "./PastilleStatut";
import s from "./entretiens.module.css";

export default function TableauSuiviCampagne({
  campagneId, nomCampagne, lignes, libelles, evaluateurs, services, exportable = true,
}: { campagneId: string; nomCampagne: string; lignes: LigneSuivi[]; libelles: string[]; evaluateurs: string[]; services: string[]; exportable?: boolean }) {
  return (
    <TableauInteractif
      legende={`Entretiens de la campagne ${nomCampagne}`}
      cleStockage="suivi-campagne-entretiens"
      colonnes={[
        { cle: "evalue", titre: "Collaborateur", obligatoire: true },
        { cle: "service", titre: "Service", choix: services },
        { cle: "evaluateur", titre: "Évaluateur", choix: evaluateurs },
        { cle: "statut", titre: "Statut", choix: libelles },
        { cle: "etape", titre: "Prochaine étape" },
        { cle: "action", titre: "Dernière action" },
      ]}
      lignes={lignes.map((l) => ({
        cle: l.id,
        cellules: {
          evalue: <><strong>{l.evalue}</strong>{l.estMoi && <span className={s.meta}> (toi)</span>}{l.inactif && <> <Badge statut="inactif" icone="cercle">inactif</Badge></>} <span className={s.meta}>n° {l.evalueId}</span></>,
          service: l.service,
          evaluateur: l.evaluateur,
          statut: (
            <>
              <PastilleStatut statut={l.statut} libelle={l.statutLibelle} />
              {l.enRetard && <> <Badge statut="erreur">En retard</Badge></>}
            </>
          ),
          etape: (
            <>
              {l.prochaineEtape ?? "—"}
              {l.joursSansAction !== null && <p className="legende"><Badge statut="attention">{`Sans action depuis ${l.joursSansAction} jours`}</Badge></p>}
              <details>
                <summary>Étapes</summary>
                <ol className={s.friseEtapes} aria-label="Étapes de l'entretien">
                  {l.frise.map((e) => <li key={e.etape} data-fait={e.date !== null}>{`${e.etape} : ${e.date ? dateFr(e.date) : "pas encore"}`}</li>)}
                </ol>
              </details>
            </>
          ),
          action: l.derniereAction ? dateFr(l.derniereAction) : "—",
        },
        textes: { evalue: l.evalue, service: l.service, evaluateur: l.evaluateur, statut: l.statutLibelle, etape: l.prochaineEtape ?? "", action: l.derniereAction ?? "" },
        tris: { action: l.derniereAction ?? "" },
      }))}
      exporter={exportable ? (et) => (
        <BoutonExport
          e={{ tableau: "entretiens", titre: "entretiens de la campagne", campagneId, messagePret: "nombre", libelleAccessible: EXPORT.accessibleEntretiens, texteVide: EXPORT.videEntretiens, avertissements: [EXPORT.jamais, EXPORT.entretiens] }}
          // Colonnes fixées par le serveur (liste fermée) ; le filtre « Collaborateur » de l'écran porte sur le nom complet = colonne « nom » de l'export
          {...versExport(et, { evalue: "nom", evaluateur: "evaluateur", statut: "statut" })}
          colonnes={CLES_ENTRETIENS}
        />
      ) : undefined}
    />
  );
}
