import type { Metadata } from "next";
import { ACTIVATION } from "@/lib/libelles-arrivee";
import FormulaireActivation from "./FormulaireActivation";
import s from "../../mon-arrivee/arrivee.module.css";

export const metadata: Metadata = { title: ACTIVATION.titreOnglet, robots: { index: false, follow: false } };

/** Page PUBLIQUE (lien reçu par e-mail) : aucune donnée n'est lue ici ; le jeton est vérifié à l'envoi du formulaire (D-265, RG-REC-110). */
export default async function PageActivation({ params }: { params: Promise<{ jeton: string }> }) {
  const { jeton } = await params;
  return (
    <main className={s.pageEtroite}>
      <p className={s.logo} aria-hidden="true">jules<span>.</span></p>
      <h1>{ACTIVATION.titre}</h1>
      <p className="legende">{ACTIVATION.intro}</p>
      <FormulaireActivation jeton={jeton} />
    </main>
  );
}
