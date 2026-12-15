/**
 * Accueil « copilote » des trois vues (D-094, D-095) : « Bonjour {prénom} » avec la phrase de Jules et l'état du jour, « Comment puis-je t'aider ? »,
 * puis la carte « À faire maintenant » (D-091), les cartes (D-267 : le bloc « Où en est l'entreprise ? » est dans « People analytics ») de contexte (l'agenda n'est plus affiché). Le manager garde son tableau de bord, replié sous la carte (CDC §5.4).
 * D-141 : plus de ligne « Où tu en es » (progression) ni de carte « Entretiens de recrutement » : ces informations sont des lignes de « Mes tâches ».
 * Mise en page : src/components/accueil/AccueilCopilote.tsx ; phrases : src/lib/accueil-phrases.ts.
 */
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { resumeAccueil, type ResumeAccueil } from "@/lib/absences/services";
import { ECRAN } from "@/lib/absences/ecrans";
import { chargerCarte } from "@/components/accueil/AFaireMaintenant";
import ChiffresDuJourRh from "@/components/accueil/ChiffresDuJourRh";
import AccueilCopilote from "@/components/accueil/AccueilCopilote";
import { heureParis } from "@/lib/accueil-phrases";
import { suggestionsPour } from "@/lib/assistant/fiches";
import { dateDuJourParis } from "@/lib/import/outils";
import { sourceDemandesManager, sourceDemandesRh, sourcePanne } from "@/lib/accueil-faire-maintenant";
import { peutRechercher, type Vue } from "@/lib/collaborateurs/acces";
import { contexteServeur } from "@/lib/collaborateurs/adaptateurs";
import { etatVue } from "@/lib/collaborateurs/services";
import BarreRecherche from "./collaborateurs/BarreRecherche";
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import TableauDeBordManager from "@/components/tableau-de-bord/TableauDeBordManager";
import { Banniere } from "@/components/ui/base";
import EvenementsAccueil from "@/components/accueil/EvenementsAccueil";
import StoriesAbsences from "@/components/accueil/StoriesAbsences";
import TableauCollaborateur from "@/components/accueil/TableauCollaborateur";
import { BlocErreur } from "@/components/tableau-de-bord/Interactifs";
import { PROGRESSION } from "@/lib/libelles-accueil";
import { estDesigne } from "@/lib/absences/valideur";
import { pagesRecherche, type VueRecherche } from "@/lib/pages-recherche";
import { choisirSemaine } from "@/lib/tableau-de-bord/calculs";
import { periodeJours, tableauDeBord } from "@/lib/tableau-de-bord/services";
import { ACCUEIL, BASE_PAS_A_JOUR, TDB } from "@/lib/libelles";
import { texteSelonErreur } from "@/lib/erreurs-base";
import { lireSession } from "@/lib/session";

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
 * Accueil de la « Vue manager » (CDC §5.4, D-094) : bandeau, aide, carte « À faire maintenant », puis le tableau de bord de l'équipe, REPLIÉ.
 * Le serveur relit la session, le rôle, le statut actif et la vue active à chaque affichage ; le navigateur ne choisit que le périmètre et la semaine
 * (adresse). Rien n'est mémorisé d'une connexion à l'autre. Retourne null si la vue active n'est pas « manager » : l'accueil habituel s'affiche alors.
 * Un périmètre ou une semaine dans l'adresse ouvre le tableau : les liens de semaine et de périmètre marchent comme avant.
 */
async function AccueilManager({ prenom, role, params }: { prenom: string; role: string; params: Record<string, string | string[] | undefined> }) {
  const c = await contexteAbsences();
  if (c.etat !== "actif" || c.ctx.vue !== "manager" || c.ctx.moi.profil === "COLLABORATEUR") return null;
  // Une semaine illisible dans l'adresse (modifiée à la main) : on retombe sur la semaine en cours, sans message technique (TB-07).
  const brute = Array.isArray(params.semaine) ? params.semaine[0] : params.semaine;
  const semaine = brute !== undefined && choisirSemaine(brute, c.ctx.dateRef).ok ? brute : undefined;
  let r;
  let erreur: unknown = null;
  try {
    // D-144 : période des jours d'absence (du / au) seulement si les deux dates sont dans l'adresse ; le serveur les revalide
    const du = Array.isArray(params.du) ? params.du[0] : params.du;
    const au = Array.isArray(params.au) ? params.au[0] : params.au;
    // Dates illisibles (adresse modifiée à la main) : retour au mois en cours, sans message technique (comme la semaine, TB-07)
    const periodeLue = du !== undefined || au !== undefined ? periodeJours(du, au, c.ctx.dateRef) : null;
    r = await tableauDeBord(c.ctx, { perimetre: params.perimetre, semaine, ...(periodeLue ? periodeLue : {}) });
  } catch (e) {
    erreur = e;
  }
  if (r && r.statut !== "ok") return <AccesRefuse />; // même page, même texte que toute autre adresse refusée (TB-13)
  // D-091 : la carte « À faire maintenant » reçoit les demandes déjà calculées par le tableau de bord (aucune lecture de plus).
  // Tableau en panne : source en panne pour la carte (jamais un faux « Tout est à jour »), les autres blocs s'affichent.
  const carte = await chargerCarte(r ? sourceDemandesManager(r) : sourcePanne, params.tout === "1");
  return (
    <AccueilCopilote
      vue="manager" prenom={prenom} dateIso={c.ctx.dateRef} heure={heureParis(new Date())} carte={carte} texteSolde={null}
      rechercheDePersonnes questions={suggestionsPour(role as "MANAGER" | "RH_ADMIN", "manager")}
      sousAide={<>{r && !r.vide ? <StoriesAbsences absences={r.prochaines} jour={c.ctx.dateRef} /> : null}<EvenementsAccueil /></>}
      barre={<BarreRecherche avecInactifs={false} pages={pagesRecherche("manager")} lienQuestion={false} />}
      contexte={(
        <>
          {/* D-358 : la bannière des candidatures du site doublait la tâche « nouvelles candidatures » de « À faire maintenant » : retirée de l'accueil */}
          {r ? (
            // D-142 : le tableau de bord du manager est TOUJOURS visible (plus replié)
            <section id="tableau-equipe" aria-label={PROGRESSION.tableauManager}>
              <TableauDeBordManager integre prenom={prenom} dateRef={c.ctx.dateRef} donnees={r} semaine={semaine ?? null} />
            </section>
          ) : (
            <BlocErreur message={texteSelonErreur(erreur, TDB.erreurPageTexte, BASE_PAS_A_JOUR)} />
          )}
        </>
      )}
    />
  );
}

export default async function Accueil({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const session = await lireSession();
  if (session.etat !== "actif") return null; // le layout a déjà redirigé
  const { moi } = session;
  const params = await searchParams;
  if (moi.role !== "COLLABORATEUR") {
    const manager = await AccueilManager({ prenom: moi.prenom, role: moi.role, params });
    // D-083 points 2 et 6 : plus de bouton de bascule ; le sélecteur de vue est le seul moyen de passer en vue collaborateur
    if (manager) return manager;
  }
  const recherche = moi.role === "COLLABORATEUR" ? { permise: false, rh: false, vue: "collaborateur" as Vue | null } : await recherchePermise();
  const r = await resume();
  const vueActive: VueRecherche = recherche.vue ?? "collaborateur";
  const portailCollaborateur = vueActive === "collaborateur";
  const pages = pagesRecherche(vueActive, { delegation: moi.role === "RH_ADMIN" && vueActive === "rh" && estDesigne(moi.id) });
  // D-094, D-095 : accueil copilote. La carte est chargée UNE fois ; l'état du jour et la phrase de Jules en sont tirés.
  // Le serveur relit la vue : portail collaborateur (y compris un manager ou le RH en vue collaborateur) ou vue RH.
  const carte = await chargerCarte(sourceDemandesRh(r), params.tout === "1");
  return (
    <AccueilCopilote
      vue={vueActive} prenom={moi.prenom} dateIso={dateDuJourParis()} heure={heureParis(new Date())} carte={carte}
      // D-143 : plus de solde dans la phrase de Jules ; les droits sont dans le tableau de bord du collaborateur (contexte)
      texteSolde={null}
      rechercheDePersonnes={recherche.permise} questions={suggestionsPour(moi.role, vueActive)}
      // D-083 point 3 : recherche de personnes et de pages ; pages filtrées par vue sur le serveur ; jamais de recherche de personnes pour un COLLABORATEUR (R-11)
      barre={<BarreRecherche avecInactifs={recherche.rh} personnes={recherche.permise} pages={pages} lienQuestion={false} />}
      avant={(
        <>
          {/* D-429 : bandeau « Entretien prévu » (entretiens de recrutement des 7 jours), vue RH seulement */}
          {vueActive === "rh" && <EvenementsAccueil />}
          {r && r.remplacements.map((x) => <Banniere key={x.pour} statut="info"><p>{ECRAN.remplaces(x.pour, x.jusquau)}</p></Banniere>)}
          {/* D-305 (idée 4) : chiffres du jour, vue RH seulement (relu côté serveur dans le composant) */}
          {vueActive === "rh" && <ChiffresDuJourRh />}
        </>
      )}
      contexte={(
        <>
          {/* D-143 : tableau de bord du collaborateur (droits, offres suggérées), portail collaborateur seulement */}
          {portailCollaborateur && <TableauCollaborateur soldes={r?.soldes ?? null} contrat={r?.contrat ?? null} />}
          {/* D-358 : la bannière des candidatures du site doublait la tâche « nouvelles candidatures » de « À faire maintenant » : retirée de l'accueil */}
        </>
      )}
    />
  );
}
