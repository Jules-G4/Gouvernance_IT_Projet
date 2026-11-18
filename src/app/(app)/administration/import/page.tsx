/** E-03 Import des collaborateurs (dépôt), E-04 confirmation, E-05 en cours. RH_ADMIN actif uniquement (I-01). */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { dernierImport, type LigneImport } from "@/lib/donnees-import";
import { dateHeure } from "@/lib/format";
import { ACCES_REFUSE, IMPORT, STATUTS_IMPORT } from "@/lib/libelles";
import { libelleAuteur, rhAdminActif } from "@/lib/session";
import ImportClient from "./ImportClient";

// Création des comptes de connexion : l'enregistrement peut prendre plusieurs dizaines de secondes.
export const maxDuration = 300;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await rhAdminActif()) ? IMPORT.titreOnglet : ACCES_REFUSE.titreOnglet };
}

function resume(d: LigneImport | null) {
  if (!d) return null;
  const c = d.compteurs;
  return {
    id: d.id,
    ligne1: IMPORT.resumeDernier(dateHeure(d.debute_le), libelleAuteur(d.auteur_libelle, d.auteur_id), STATUTS_IMPORT[d.statut] ?? d.statut),
    ligne2: d.statut === "termine" && c ? IMPORT.resumeCompteurs(c.importees, c.rejetees, c.incoherences) : null,
  };
}

export default async function PageImport() {
  if (!(await rhAdminActif())) return <AccesRefuse />;
  let dernier: LigneImport | null = null;
  try {
    dernier = await dernierImport();
  } catch {
    dernier = null;
  }
  return <ImportClient dernier={resume(dernier)} />;
}
