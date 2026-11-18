/**
 * Suivi des imports (D-052 point 4) : historique des imports, historique des rejets et incohérences à traiter
 * réunis en une page à onglets. Onglet choisi par l'adresse (?onglet=imports|rejets|incoherences).
 * RH_ADMIN actif uniquement, vérifié sur le serveur AVANT toute lecture (INC-01, I-04, I-05).
 */
import { rhAdminOuRefus } from "@/lib/refus";
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { Onglets } from "@/components/ui/base";
import { compterIncoherences } from "@/lib/donnees-import";
import { ongletDepuis, urlSuivi } from "@/lib/liens";
import { ACCES_REFUSE, SUIVI } from "@/lib/libelles";
import { rhAdminActif } from "@/lib/session";
import PanneauImports from "./PanneauImports";
import PanneauIncoherences from "./PanneauIncoherences";
import PanneauRejets from "./PanneauRejets";
import s from "@/components/pages/pages.module.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await rhAdminActif()) ? SUIVI.titreOnglet : ACCES_REFUSE.titreOnglet };
}

export default async function SuiviImports({ searchParams }: { searchParams: Promise<{ onglet?: string | string[] }> }) {
  const moi = await rhAdminOuRefus("suivi_imports");
  if (!moi) return <AccesRefuse />;
  const onglet = ongletDepuis((await searchParams).onglet);
  const n = await compterIncoherences();
  return (
    <>
      <div className={s.entete}>
        <p className={`${s.filAriane} ${s.masqueMobile}`}>{SUIVI.filAriane}</p>
        <h1>{SUIVI.titre}</h1>
      </div>
      <Onglets
        etiquette={SUIVI.titre}
        onglets={[
          { href: urlSuivi("incoherences"), libelle: SUIVI.ongletIncoherences(n), actif: onglet === "incoherences" },
          { href: urlSuivi("imports"), libelle: SUIVI.ongletImports, actif: onglet === "imports" },
          { href: urlSuivi("rejets"), libelle: SUIVI.ongletRejets, actif: onglet === "rejets" },
        ]}
      />
      <section className={s.pile} aria-labelledby="titre-onglet">
        <h2 id="titre-onglet">{SUIVI.titreOnglets[onglet]}</h2>
        {onglet === "imports" && <PanneauImports />}
        {onglet === "rejets" && <PanneauRejets />}
        {onglet === "incoherences" && <PanneauIncoherences moiId={moi.id} />}
      </section>
    </>
  );
}
