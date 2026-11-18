/**
 * Coquille des pages connectées. Tout est décidé sur le serveur :
 * - P-01 : pas de session → connexion ;
 * - D-024 / CT-AUTH-03 : personne devenue inactive → session fermée à la demande suivante ;
 * - le compteur d'incohérences n'est calculé et envoyé qu'à un RH_ADMIN actif (INC-01).
 */
import { redirect } from "next/navigation";
import Coquille from "@/components/coquille/Coquille";
import { JulesState } from "@/components/jules/Jules";
import { ALT_JULES, ERREUR } from "@/lib/libelles";
import { lireSession } from "@/lib/session";
import { compterIncoherences } from "@/lib/donnees-import";
import { contexteServeur } from "@/lib/collaborateurs/adaptateurs";
import { etatVue } from "@/lib/collaborateurs/services";
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { resumeAccueil } from "@/lib/absences/services";
import { seDeconnecter } from "../connexion/actions";

// Pages de données personnelles : toujours calculées à la demande, jamais mises en cache.
export const dynamic = "force-dynamic";

export default async function LayoutApplication({ children }: { children: React.ReactNode }) {
  const session = await lireSession();
  if (session.etat === "anonyme") redirect("/connexion");
  if (session.etat === "inactif") redirect("/deconnexion?motif=inactif");
  if (session.etat === "erreur") {
    return (
      <main>
        <JulesState etat="erreur" titre={ERREUR.titre} texte={ERREUR.texte} alt={ALT_JULES.oups} pleinePage niveauTitre={1} />
      </main>
    );
  }
  const { moi } = session;
  const incoherences = moi.role === "RH_ADMIN" ? await compterIncoherences() : null;
  // Vue active (R-18) : relue côté serveur ; affichée seulement avec au moins 2 vues. Un échec n'empêche rien.
  let vue: "rh" | "manager" | "collaborateur" | null = null;
  try {
    const c = await contexteServeur();
    if (c.etat === "actif") {
      const v = await etatVue(c.ctx);
      if (v.disponibles.length >= 2) vue = v.vue;
    }
  } catch {
    vue = null;
  }
  // Pastille « à valider » et rubrique de délégation : calculées sur le serveur, jamais lues dans le navigateur
  let extras: { aValider: number | null; delegation: boolean } = { aValider: null, delegation: false };
  try {
    const a = await contexteAbsences();
    if (a.etat === "actif") {
      const r = await resumeAccueil(a.ctx);
      if (r.statut === "ok") extras = { aValider: r.aValider, delegation: r.designe };
    }
  } catch {
    extras = { aValider: null, delegation: false };
  }
  return (
    <Coquille profil={{ prenom: moi.prenom, nom: moi.nom, role: moi.role }} incoherences={incoherences} seDeconnecter={seDeconnecter} vue={vue} extras={extras}>
      {children}
    </Coquille>
  );
}
