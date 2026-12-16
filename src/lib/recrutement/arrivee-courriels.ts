/** Textes des deux courriels d'accès (RG-REC-110). Vouvoiement (D-552) ; l'identifiant est l'adresse professionnelle ; jamais de lien et de code dans le même courriel. */
export function courrielLien(p: { prenom: string; identifiant: string; lien: string; jours: number }): { objet: string; corps: string } {
  return {
    objet: "Votre accès à Jules avant votre arrivée",
    corps: [
      `Bonjour ${p.prenom},`, "",
      "Bienvenue ! Pour préparer votre arrivée, merci d'activer votre accès à Jules avec le lien personnel ci-dessous.",
      `Votre identifiant de connexion sera votre adresse professionnelle : ${p.identifiant}`, "",
      p.lien, "",
      `Ce lien ne fonctionne qu'une seule fois et pendant ${p.jours} jours. Un second e-mail vous envoie le code à saisir sur cette page.`,
      "Si vous n'êtes pas concerné(e), merci d'ignorer ce message.", "",
      "Cordialement,", "Le service des ressources humaines",
    ].join("\n"),
  };
}
export function courrielCode(p: { prenom: string; code: string }): { objet: string; corps: string } {
  return {
    objet: "Votre code d'accès à Jules",
    corps: [`Bonjour ${p.prenom},`, "", `Voici votre code à saisir sur la page d'activation : ${p.code}`, "", "Merci de ne le communiquer à personne.", "", "Cordialement,", "Le service des ressources humaines"].join("\n"),
  };
}
