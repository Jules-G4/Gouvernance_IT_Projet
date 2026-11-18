/**
 * Accueil (R-02, coquille) : bandeau de Jules + bannières d'alerte du RH_ADMIN (E-02).
 * Les autres blocs (absences, tableau de bord manager, rappels) viendront avec leurs spécifications.
 */
import { urlSuivi } from "@/lib/liens";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { JulesHero } from "@/components/jules/Jules";
import BanniereRejets from "@/components/pages/BanniereRejets";
import { Banniere, Carte } from "@/components/ui/base";
import { donneesBannieres } from "@/lib/donnees-import";
import { dateHeure } from "@/lib/format";
import { ACCUEIL, ALT_JULES, BANNIERES } from "@/lib/libelles";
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

export default async function Accueil() {
  const session = await lireSession();
  if (session.etat !== "actif") return null; // le layout a déjà redirigé
  const { moi } = session;
  return (
    <>
      <JulesHero titre={ACCUEIL.salut(moi.prenom)} texte={ACCUEIL.texteHero} alt={ALT_JULES.coucou} />
      {moi.role === "RH_ADMIN" && (
        <div className={s.pile} aria-label={BANNIERES.traiter}>
          <BannieresRh moiId={moi.id} />
        </div>
      )}
      <Carte>
        <p className="texte-2">{ACCUEIL.aVenir}</p>
      </Carte>
    </>
  );
}
