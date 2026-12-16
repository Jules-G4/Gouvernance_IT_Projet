/**
 * RG-REC-127 (D-437) : plafond d'un envoi de mails en masse. Fichier SANS dépendance serveur : le composant client MailsMasseClient l'importe ;
 * l'importer depuis mails-masse.ts (serveur uniquement) faisait échouer le build (« server-only » embarqué dans le navigateur).
 */
export const MAX_MAILS_MASSE = 200;
