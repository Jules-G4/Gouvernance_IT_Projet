/**
 * Bloc « Où en est l'entreprise ? » de l'accueil de la Vue RH, sous « Mes tâches » (M-TBRH-01, D-104). COMPOSANT SERVEUR.
 * Le serveur relit la session, le rôle, le statut actif et la vue active : hors RH_ADMIN en Vue RH, le bloc n'existe pas dans la page
 * (ni bloc grisé, ni message). Chaque carte a SA lecture (un appel par carte) et son propre « Suspense » : elle se remplit dès que sa
 * donnée arrive, sans attendre les autres ; une carte en panne n'arrête jamais les autres (RG-TBRH-12 point 5).
 * Rien n'est calculé dans le navigateur ; aucune carte d'un module retiré n'est rendue.
 */
import { contexteTbrh } from "@/lib/tableau-de-bord-rh/adaptateurs";
import { cartesAffichees } from "@/lib/tableau-de-bord-rh/services";
import TableauRhRepliable, { SqueletteCarte } from "./TableauRhRepliable";

export { SqueletteCarte };

export default async function BlocTableauRh() {
  const c = await contexteTbrh();
  if (c.etat !== "actif" || c.ctx.moi.profil !== "RH_ADMIN" || c.ctx.vue !== "rh") return null;
  return <TableauRhRepliable cartes={cartesAffichees(c.ctx)} />;
}
