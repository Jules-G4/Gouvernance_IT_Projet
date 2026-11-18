/** Rubrique « Administration » (entrée « Admin » de la barre du bas, RH_ADMIN actif uniquement). */
import type { Metadata } from "next";
import Link from "next/link";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { Icone } from "@/components/ui/Icone";
import { Badge } from "@/components/ui/base";
import { compterIncoherences } from "@/lib/donnees-import";
import { ACCES_REFUSE, NAVIGATION } from "@/lib/libelles";
import { rhAdminActif } from "@/lib/session";
import s from "@/components/pages/pages.module.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await rhAdminActif()) ? NAVIGATION.administration : ACCES_REFUSE.titreOnglet };
}

export default async function Administration() {
  if (!(await rhAdminActif())) return <AccesRefuse />;
  const n = await compterIncoherences();
  const liens = [
    { href: "/administration/import", libelle: NAVIGATION.import, icone: "envoi" as const },
    { href: "/administration/incoherences", libelle: NAVIGATION.incoherences, icone: "question" as const, compteur: n },
    { href: "/administration/import/historique", libelle: NAVIGATION.historiqueImports, icone: "historique" as const },
    { href: "/administration/incoherences/historique", libelle: NAVIGATION.historiqueRejets, icone: "croix" as const },
  ];
  return (
    <>
      <div className={s.entete}>
        <h1>{NAVIGATION.administration}</h1>
      </div>
      <ul className={s.liensAdmin}>
        {liens.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className={s.lienAdmin}>
              <Icone nom={l.icone} />
              <span>{l.libelle}</span>
              {l.compteur !== undefined && (
                <span className={s.compteurLien}>
                  <Badge statut={l.compteur > 0 ? "attention" : "neutre"} icone={null}>
                    {l.compteur}
                    <span className="sr-only"> — {NAVIGATION.compteurAccessible(l.compteur)}</span>
                  </Badge>
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
