/**
 * Accueil de la vue RH : si rien n'attend la personne (aucune bannière d'import, aucune demande, aucun entretien ni candidature à traiter),
 * Jules le dit dans une carte. Calculé sur le serveur ; en cas de doute (lecture impossible), rien n'est affiché.
 */
import { cookies } from "next/headers";
import { CarteAJour } from "./CarteAJour";
import { resumeAccueilEntretiens } from "@/lib/entretiens/tableaux";
import { donneesBannieres } from "@/lib/donnees-import";
import { toutEstAJour } from "@/lib/accueil-a-jour";
import { contexteRec } from "@/lib/recrutement/contexte";
import { nbNouvellesCandidatures, rappelEntretiens } from "@/lib/recrutement/entretiens";
import { COOKIE_BANNIERE_FERMEE } from "@/lib/session-constantes";

export default async function AccueilAJour({ moiId, aValider }: { moiId: number; aValider: number | null }) {
  try {
    const d = await donneesBannieres(moiId);
    const fermee = (await cookies()).get(COOKIE_BANNIERE_FERMEE)?.value;
    const dernier = d.dernierImport;
    const rejets = dernier?.statut === "termine" ? dernier.compteurs?.rejetees ?? 0 : 0;

    const c = await contexteRec();
    const re = c.etat === "actif" ? await resumeAccueilEntretiens(c.ctx) : null;
    const nouveaux = c.etat === "actif" ? await nbNouvellesCandidatures(c.ctx) : null;

    const aJour = toutEstAJour({
      importsEnAttente: d.enAttente,
      rejetsAffiches: !!dernier && rejets > 0 && fermee !== dernier.id,
      absencesAValider: aValider,
      entretiensAttendus: re ? re.aLire + re.aTraiter + re.objectifsEnRetard : null,
      nouvellesCandidatures: nouveaux,
    });
    if (!aJour) return null;
    // ANO-P2-02 : la carte « Entretiens de recrutement » annonce des entretiens à venir : pas de « Tout est à jour » en même temps
    // (lecture impossible ou entretiens annoncés : on ne l'affirme pas). Le rappel lui-même n'est pas modifié.
    const aVenir = c.etat === "actif" ? await rappelEntretiens(c.ctx) : null;
    if (aVenir === null || aVenir.length > 0) return null;
    return <CarteAJour />;
  } catch {
    return null;
  }
}
