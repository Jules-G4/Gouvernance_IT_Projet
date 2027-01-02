/**
 * Coquille des pages connectées. Tout est décidé sur le serveur :
 * - P-01 : pas de session → connexion ;
 * - D-024 / CT-AUTH-03 : personne devenue inactive → session fermée à la demande suivante ;
 * - le compteur d'incohérences n'est calculé et envoyé qu'à un RH_ADMIN actif (INC-01).
 */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CLE_BARRE, etatBarreDepuis } from "@/components/coquille/barre";
import Coquille from "@/components/coquille/Coquille";
import { JulesState } from "@/components/jules/Jules";
import { ALT_JULES, ERREUR } from "@/lib/libelles";
import { lireSession } from "@/lib/session";
import { contexteFutur } from "@/lib/recrutement/arrivee";
import { compterIncoherences } from "@/lib/donnees-import";
import { profilDeVue, type Vue } from "@/lib/collaborateurs/acces";
import { contexteServeur } from "@/lib/collaborateurs/adaptateurs";
import { etatVue } from "@/lib/collaborateurs/services";
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { resumeAccueil } from "@/lib/absences/services";
import { compterFeuillesEtSignalements } from "@/lib/temps-travail/adaptateurs";
import { suggestionsPour } from "@/lib/assistant/fiches";
import { catalogueMemorisable, cheminsAutorises } from "@/lib/assistant/service";
import { jetonValide } from "@/lib/assistant/memoire";
import { COOKIE_JETON } from "@/lib/session-constantes";
import { seDeconnecter } from "../connexion/actions";

// Pages de données personnelles : toujours calculées à la demande, jamais mises en cache.
export const dynamic = "force-dynamic";

export default async function LayoutApplication({ children }: { children: React.ReactNode }) {
  const session = await lireSession();
  if (session.etat === "anonyme") redirect("/connexion");
  if (session.etat === "inactif") {
    // D-265 : une personne recrutée dont l'arrivée est à venir n'est pas « inactive » : elle n'a accès qu'à « Mon arrivée » (relu en base)
    if ((await contexteFutur()).etat === "futur") redirect("/mon-arrivee");
    redirect("/deconnexion?motif=inactif");
  }
  if (session.etat === "erreur") {
    return (
      <main>
        <JulesState etat="erreur" titre={ERREUR.titre} texte={ERREUR.texte} alt={ALT_JULES.oups} pleinePage niveauTitre={1} />
      </main>
    );
  }
  const { moi } = session;
  // Vue active (R-18, C-39) : relue côté serveur et revérifiée contre le profil ; le sélecteur n'apparaît qu'avec au moins 2 vues.
  let vue: Vue | null = null;
  let vues: Vue[] | null = null;
  let droitsChanges = false;
  // D-212 (rapidité) : la pastille « à valider » est calculée en parallèle de la vue active, sans attendre
  const extrasP = (async (): Promise<{ aValider: number | null; delegation: boolean }> => {
    try {
      const a = await contexteAbsences();
      if (a.etat === "actif") {
        const r = await resumeAccueil(a.ctx);
        if (r.statut === "ok") return { aValider: r.aValider === null ? null : r.aValider + (r.arretsAVerifier ?? 0) + (await compterFeuillesEtSignalements()), delegation: r.designe }; // RG-GTA-250 : un seul compteur
      }
    } catch {
      /* repli ci-dessous */
    }
    return { aValider: null, delegation: false };
  })();
  try {
    const c = await contexteServeur();
    if (c.etat === "actif") {
      const v = await etatVue(c.ctx);
      vue = v.vue;
      droitsChanges = v.changee;
      if (v.disponibles.length >= 2) vues = v.disponibles;
    }
  } catch {
    vue = null;
  }
  // La navigation et le compteur d'incohérences suivent la vue : hors vue RH, aucune rubrique d'administration (RG-GTA-98)
  const roleNav = vue ? profilDeVue(vue) : moi.role;
  const incoherences = moi.role === "RH_ADMIN" && (vue === null || vue === "rh") ? await compterIncoherences() : null;
  const extras = await extrasP;
  // Tiroir de Jules (D-100) : les 3 premières questions de CETTE personne (rôle réel, vue relue côté serveur) ; aucune lecture de donnée
  const vueJules = vue ?? (moi.role === "RH_ADMIN" ? "rh" : moi.role === "MANAGER" ? "manager" : "collaborateur");
  const magasin = await cookies();
  const jetonBrut = magasin.get(COOKIE_JETON)?.value;
  const jules = {
    exemples: suggestionsPour(moi.role, vueJules).slice(0, 3),
    // jeton d'affichage (aléatoire, renouvelé à chaque connexion) ; absent ou mal formé = la mémoire locale de Jules reste éteinte (D-101)
    jeton: jetonValide(jetonBrut) ? jetonBrut : null,
    vue: vueJules,
    catalogue: catalogueMemorisable(moi.role, vueJules),
    chemins: cheminsAutorises(moi.role, vueJules),
  };
  const barreInitiale = etatBarreDepuis(magasin.get(CLE_BARRE)?.value);
  return (
    <Coquille profil={{ prenom: moi.prenom, nom: moi.nom, role: moi.role }} incoherences={incoherences} seDeconnecter={seDeconnecter} vue={vue} vues={vues} roleNav={roleNav} droitsChanges={droitsChanges} extras={extras} barreInitiale={barreInitiale} jules={jules}>
      {children}
    </Coquille>
  );
}
