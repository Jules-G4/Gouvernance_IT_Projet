/** E-03 Import des collaborateurs (dépôt), E-04 confirmation, E-05 en cours. RH_ADMIN actif uniquement (I-01). */
import { rhAdminOuRefus } from "@/lib/refus";
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { ACCES_REFUSE, IMPORT } from "@/lib/libelles";
import { rhAdminActif } from "@/lib/session";
import ImportClient from "./ImportClient";

// Création des comptes de connexion : l'enregistrement peut prendre plusieurs dizaines de secondes.
export const maxDuration = 300;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await rhAdminActif()) ? IMPORT.titreOnglet : ACCES_REFUSE.titreOnglet };
}

export default async function PageImport() {
  if (!(await rhAdminOuRefus("import_page"))) return <AccesRefuse />;
  return <ImportClient />;
}
