import type { Metadata } from "next";
import { lienPublic } from "@/lib/recrutement/liens-creneaux";
import { texteCode } from "@/lib/recrutement/messages";
import { Banniere } from "@/components/ui/base";
import ChoixCreneau from "./ChoixCreneau";
import s from "../../mon-arrivee/arrivee.module.css";

export const metadata: Metadata = { title: "Choisir un créneau d'entretien", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Page PUBLIQUE (lien reçu par e-mail, D-303, RG-REC-136) : seulement l'intitulé de l'offre et les créneaux, aucun nom du jury. */
export default async function PageCreneaux({ params }: { params: Promise<{ jeton: string }> }) {
  const { jeton } = await params;
  const lien = await lienPublic(jeton).catch(() => null);
  return (
    <main className={s.pageEtroite}>
      <p className={s.logo} aria-hidden="true">jules<span>.</span></p>
      <h1>Choisis ton créneau d&apos;entretien</h1>
      {!lien || lien.creneaux.length === 0 ? (
        <Banniere statut="info">{texteCode("REC_LIEN_INVALIDE")}</Banniere>
      ) : (
        <>
          <p className="legende">{lien.intitule} · {lien.type.toLowerCase()} · {lien.duree} minutes</p>
          <ChoixCreneau jeton={jeton} creneaux={lien.creneaux} />
        </>
      )}
    </main>
  );
}
