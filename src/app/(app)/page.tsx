/**
 * Accueil (R-02, coquille) : bandeau de Jules + bannières d'alerte du RH_ADMIN (E-02).
 * Les autres blocs (absences, tableau de bord manager, rappels) viendront avec leurs spécifications.
 */
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { resumeAccueil, type ResumeAccueil } from "@/lib/absences/services";
import { ECRAN } from "@/lib/absences/ecrans";
import { soldeTexte } from "@/lib/absences/messages";
import { LienBouton } from "@/components/ui/base";
import { urlSuivi } from "@/lib/liens";
import { peutRechercher, type Vue } from "@/lib/collaborateurs/acces";
import { contexteServeur } from "@/lib/collaborateurs/adaptateurs";
import { etatVue } from "@/lib/collaborateurs/services";
import BarreRecherche from "./collaborateurs/BarreRecherche";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { JulesHero } from "@/components/jules/Jules";
import BanniereRejets from "@/components/pages/BanniereRejets";
import { Banniere, Carte } from "@/components/ui/base";
import { donneesBannieres } from "@/lib/donnees-import";
import { dateHeure } from "@/lib/format";
import { ACCUEIL, ALT_JULES, BANNIERES, VUE } from "@/lib/libelles";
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

export default async function Accueil() {
  const session = await lireSession();
  if (session.etat !== "actif") return null; // le layout a déjà redirigé
  const { moi } = session;
  const recherche = moi.role === "COLLABORATEUR" ? { permise: false, rh: false, vue: "collaborateur" as Vue | null } : await recherchePermise();
  const r = await resume();
  const texteHero = r
    ? r.soldes.cp !== null && r.soldes.rtt !== null ? ECRAN.accueilSolde(soldeTexte(r.soldes.cp), soldeTexte(r.soldes.rtt)) : ECRAN.accueilSansSolde
    : ACCUEIL.texteHero;
  return (
    <>
      <JulesHero
        titre={ACCUEIL.salut(moi.prenom)}
        texte={texteHero}
        alt={ALT_JULES.coucou}
        actions={r && (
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
      {recherche.permise && <BarreRecherche avecInactifs={recherche.rh} />}
      <Carte>
        <p className="texte-2">{ACCUEIL.aVenir}</p>
      </Carte>
    </>
  );
}
