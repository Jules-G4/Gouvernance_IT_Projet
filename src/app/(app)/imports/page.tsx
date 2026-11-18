/**
 * Page « Imports » (D-076, menu M3) : Importer, À traiter, Historique.
 * Chaque onglet revérifie sur le serveur que la personne est RH_ADMIN actif en vue RH, AVANT toute lecture.
 */
import { rhAdminOuRefus } from "@/lib/refus";
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { Onglets } from "@/components/ui/base";
import { compterIncoherences } from "@/lib/donnees-import";
import { ongletDepuis, urlImports } from "@/lib/liens";
import { ACCES_REFUSE, SUIVI } from "@/lib/libelles";
import { rhAdminActif } from "@/lib/session";
import ImportClient from "../administration/import/ImportClient";
import PanneauImports from "../administration/suivi-imports/PanneauImports";
import PanneauIncoherences from "../administration/suivi-imports/PanneauIncoherences";
import PanneauRejets from "../administration/suivi-imports/PanneauRejets";
import s from "@/components/pages/pages.module.css";

// Création des comptes de connexion : l'enregistrement peut prendre plusieurs dizaines de secondes.
export const maxDuration = 300;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await rhAdminActif()) ? SUIVI.titreOnglet : ACCES_REFUSE.titreOnglet };
}

export default async function Imports({ searchParams }: { searchParams: Promise<{ onglet?: string | string[] }> }) {
  const onglet = ongletDepuis((await searchParams).onglet);
  const moi = await rhAdminOuRefus(onglet === "importer" ? "import_page" : "suivi_imports");
  if (!moi) return <AccesRefuse />;
  const n = await compterIncoherences();
  return (
    <>
      <div className={s.entete}>
        <h1>{SUIVI.titre}</h1>
      </div>
      <Onglets
        etiquette={SUIVI.titre}
        onglets={[
          { href: urlImports("importer"), libelle: SUIVI.ongletImporter, actif: onglet === "importer" },
          { href: urlImports("a-traiter"), libelle: SUIVI.ongletATraiter(n), actif: onglet === "a-traiter" },
          { href: urlImports("historique"), libelle: SUIVI.ongletHistorique, actif: onglet === "historique" },
        ]}
      />
      {onglet === "importer" && <ImportClient />}
      {onglet === "a-traiter" && (
        <section className={s.pile} aria-labelledby="titre-onglet">
          <h2 id="titre-onglet">{SUIVI.titreATraiter}</h2>
          <PanneauIncoherences moiId={moi.id} />
        </section>
      )}
      {onglet === "historique" && (
        <>
          <section className={s.pile} aria-labelledby="titre-onglet">
            <h2 id="titre-onglet">{SUIVI.titreImports}</h2>
            <PanneauImports />
          </section>
          <section className={s.pile} aria-labelledby="titre-rejets">
            <h2 id="titre-rejets">{SUIVI.titreRejets}</h2>
            <PanneauRejets />
          </section>
        </>
      )}
    </>
  );
}
