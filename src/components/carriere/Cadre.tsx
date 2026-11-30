/** Cadre commun des pages publiques (SC-01 à SC-07) : bandeau de démonstration (réglage de l'environnement), en-tête, pied de page. Aucun traceur, aucun service tiers. */
import Link from "next/link";
import type { ReactNode } from "react";
import { Icone } from "@/components/ui/Icone";
import { configCarriere } from "@/lib/carriere/config";
import { MSG_CAR } from "@/lib/carriere/messages";
import s from "./carriere.module.css";

export function BandeauDemo() {
  return (
    <div className={s.bandeauDemo} role="note" data-bandeau-demo="oui">
      <Icone nom="attention" taille={22} />
      <p>{MSG_CAR.BANDEAU_DEMO}</p>
    </div>
  );
}

export default function Cadre({ children, etroit = false }: { children: ReactNode; etroit?: boolean }) {
  const c = configCarriere();
  return (
    <div className={s.page}>
      <a href="#contenu" className={s.evitement}>Aller au contenu</a>
      {c.demo && <BandeauDemo />}
      <header className={s.entete}>
        <div className={s.enteteInterieur}>
          <Link href="/carrieres" style={{ color: "inherit", textDecoration: "none" }}>{c.nomOrganisation ? `${c.nomOrganisation} · Carrières` : "Carrières"}</Link>
        </div>
      </header>
      <main id="contenu" className={`${s.contenu} ${etroit ? s.etroit : ""}`}>{children}</main>
      <footer className={s.pied}>
        <div className={s.piedInterieur}>
          <Link href="/carrieres/mentions-legales" className="lien-autonome">{MSG_CAR.MENTIONS}</Link>
          {c.nomOrganisation && <span>{c.nomOrganisation}</span>}
          {c.demo && <span>{MSG_CAR.PIED_DEMO}</span>}
          <span className={s.marque}>jules.</span>
        </div>
      </footer>
    </div>
  );
}
