/** E-11 Historique des imports (RG-GTA-30, I-05) : tous les imports, lecture seule. RH_ADMIN actif uniquement. */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import HistoriqueImportsClient, { type ImportAffiche } from "./HistoriqueImportsClient";
import { listeImports } from "@/lib/donnees-import";
import { dateHeure } from "@/lib/format";
import { ACCES_REFUSE, HISTORIQUE_IMPORTS } from "@/lib/libelles";
import { libelleAuteur, rhAdminActif } from "@/lib/session";
import s from "@/components/pages/pages.module.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await rhAdminActif()) ? HISTORIQUE_IMPORTS.titreOnglet : ACCES_REFUSE.titreOnglet };
}

export default async function HistoriqueImports() {
  if (!(await rhAdminActif())) return <AccesRefuse />;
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
      <div className={s.entete}>
        <p className={`${s.filAriane} ${s.masqueMobile}`}>{HISTORIQUE_IMPORTS.filAriane}</p>
        <h1>{HISTORIQUE_IMPORTS.titre}</h1>
        <p className={s.intro}>{HISTORIQUE_IMPORTS.intro}</p>
      </div>
      <HistoriqueImportsClient imports={lignes} />
    </>
  );
}
