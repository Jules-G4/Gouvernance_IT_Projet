/** Page « Signaler une charge ou un repos » (RG-GTA-214 à 217) : formulaire pour tous, liste reçue pour le manager direct ou le RH (vue RH) seulement. */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import SignalementsClient from "@/components/temps-travail/SignalementsClient";
import { JulesState } from "@/components/jules/Jules";
import { contexteSignalement } from "@/lib/temps-travail/adaptateurs";
import { mesSignalements, signalementsRecus } from "@/lib/temps-travail/signalements";
import { SIG } from "@/lib/libelles-temps-travail";
import { ALT_JULES, ERREUR } from "@/lib/libelles";

export const metadata: Metadata = { title: SIG.titre };

export default async function PageSignalements() {
  const c = await contexteSignalement();
  if (c.etat === "anonyme") redirect("/connexion");
  if (c.etat === "inactif") redirect("/deconnexion?motif=inactif");
  if (c.etat === "erreur") return <JulesState etat="erreur" titre={ERREUR.titre} texte={SIG.erreur} alt={ALT_JULES.oups} niveauTitre={1} />;
  try {
    const mes = await mesSignalements(c.ctx);
    const recus = await signalementsRecus(c.ctx);
    return <SignalementsClient mes={mes.lignes} recus={recus.statut === "ok" ? recus.lignes : null} />;
  } catch {
    return <JulesState etat="erreur" titre={ERREUR.titre} texte={SIG.erreur} alt={ALT_JULES.oups} niveauTitre={1} />;
  }
}
