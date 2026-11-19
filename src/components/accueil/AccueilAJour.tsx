/**
 * Accueil de la vue RH : si rien n'attend la personne (aucune bannière d'import, aucune demande, aucun entretien ni candidature à traiter),
 * Jules le dit dans une carte. Calculé sur le serveur ; en cas de doute (lecture impossible), rien n'est affiché.
 */
import { cookies } from "next/headers";
import { JulesAvatar } from "@/components/jules/Jules";
import { Carte } from "@/components/ui/base";
import { resumeAccueilEntretiens } from "@/lib/entretiens/tableaux";
import { donneesBannieres } from "@/lib/donnees-import";
import { toutEstAJour } from "@/lib/accueil-a-jour";
import { ALT_JULES, ACCUEIL } from "@/lib/libelles";
import { contexteRec } from "@/lib/recrutement/contexte";
import { nbNouvellesCandidatures } from "@/lib/recrutement/entretiens";
import st from "./accueil.module.css";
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
    return (
      <Carte aria-labelledby="titre-tout-a-jour" className={st.aJour}>
        <JulesAvatar alt={ALT_JULES.joie} taille={56} />
        <div>
          <h2 id="titre-tout-a-jour">{ACCUEIL.toutAJourTitre}</h2>
          <p>{ACCUEIL.toutAJourTexte}</p>
        </div>
      </Carte>
    );
  } catch {
    return null;
  }
}
