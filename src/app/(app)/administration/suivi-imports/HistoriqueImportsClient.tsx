"use client";
import Link from "next/link";
import { useState } from "react";
import { JulesState } from "@/components/jules/Jules";
import BadgeStatutImport from "@/components/pages/BadgeStatutImport";
import BoutonExport, { versExport } from "@/components/ui/BoutonExport";
import { TableauInteractif } from "@/components/ui/TableauInteractif";
import { ALT_JULES, EXPORT, HISTORIQUE_IMPORTS, STATUTS_IMPORT } from "@/lib/libelles";
import s from "@/components/pages/pages.module.css";

export interface ImportAffiche {
  id: string;
  date: string;
  auteur: string;
  fichier: string;
  statut: string;
  motif: string | null;
  compteurs: { lues: number; importees: number; creees: number; misesAJour: number; sansChangement: number; rejetees: number; incoherences: number; avertissements: number } | null;
}

export default function HistoriqueImportsClient({ imports }: { imports: ImportAffiche[] }) {
  const [statut, setStatut] = useState("tous");
  if (imports.length === 0) {
    return <JulesState etat="vide" titre={HISTORIQUE_IMPORTS.videTitre} texte={<p>{HISTORIQUE_IMPORTS.videTexte}</p>} alt={ALT_JULES.ordiVide} />;
  }
  const visibles = imports.filter((i) => statut === "tous" || i.statut === statut);
  const t = HISTORIQUE_IMPORTS.colonnes;
  return (
    <>
      <div className={s.filtres}>
        <div className={s.filtreChamp}>
          <label htmlFor="filtre-statut">{HISTORIQUE_IMPORTS.statut}</label>
          <select id="filtre-statut" value={statut} onChange={(e) => setStatut(e.target.value)}>
            <option value="tous">{HISTORIQUE_IMPORTS.tous}</option>
            {["termine", "refuse", "interrompu"].map((v) => <option key={v} value={v}>{STATUTS_IMPORT[v]}</option>)}
          </select>
        </div>
      </div>
      <TableauInteractif
        legende={HISTORIQUE_IMPORTS.titre}
        exporter={(et) => (
          <BoutonExport
            e={{ tableau: "import-historique", titre: HISTORIQUE_IMPORTS.titre.toLowerCase(), avertissements: [EXPORT.jamais], filtresExternes: statut === "tous" ? {} : { statut: STATUTS_IMPORT[statut] ?? statut } }}
            {...versExport(et, { "0": "date", "1": "auteur", "2": "fichier", "3": "statut", "4": "lues", "5": "importees", "6": "rejetees", "7": "incoherences", "8": "avertissements" })}
          />
        )}
        colonnes={t.map((titre, i) => ({ cle: String(i), titre }))}
        lignes={visibles.map((i) => {
          const c = i.compteurs;
          return {
            cle: i.id,
            textes: { "2": i.fichier, "3": STATUTS_IMPORT[i.statut] ?? i.statut },
            cellules: {
              "0": i.date,
              "1": i.auteur,
              "2": <span className={s.valeurCode}>{i.fichier}</span>,
              "3": (
                <>
                  <BadgeStatutImport statut={i.statut} />
                  {i.statut === "refuse" && i.motif && <p className="legende">{i.motif}</p>}
                  {i.statut === "interrompu" && <p className="legende">{HISTORIQUE_IMPORTS.interrompu}</p>}
                </>
              ),
              "4": c ? c.lues : "—",
              "5": c ? `${c.importees} (${c.creees} / ${c.misesAJour} / ${c.sansChangement})` : "0",
              "6": c ? c.rejetees : "—",
              "7": c ? c.incoherences : "—",
              "8": c ? c.avertissements : "—",
              "9": <Link href={`/administration/import/rapports/${i.id}`}>{i.statut === "termine" ? HISTORIQUE_IMPORTS.voirRapport : HISTORIQUE_IMPORTS.voirMotif}</Link>,
            },
          };
        })}
      />
    </>
  );
}
