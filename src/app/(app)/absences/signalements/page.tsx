/** Page « Signaler une charge ou un repos » (RG-GTA-214 à 217) : formulaire de la vue Collaborateur seulement ; les signalements reçus sont dans « À valider » (RG-GTA-221). */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import SignalementsClient from "@/components/temps-travail/SignalementsClient";
import { JulesState } from "@/components/jules/Jules";
import { contexteSignalement } from "@/lib/temps-travail/adaptateurs";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { destinataireDeMesSignalements, mesSignalements } from "@/lib/temps-travail/signalements";
import { SIG } from "@/lib/libelles-temps-travail";
import { ALT_JULES, ERREUR } from "@/lib/libelles";

export const metadata: Metadata = { title: SIG.titre };

export default async function PageSignalements() {
  const c = await contexteSignalement();
  if (c.etat === "anonyme") redirect("/connexion");
  if (c.etat === "inactif") redirect("/deconnexion?motif=inactif");
  if (c.etat === "erreur") return <JulesState etat="erreur" titre={ERREUR.titre} texte={SIG.erreur} alt={ALT_JULES.oups} niveauTitre={1} />;
  try {
    if (c.ctx.vue !== "collaborateur") return <AccesRefuse />; // RG-GTA-221 : formulaire réservé à la vue Collaborateur ; les signalements reçus sont dans « À valider »
    const mes = await mesSignalements(c.ctx);
    return <SignalementsClient mes={mes.lignes} destinataire={await destinataireDeMesSignalements(c.ctx).catch(() => null)} />;
  } catch {
    return <JulesState etat="erreur" titre={ERREUR.titre} texte={SIG.erreur} alt={ALT_JULES.oups} niveauTitre={1} />;
  }
}
