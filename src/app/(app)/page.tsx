/**
 * Accueil : bandeau de Jules + carte « À faire maintenant » (D-091), qui remplace les bannières d'alerte (import, demandes, entretiens)
 * et le fil « Jules te rappelle ». Le manager a la même carte dans son tableau de bord (CDC §5.4).
 */
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { resumeAccueil, type ResumeAccueil } from "@/lib/absences/services";
import { ECRAN } from "@/lib/absences/ecrans";
import { LienBouton } from "@/components/ui/base";
import AFaireMaintenant, { chargerCarte } from "@/components/accueil/AFaireMaintenant";
import AccueilCopilote from "@/components/accueil/AccueilCopilote";
import { heureParis } from "@/lib/accueil-phrases";
import { suggestionsPour } from "@/lib/assistant/fiches";
import { dateDuJourParis } from "@/lib/import/outils";
import { sourceDemandesManager, sourceDemandesRh } from "@/lib/accueil-faire-maintenant";
import { peutRechercher, type Vue } from "@/lib/collaborateurs/acces";
import { contexteServeur } from "@/lib/collaborateurs/adaptateurs";
import { etatVue } from "@/lib/collaborateurs/services";
import WidgetAgenda from "@/components/accueil/WidgetAgenda";
import Slogan from "@/components/accueil/Slogan";
import RappelEntretiens from "@/components/recrutement/RappelEntretiens";
import BarreRecherche from "./collaborateurs/BarreRecherche";
import type { Metadata } from "next";
import { JulesHero } from "@/components/jules/Jules";
import AccesRefuse from "@/components/pages/AccesRefuse";
import TableauDeBordManager from "@/components/tableau-de-bord/TableauDeBordManager";
import { Banniere } from "@/components/ui/base";
import { estDesigne } from "@/lib/absences/valideur";
import { pagesRecherche, type VueRecherche } from "@/lib/pages-recherche";
import { choisirSemaine } from "@/lib/tableau-de-bord/calculs";
import { tableauDeBord } from "@/lib/tableau-de-bord/services";
import { JulesState } from "@/components/jules/Jules";
import { ACCUEIL, ALT_JULES, BASE_PAS_A_JOUR, TDB, VUE } from "@/lib/libelles";
import { texteSelonErreur } from "@/lib/erreurs-base";
import { lireSession } from "@/lib/session";
import s from "@/components/pages/pages.module.css";

export const metadata: Metadata = { title: ACCUEIL.titreOnglet };

/** Barre de recherche : seulement si la VUE ACTIVE (relue sur le serveur) l'autorise ; jamais pour un COLLABORATEUR (R-11). */
async function recherchePermise(): Promise<{ permise: boolean; rh: boolean; vue: Vue | null }> {
  try {
    const c = await contexteServeur();
    if (c.etat !== "actif") return { permise: false, rh: false, vue: null };
    const v = await etatVue(c.ctx);
    return { permise: peutRechercher(c.ctx.moi, v.vue), rh: v.vue === "rh", vue: v.vue };
  } catch {
    return { permise: false, rh: false, vue: null };
  }
}

async function resume(): Promise<ResumeAccueil | null> {
  try {
    const c = await contexteAbsences();
    if (c.etat !== "actif") return null;
    const r = await resumeAccueil(c.ctx);
    return r.statut === "ok" ? r : null;
  } catch {
    return null;
  }
}

/**
 * Tableau de bord manager (CDC §5.4) : l'accueil de la « Vue manager ». Le serveur relit la session, le rôle, le statut actif et la vue active
 * à chaque affichage ; le navigateur ne choisit que le périmètre et la semaine (adresse). Rien n'est mémorisé d'une connexion à l'autre.
 * Retourne null si la vue active n'est pas « manager » : l'accueil habituel s'affiche alors.
 */
async function TableauManager({ prenom, params }: { prenom: string; params: Record<string, string | string[] | undefined> }) {
  const c = await contexteAbsences();
  if (c.etat !== "actif" || c.ctx.vue !== "manager" || c.ctx.moi.profil === "COLLABORATEUR") return null;
  // Une semaine illisible dans l'adresse (modifiée à la main) : on retombe sur la semaine en cours, sans message technique (TB-07).
  const brute = Array.isArray(params.semaine) ? params.semaine[0] : params.semaine;
  const semaine = brute !== undefined && choisirSemaine(brute, c.ctx.dateRef).ok ? brute : undefined;
  let r;
  try {
    r = await tableauDeBord(c.ctx, { perimetre: params.perimetre, semaine });
  } catch (e) {
    return (
      <JulesState
        etat="erreur" titre={TDB.erreurPageTitre} texte={texteSelonErreur(e, TDB.erreurPageTexte, BASE_PAS_A_JOUR)} alt={ALT_JULES.oups} niveauTitre={1}
        action={<LienBouton href="/">{TDB.reessayer}</LienBouton>}
      />
    );
  }
  if (r.statut !== "ok") return <AccesRefuse />; // même page, même texte que toute autre adresse refusée (TB-13)
  // D-091 : la carte « À faire maintenant » reçoit les demandes déjà calculées par le tableau de bord (aucune lecture de plus)
  return <TableauDeBordManager carte={<AFaireMaintenant demandes={sourceDemandesManager(r)} />} agenda={<WidgetAgenda params={params} />} prenom={prenom} dateRef={c.ctx.dateRef} donnees={r} semaine={semaine ?? null} recherche={<BarreRecherche avecInactifs={false} pages={pagesRecherche("manager")} />} />;
}

export default async function Accueil({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const session = await lireSession();
  if (session.etat !== "actif") return null; // le layout a déjà redirigé
  const { moi } = session;
  const params = await searchParams;
  if (moi.role !== "COLLABORATEUR") {
    const manager = await TableauManager({ prenom: moi.prenom, params });
    // D-083 points 2 et 6 : plus de bouton de bascule ; le sélecteur de vue est le seul moyen de passer en vue collaborateur
    if (manager) return <>{manager}<RappelEntretiens /><Slogan /></>;
  }
  const recherche = moi.role === "COLLABORATEUR" ? { permise: false, rh: false, vue: "collaborateur" as Vue | null } : await recherchePermise();
  const r = await resume();
  const vueActive: VueRecherche = recherche.vue ?? "collaborateur";
  const portailCollaborateur = vueActive === "collaborateur";
  const pages = pagesRecherche(vueActive, { delegation: moi.role === "RH_ADMIN" && vueActive === "rh" && estDesigne(moi.id) });
  // Les soldes appartiennent au portail collaborateur (D-083 point 6) ; freelance et stagiaire : texte sans solde (accueilTexte)
  const texteHero = r && portailCollaborateur
    ? ECRAN.accueilTexte(r.contrat, r.soldes)
    : ACCUEIL.texteHero;
  if (portailCollaborateur) {
    // D-094, D-095 : accueil copilote. La carte est chargée UNE fois ; l'état du jour et la phrase de Jules en sont tirés.
    const carte = await chargerCarte(sourceDemandesRh(r));
    return (
      <AccueilCopilote
        vue="collaborateur" prenom={moi.prenom} dateIso={dateDuJourParis()} heure={heureParis(new Date())} carte={carte}
        texteSolde={r ? ECRAN.accueilTexte(r.contrat, r.soldes) : null}
        rechercheDePersonnes={false} questions={suggestionsPour(moi.role, "collaborateur")}
        barre={<BarreRecherche avecInactifs={false} personnes={false} pages={pages} lienQuestion={false} />}
        avant={(
          <>
            {r && r.remplacements.map((x) => <Banniere key={x.pour} statut="info"><p>{ECRAN.remplaces(x.pour, x.jusquau)}</p></Banniere>)}
            {moi.role !== "COLLABORATEUR" && <p className="texte-2">{VUE.aideCollaborateur}</p>}
          </>
        )}
        contexte={<><RappelEntretiens /><WidgetAgenda params={params} /></>}
        signature={<Slogan />}
      />
    );
  }
  return (
    <>
      {/* D-083 point 3 : la recherche est le point d'entrée principal, avant le bonjour ; pages filtrées par vue sur le serveur */}
      <BarreRecherche avecInactifs={recherche.rh} personnes={recherche.permise} pages={pages} />
      <JulesHero
        titre={ACCUEIL.salut(moi.prenom)}
        texte={texteHero}
        alt={ALT_JULES.coucou}
        actions={r && portailCollaborateur && (
          <>
            <LienBouton href="/absences/nouvelle">{ECRAN.poser}</LienBouton>
            <LienBouton href="/absences" variante="secondaire">{ECRAN.voirMesAbsences}</LienBouton>
          </>
        )}
      />
      {r && r.remplacements.map((x) => <Banniere key={x.pour} statut="info"><p>{ECRAN.remplaces(x.pour, x.jusquau)}</p></Banniere>)}
      {/* D-091 : la carte « À faire maintenant » remplace le fil « Jules te rappelle », les bannières d'import, de demandes à valider et d'entretiens.
          Le serveur relit la vue : portail collaborateur, ou vue RH (le manager a sa carte dans son tableau de bord). */}
      <AFaireMaintenant demandes={sourceDemandesRh(r)} />
      {recherche.vue === "collaborateur" && moi.role !== "COLLABORATEUR" && <p className="texte-2">{VUE.aideCollaborateur}</p>}
      <RappelEntretiens />
      <WidgetAgenda params={params} />
      <Slogan />
    </>
  );
}
