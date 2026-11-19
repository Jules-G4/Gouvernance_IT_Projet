/**
 * Accueil (R-02, coquille) : bandeau de Jules + bannières d'alerte du RH_ADMIN (E-02).
 * Les autres blocs (absences, tableau de bord manager, rappels) viendront avec leurs spécifications.
 */
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { resumeAccueil, rappelsCollaborateur, type RappelCollab, type ResumeAccueil } from "@/lib/absences/services";
import { ECRAN } from "@/lib/absences/ecrans";
import { LienBouton } from "@/components/ui/base";
import RappelsJules from "@/components/absences/RappelsJules";
import { urlSuivi } from "@/lib/liens";
import { peutRechercher, type Vue } from "@/lib/collaborateurs/acces";
import { contexteServeur } from "@/lib/collaborateurs/adaptateurs";
import { etatVue } from "@/lib/collaborateurs/services";
import WidgetAgenda from "@/components/accueil/WidgetAgenda";
import Slogan from "@/components/accueil/Slogan";
import RappelEntretiens from "@/components/recrutement/RappelEntretiens";
import AccueilEntretiens from "@/components/entretiens/AccueilEntretiens";
import BarreRecherche from "./collaborateurs/BarreRecherche";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { JulesHero } from "@/components/jules/Jules";
import BanniereRejets from "@/components/pages/BanniereRejets";
import AccesRefuse from "@/components/pages/AccesRefuse";
import TableauDeBordManager from "@/components/tableau-de-bord/TableauDeBordManager";
import { Banniere, Carte } from "@/components/ui/base";
import { estDesigne } from "@/lib/absences/valideur";
import { pagesRecherche, type VueRecherche } from "@/lib/pages-recherche";
import { choisirSemaine } from "@/lib/tableau-de-bord/calculs";
import { tableauDeBord } from "@/lib/tableau-de-bord/services";
import AccueilAJour from "@/components/accueil/AccueilAJour";
import { absencesAValiderPourAJour } from "@/lib/accueil-a-jour";
import { JulesState } from "@/components/jules/Jules";
import { donneesBannieres } from "@/lib/donnees-import";
import { dateHeure } from "@/lib/format";
import { ACCUEIL, ALT_JULES, BANNIERES, BASE_PAS_A_JOUR, TDB, VUE } from "@/lib/libelles";
import { texteSelonErreur } from "@/lib/erreurs-base";
import { lireSession } from "@/lib/session";
import { COOKIE_BANNIERE_FERMEE } from "@/lib/session-constantes";
import s from "@/components/pages/pages.module.css";

export const metadata: Metadata = { title: ACCUEIL.titreOnglet };

async function BannieresRh({ moiId }: { moiId: number }) {
  let d;
  try {
    d = await donneesBannieres(moiId);
  } catch {
    return null;
  }
  const fermee = (await cookies()).get(COOKIE_BANNIERE_FERMEE)?.value;
  const dernier = d.dernierImport;
  const rejets = dernier?.statut === "termine" ? dernier.compteurs?.rejetees ?? 0 : 0;
  const autres = d.enAttente - d.propres;
  return (
    <>
      {d.enAttente > 0 && autres > 0 && (
        // Non fermable tant qu'il reste des lignes en attente (D-040, Q-UX-11)
        <Banniere statut="attention" titre={BANNIERES.incoherences(d.enAttente)}>
          <p>{BANNIERES.incoherencesSuite}</p>
          {d.propres > 0 && <p>{BANNIERES.dontPropreFiche(d.propres)}</p>}
          <p><Link href={urlSuivi("incoherences")}>{BANNIERES.traiter}</Link></p>
        </Banniere>
      )}
      {d.enAttente > 0 && autres === 0 && (
        <Banniere statut="info" titre={BANNIERES.toutesPropreFiche(d.propres)}>
          <p><Link href={urlSuivi("incoherences")}>{BANNIERES.consulter}</Link></p>
        </Banniere>
      )}
      {dernier && rejets > 0 && fermee !== dernier.id && (
        <BanniereRejets importId={dernier.id} date={dateHeure(dernier.debute_le)} rejets={rejets} />
      )}
    </>
  );
}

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

/** Rappels de MES demandes (vue collaborateur seulement) : le serveur relit session, rôle et vue ; null si indisponible. */
async function rappels(): Promise<RappelCollab[] | null> {
  try {
    const c = await contexteAbsences();
    if (c.etat !== "actif" || c.ctx.vue !== "collaborateur") return null;
    const r = await rappelsCollaborateur(c.ctx);
    return r.statut === "ok" ? r.rappels : null;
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
  return <TableauDeBordManager agenda={<WidgetAgenda params={params} />} prenom={prenom} dateRef={c.ctx.dateRef} donnees={r} semaine={semaine ?? null} recherche={<BarreRecherche avecInactifs={false} pages={pagesRecherche("manager")} />} />;
}

export default async function Accueil({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const session = await lireSession();
  if (session.etat !== "actif") return null; // le layout a déjà redirigé
  const { moi } = session;
  const params = await searchParams;
  if (moi.role !== "COLLABORATEUR") {
    const manager = await TableauManager({ prenom: moi.prenom, params });
    // D-083 points 2 et 6 : plus de bouton de bascule ; le sélecteur de vue est le seul moyen de passer en vue collaborateur
    if (manager) return <>{manager}<AccueilEntretiens /><RappelEntretiens /><Slogan /></>;
  }
  const recherche = moi.role === "COLLABORATEUR" ? { permise: false, rh: false, vue: "collaborateur" as Vue | null } : await recherchePermise();
  const r = await resume();
  const vueActive: VueRecherche = recherche.vue ?? "collaborateur";
  const portailCollaborateur = vueActive === "collaborateur";
  const pages = pagesRecherche(vueActive, { delegation: moi.role === "RH_ADMIN" && vueActive === "rh" && estDesigne(moi.id) });
  // Fil « Jules te rappelle » (RG-GTA-130 à 140) : uniquement dans le portail collaborateur
  const fil = portailCollaborateur ? await rappels() : null;
  // Les soldes appartiennent au portail collaborateur (D-083 point 6) ; freelance et stagiaire : texte sans solde (accueilTexte)
  const texteHero = r && portailCollaborateur
    ? ECRAN.accueilTexte(r.contrat, r.soldes)
    : ACCUEIL.texteHero;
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
      {r && r.aValider !== null && r.aValider > 0 && (
        <Banniere statut="attention" titre={ECRAN.accueilATraiter(r.aValider)} action={<LienBouton href="/absences/a-valider" compact>{ECRAN.voirLesDemandes(r.aValider)}</LienBouton>} />
      )}
      {recherche.vue === "collaborateur" && moi.role !== "COLLABORATEUR" && <p className="texte-2">{VUE.aideCollaborateur}</p>}
      {/* Les alertes d'import sont celles de la VUE RH (C-41 b) : ni en vue manager ni en vue collaborateur */}
      {moi.role === "RH_ADMIN" && recherche.rh && (
        <div className={s.pile} aria-label={BANNIERES.traiter}>
          <BannieresRh moiId={moi.id} />
        </div>
      )}
      {/* Palier 1, Q5 : état positif, vue RH seulement (jamais en vue manager ni collaborateur) */}
      {moi.role === "RH_ADMIN" && recherche.rh && <AccueilAJour moiId={moi.id} aValider={absencesAValiderPourAJour(r)} />}
      <AccueilEntretiens />
      <RappelEntretiens />
      {fil && <RappelsJules rappels={fil} />}
      <WidgetAgenda params={params} />
      <Slogan />
    </>
  );
}
