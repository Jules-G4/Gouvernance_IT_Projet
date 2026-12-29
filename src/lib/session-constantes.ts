/** Déconnexion automatique après 30 minutes sans action (D-038, point 14 ; QR-16). */
export const DUREE_INACTIVITE_MS = 30 * 60 * 1000;
/** Cookie technique : date de la dernière demande (aucune donnée personnelle). */
export const COOKIE_ACTIVITE = "jules_activite";
/** Cookie technique : identifiant de l'import dont la bannière « rejets » a été fermée (D-027 Q-UX-06). */
export const COOKIE_BANNIERE_FERMEE = "jules_banniere_import_fermee";
/** Cookie technique : message de confirmation après une décision sur une incohérence (30 s). */
export const COOKIE_MESSAGE = "jules_message_decision";

/** L-04 : le message est lu sur /imports (suivi) ; le cookie doit y être envoyé, d'où le chemin « / » (30 secondes, httpOnly). */
export const CHEMIN_COOKIE_MESSAGE = "/";

/**
 * Jeton d'affichage du tiroir de Jules (D-101) : valeur ALÉATOIRE renouvelée à chaque connexion, sans lien avec l'identité (jamais l'identifiant ni le nom).
 * Lisible par la page (pas httpOnly) : si elle change ou disparaît, le navigateur purge la mémoire locale de Jules avant tout affichage.
 */
export const COOKIE_JETON = "jules_jeton";
/** D-714 : clé localStorage de la dernière action, tous onglets confondus (horodatage seul, aucune donnée personnelle). */
export const CLE_ACTIVITE_ONGLETS = "jules_activite_onglets";
/** D-714 : temps restant avant la déconnexion automatique d'un onglet, compte tenu de l'activité des autres ; 0 = déconnecter. */
export const resteAvantDeconnexion = (dernierPartage: number, maintenant: number) =>
  dernierPartage > 0 && dernierPartage <= maintenant ? Math.max(0, DUREE_INACTIVITE_MS - (maintenant - dernierPartage)) : 0;
