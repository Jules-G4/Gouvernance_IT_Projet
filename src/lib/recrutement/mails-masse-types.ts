/**
 * Types et constante de l'envoi de mails en masse (RG-REC-153, D-475), sans aucun import serveur :
 * le composant client `MailsMasseClient` les lit ici et non dans `mails-masse.ts` (qui lit la base), sinon le build échoue.
 */
export const MAX_MAILS_MASSE = 200;
export type Blocage = "a_completer" | "sans_adresse";
export interface LigneMail {
  carteId: string; offreId: string; offre: string; nom: string; prenom: string; colonne: string;
  modeleId: string; libelle: string; blocage: Blocage | null; envoyeLe: string | null;
}
