/** Textes des deux courriels d'accès (RG-REC-110). Tutoiement ; l'identifiant est l'adresse professionnelle ; jamais de lien et de code dans le même courriel. */
export function courrielLien(p: { prenom: string; identifiant: string; lien: string; jours: number }): { objet: string; corps: string } {
  return {
    objet: "Ton accès à Jules avant ton arrivée",
    corps: [
      `Bonjour ${p.prenom},`, "",
      "Bienvenue ! Pour préparer ton arrivée, active ton accès à Jules avec le lien personnel ci-dessous.",
      `Ton identifiant de connexion sera ton adresse professionnelle : ${p.identifiant}`, "",
      p.lien, "",
      `Ce lien ne fonctionne qu'une seule fois et pendant ${p.jours} jours. Un second e-mail t'envoie le code à saisir sur cette page.`,
      "Si tu n'es pas concerné(e), ignore ce message.", "",
      "À très vite,", "Le service RH",
    ].join("\n"),
  };
}
export function courrielCode(p: { prenom: string; code: string }): { objet: string; corps: string } {
  return {
    objet: "Ton code d'accès à Jules",
    corps: [`Bonjour ${p.prenom},`, "", `Voici ton code à saisir sur la page d'activation : ${p.code}`, "", "Ne le communique à personne.", "", "Le service RH"].join("\n"),
  };
}
