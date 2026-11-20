import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Banniere, PiedDePage } from "@/components/ui/base";
import { POSES } from "@/components/jules/Jules";
import PurgeALaConnexion from "@/components/jules/PurgeALaConnexion";
import { ALT_JULES, CONNEXION, MARQUE } from "@/lib/libelles";
import { lireSession } from "@/lib/session";
import FormulaireConnexion from "./FormulaireConnexion";
import s from "./connexion.module.css";

export const metadata: Metadata = { title: CONNEXION.titreOnglet };

export default async function PageConnexion({ searchParams }: { searchParams: Promise<{ motif?: string }> }) {
  const session = await lireSession();
  if (session.etat === "actif") redirect("/");
  const { motif } = await searchParams;
  const info = motif === "expiree" ? CONNEXION.sessionExpiree : motif === "inactif" ? CONNEXION.sessionInactif : null;
  const p = POSES.coucou;

  return (
    <div className={s.page}>
      <PurgeALaConnexion />
      {/* Panneau terracotta : aucun élément cliquable (le focus terracotta y serait invisible) */}
      <section className={s.panneau} aria-label={MARQUE.slogan}>
        <p className={s.logo} aria-hidden="true">jules<span className={s.point}>.</span></p>
        <div className={s.scene}>
          <div className={s.arche}>
            <Image src={p.src} width={p.l} height={p.h} alt={ALT_JULES.coucou} priority sizes="210px" />
          </div>
          <p className={s.bulle}>{CONNEXION.bulle}</p>
        </div>
        <p className={s.slogan}>{MARQUE.slogan}</p>
        <p className={s.accroche}>{CONNEXION.accroche}</p>
      </section>

      <main className={s.formulaireZone}>
        <div className={s.formulaire}>
          <h1>{CONNEXION.titre}</h1>
          <p className={s.sousTitre}>{CONNEXION.sousTitre}</p>
          {info && <Banniere statut="info">{info}</Banniere>}
          <FormulaireConnexion />
          <p className={s.encart}>{CONNEXION.encartDemo}</p>
        </div>
        <PiedDePage className={s.piedMobile} avecSlogan={false} />
      </main>
    </div>
  );
}
