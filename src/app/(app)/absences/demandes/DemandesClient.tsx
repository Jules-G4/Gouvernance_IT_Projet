"use client";
/** Liste « Demandes d'absence » avec son bouton « Exporter » (RG-EXP-01, 03, 04). Aucune colonne « Type » : elle n'existe pas dans les données reçues. */
import s from "@/components/absences/absences.module.css";
import { Badge, EnTetePage } from "@/components/ui/base";
import BoutonExport, { versExport } from "@/components/ui/BoutonExport";
import { TableauInteractif } from "@/components/ui/TableauInteractif";
import { COLONNES_ABSENCES_MANAGER, COLONNES_ABSENCES_RH, STATUTS_RH, type LigneDemandeListe } from "@/lib/absences/export";
import { ECRAN } from "@/lib/absences/ecrans";
import { VUE_PARTAGEE } from "@/lib/absences/messages";
import { dateComplete } from "@/lib/tableau-de-bord/calculs";
import { EXPORT } from "@/lib/libelles";

export default function DemandesClient({ niveau, lignes }: { niveau: "rh" | "manager"; lignes: LigneDemandeListe[] }) {
  const rh = niveau === "rh";
  const defs = rh ? COLONNES_ABSENCES_RH : COLONNES_ABSENCES_MANAGER;
  const colonnes = defs.map((c) => ({ cle: c.cle, titre: c.titre, nombre: c.cle === "duree", choix: c.cle === "statut" ? STATUTS_RH : undefined }));
  return (
    <div className={s.pile}>
      <EnTetePage titre={ECRAN.demandesTitre} sousTitre={rh ? ECRAN.demandesRh : ECRAN.demandesManager} />
      <TableauInteractif
        legende={ECRAN.demandesTitre}
        colonnes={colonnes}
        parPage={25}
        triParDefaut={{ cle: "debut", sens: "desc" }}
        lignes={lignes.map((l) => ({
          cle: l.cle,
          inactif: !l.actif,
          cellules: {
            id: String(l.id), nom: l.nom, prenom: l.prenom, service: l.service, absence: VUE_PARTAGEE, debut: dateComplete(l.debut), fin: dateComplete(l.fin),
            moment: l.moment, duree: String(l.duree).replace(".", ","), statut: <Badge statut={l.statut === "Validée" ? "succes" : l.statut === "En attente" ? "attention" : "neutre"}>{l.statut}</Badge>, demande: dateComplete(l.demande),
          },
          textes: { statut: l.statut },
          tris: { id: l.id, debut: l.debut, fin: l.fin, duree: l.duree, demande: l.demande },
        }))}
        exporter={(et) => (
          <BoutonExport
            e={{
              tableau: "absences", titre: ECRAN.demandesTitre.toLowerCase(), messagePret: "nombre", libelleAccessible: EXPORT.accessibleAbsences,
              avertissements: rh ? [EXPORT.jamais, EXPORT.typeJamais] : [EXPORT.jamais, EXPORT.typeJamais, EXPORT.manager, EXPORT.absencesValidees],
            }}
            {...versExport(et, Object.fromEntries(defs.map((c) => [c.cle, c.cle])))}
          />
        )}
      />
    </div>
  );
}
