/** « Moi » : identité de la personne connectée et déconnexion (toujours accessible sur téléphone, rgpd §14). */
import type { Metadata } from "next";
import { Avatar, Carte, Definitions } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { MOI, NAVIGATION, ROLES } from "@/lib/libelles";
import { lireSession } from "@/lib/session";
import { seDeconnecter } from "../../connexion/actions";
import s from "@/components/pages/pages.module.css";
import ui from "@/components/ui/ui.module.css";

export const metadata: Metadata = { title: MOI.titreOnglet };

export default async function Moi() {
  const session = await lireSession();
  if (session.etat !== "actif") return null;
  const { moi } = session;
  return (
    <>
      <div className={s.entete}>
        <h1>{MOI.titre}</h1>
      </div>
      <Carte>
        <div className={s.pile}>
          <div className={s.ligneActions}>
            <Avatar prenom={moi.prenom} nom={moi.nom} taille={56} />
            <h2>{moi.prenom} {moi.nom}</h2>
          </div>
          <Definitions
            elements={[
              { cle: "id", terme: MOI.identifiant, valeur: moi.id },
              { cle: "role", terme: MOI.role, valeur: ROLES[moi.role] },
            ]}
          />
          <form action={seDeconnecter}>
            <button type="submit" className={`${ui.bouton} ${ui.secondaire} ${ui.pleineLargeurMobile}`}>
              <Icone nom="sortie" /> {NAVIGATION.seDeconnecter}
            </button>
          </form>
        </div>
      </Carte>
    </>
  );
}
