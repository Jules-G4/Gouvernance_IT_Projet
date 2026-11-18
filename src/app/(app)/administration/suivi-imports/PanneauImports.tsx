/** Onglet « Historique des imports » (RG-GTA-30, I-05) : tous les imports, lecture seule. Le contrôle RH_ADMIN actif est fait par la page. */
import { listeImports } from "@/lib/donnees-import";
import { dateHeure } from "@/lib/format";
import { HISTORIQUE_IMPORTS } from "@/lib/libelles";
import { libelleAuteur } from "@/lib/session";
import HistoriqueImportsClient, { type ImportAffiche } from "./HistoriqueImportsClient";
import s from "@/components/pages/pages.module.css";

export default async function PanneauImports() {
  const imports = await listeImports();
  const lignes: ImportAffiche[] = imports.map((i) => ({
    id: i.id,
    date: dateHeure(i.debute_le),
    auteur: libelleAuteur(i.auteur_libelle, i.auteur_id),
    fichier: i.nom_fichier.length > 100 ? `${i.nom_fichier.slice(0, 100)}…` : i.nom_fichier,
    statut: i.statut,
    motif: i.motif_refus,
    compteurs: i.statut === "termine" && i.compteurs
      ? {
          lues: i.compteurs.lues, importees: i.compteurs.importees, creees: i.compteurs.creees, misesAJour: i.compteurs.misesAJour,
          sansChangement: i.compteurs.sansChangement, rejetees: i.compteurs.rejetees, incoherences: i.compteurs.incoherences, avertissements: i.compteurs.avertissements,
        }
      : null,
  }));
  return (
    <>
      <p className={s.intro}>{HISTORIQUE_IMPORTS.intro}</p>
      <HistoriqueImportsClient imports={lignes} />
    </>
  );
}
