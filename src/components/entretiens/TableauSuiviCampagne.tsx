"use client";
/** Tableau des entretiens d'une campagne (suivi RH) avec son bouton « Exporter » (RG-EXP-07, 08) : l'export reprend les mêmes lignes, filtres et tri ; jamais le contenu des entretiens. */
import { Badge } from "@/components/ui/base";
import BoutonExport, { versExport } from "@/components/ui/BoutonExport";
import { TableauInteractif } from "@/components/ui/TableauInteractif";
import { CLES_ENTRETIENS } from "@/lib/entretiens/export-colonnes";
import type { LigneSuivi } from "@/lib/entretiens/campagnes";
import { dateFr } from "@/lib/entretiens/regles";
import { EXPORT } from "@/lib/libelles";
import ChangerEvaluateur from "./ChangerEvaluateur";
import PastilleStatut from "./PastilleStatut";
import s from "./entretiens.module.css";

export default function TableauSuiviCampagne({
  campagneId, nomCampagne, lignes, libelles, evaluateurs, services, exportable = true, surRetablir,
}: { campagneId: string; nomCampagne: string; lignes: LigneSuivi[]; libelles: string[]; evaluateurs: string[]; services: string[]; exportable?: boolean; surRetablir?: () => void }) {
  return (
    <TableauInteractif
      legende={`Entretiens de la campagne ${nomCampagne}`}
      cleStockage="suivi-campagne-entretiens"
      surRetablir={surRetablir}
      colonnes={[
        { cle: "evalue", titre: "Collaborateur", obligatoire: true },
        { cle: "service", titre: "Service", choix: services },
        { cle: "evaluateur", titre: "Évaluateur", choix: evaluateurs },
        { cle: "statut", titre: "Statut", choix: libelles },
        { cle: "etape", titre: "Prochaine étape" },
        { cle: "action", titre: "Dernière action" },
        { cle: "changer", titre: "Évaluateur : changer" },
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
            <div className={s.celluleEtape}>
              <strong className={s.prochaineEtape}>{l.prochaineEtape ?? "—"}</strong>
              {l.frise.length > 0 && (
                <span className={s.pointsEtapes} role="img" aria-label={`${l.frise.filter((e) => e.date !== null).length} étape${l.frise.filter((e) => e.date !== null).length > 1 ? "s" : ""} faite${l.frise.filter((e) => e.date !== null).length > 1 ? "s" : ""} sur ${l.frise.length}`}>
                  {l.frise.map((e) => <span key={e.etape} className={s.pointEtape} data-fait={e.date !== null} aria-hidden="true" />)}
                  <span className={s.compteEtapes} aria-hidden="true">{l.frise.filter((e) => e.date !== null).length}/{l.frise.length}</span>
                </span>
              )}
              {l.joursSansAction !== null && <Badge statut="attention">{`Sans action depuis ${l.joursSansAction} jours`}</Badge>}
              <details className={s.detailEtapes}>
                <summary className={s.resumeEtapes}>Voir les étapes</summary>
                <ol className={s.friseEtapes} aria-label="Étapes de l'entretien">
                  {l.frise.map((e) => <li key={e.etape} data-fait={e.date !== null}>{`${e.etape} : ${e.date ? dateFr(e.date) : "pas encore"}`}</li>)}
                </ol>
              </details>
            </div>
          ),
          action: l.derniereAction ? dateFr(l.derniereAction) : "—",
          // RG-ENT-89 : jamais sur un entretien Signé ni annulé ; le droit (RH_ADMIN, vue RH) et le statut sont recontrôlés côté serveur
          changer: ["brouillon", "en_cours", "soumis"].includes(l.statut) ? <ChangerEvaluateur id={l.id} evalue={l.evalue} evaluateur={{ id: l.evaluateurId, nom: l.evaluateur }} /> : <span className={s.meta}>—</span>,
        },
        textes: { evalue: l.evalue, service: l.service, evaluateur: l.evaluateur, statut: l.statutLibelle, etape: l.prochaineEtape ?? "", action: l.derniereAction ?? "", changer: "" },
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
