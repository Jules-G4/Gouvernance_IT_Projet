/**
 * « Moi » : MA fiche complète, en volets (identité et coordonnées, poste et contrat, compétences et talent), et déconnexion (toujours accessible
 * sur téléphone, rgpd §14). D-163 : même contrôles que la fiche (FichePersonne) ; en vue manager, salaire et naissance restent masqués (RG-GTA-48).
 */
import type { Metadata } from "next";
import { Icone } from "@/components/ui/Icone";
import { MOI, NAVIGATION } from "@/lib/libelles";
import { lireSession } from "@/lib/session";
import { seDeconnecter } from "../../connexion/actions";
import ui from "@/components/ui/ui.module.css";
import FichePersonne from "../collaborateurs/[id]/FichePersonne";

export const metadata: Metadata = { title: MOI.titreOnglet };

export default async function Moi() {
  const session = await lireSession();
  if (session.etat !== "actif") return null;
  return (
    <FichePersonne
      id={String(session.moi.id)}
      pied={(
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--jules-esp-3)" }}>
        <form action={seDeconnecter}>
          <button type="submit" className={`${ui.bouton} ${ui.secondaire} ${ui.pleineLargeurMobile}`}>
            <Icone nom="sortie" /> {NAVIGATION.seDeconnecter}
          </button>
        </form>
        </div>
      )}
    />
  );
}
