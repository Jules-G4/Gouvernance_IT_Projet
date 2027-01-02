"use client";
/** Liste « Demandes d'absence » avec son bouton « Exporter » (RG-EXP-01, 03, 04). Colonne « Absence » (type) à l'écran pour le RH seulement (RG-GTA-230) ; jamais exportée. */
import s from "@/components/absences/absences.module.css";
import { Badge, EnTetePage } from "@/components/ui/base";
import BoutonExport, { versExport } from "@/components/ui/BoutonExport";
import { TableauInteractif } from "@/components/ui/TableauInteractif";
import { COLONNES_ABSENCES_MANAGER, COLONNES_ABSENCES_RH, STATUTS_RH, type LigneDemandeListe } from "@/lib/absences/export";
import { ECRAN } from "@/lib/absences/ecrans";
import { dateComplete } from "@/lib/tableau-de-bord/calculs";
import { EXPORT } from "@/lib/libelles";

export default function DemandesClient({ niveau, lignes, integre = false }: { niveau: "rh" | "manager"; lignes: LigneDemandeListe[]; integre?: boolean }) {
  const rh = niveau === "rh";
  const defs = rh ? COLONNES_ABSENCES_RH : COLONNES_ABSENCES_MANAGER;
  // Par défaut, 8 colonnes sur 10 en vue RH (identifiant et « Matin / après-midi » se rajoutent par « Colonnes ») ; l'export suit les colonnes affichées
  const masquees = rh ? ["id", "moment"] : [];
  const sansCoupure = (t: string) => <span style={{ whiteSpace: "nowrap" }}>{t}</span>;
  // RG-GTA-230 : le RH voit le type d'absence À L'ÉCRAN (colonne « Absence ») ; il n'est jamais exporté (RG-EXP, M-EXP-17) : cette colonne n'existe pas dans les colonnes d'export.
  const base = defs.map((c) => ({ cle: c.cle, titre: c.titre, nombre: c.cle === "duree", choix: c.cle === "statut" ? STATUTS_RH : undefined }));
  const iService = base.findIndex((c) => c.cle === "service");
  const colonnes = rh ? [...base.slice(0, iService + 1), { cle: "absence", titre: "Absence", nombre: false, choix: undefined }, ...base.slice(iService + 1)] : base;
  return (
    <div className={s.pile}>
      {integre
        ? <><h2>{ECRAN.demandesTitre}</h2><p className="texte-2">{rh ? ECRAN.demandesRh : ECRAN.demandesManager}</p></>
        : <EnTetePage titre={ECRAN.demandesTitre} sousTitre={rh ? ECRAN.demandesRh : ECRAN.demandesManager} />}
      <TableauInteractif
        legende={ECRAN.demandesTitre}
        colonnes={colonnes}
        parPage={25}
        epure={rh /* RG-GTA-224 : vue RH épurée, l'export reste derrière un bouton discret */}
        cleStockage={`demandes-absence-${niveau}`}
        masqueesParDefaut={masquees}
        triParDefaut={{ cle: "debut", sens: "desc" }}
        lignes={lignes.map((l) => ({
          cle: l.cle,
          inactif: !l.actif,
          cellules: {
            id: String(l.id), nom: sansCoupure(l.nom), prenom: sansCoupure(l.prenom), service: l.service, absence: l.absence, debut: sansCoupure(dateComplete(l.debut)), fin: sansCoupure(dateComplete(l.fin)),
            moment: l.moment, duree: l.duree.toFixed(1).replace(".", ","), statut: <Badge statut={l.statut === "Validée" ? "succes" : l.statut === "En attente" ? "attention" : "neutre"}>{l.statut}</Badge>, demande: sansCoupure(dateComplete(l.demande)),
          },
          textes: { nom: l.nom, prenom: l.prenom, debut: dateComplete(l.debut), fin: dateComplete(l.fin), demande: dateComplete(l.demande), statut: l.statut },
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
